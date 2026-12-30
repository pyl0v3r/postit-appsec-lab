const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const securityLogger = require('../src/utils/securityLogger');
const authController = require('../src/controllers/authController');

process.env.JWT_SECRET = 'auth-controller-test-secret';

function response() {
  return {
    statusCode: 200,
    body: undefined,
    cookies: [],
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    }
  };
}

function restoreMethod(t, object, method) {
  const original = object[method];
  t.after(() => { object[method] = original; });
}

test('register hashes the password and creates a default user', async (t) => {
  restoreMethod(t, User, 'create');
  let created;
  User.create = async (value) => {
    created = value;
    return value;
  };

  const res = response();
  await authController.register({ body: { username: 'alex', email: 'alex@example.com', password: 'correct horse' } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: 'User registered' });
  assert.equal(created.username, 'alex');
  assert.equal(created.email, 'alex@example.com');
  assert.notEqual(created.password, 'correct horse');
  assert.equal(await bcrypt.compare('correct horse', created.password), true);
});

test('login returns a session cookie for valid credentials', async (t) => {
  restoreMethod(t, User, 'findOne');
  restoreMethod(t, securityLogger, 'info');
  const passwordHash = await bcrypt.hash('correct horse', 10);
  User.findOne = async () => ({ _id: '507f1f77bcf86cd799439011', password: passwordHash });
  securityLogger.info = () => {};

  const res = response();
  await authController.login({
    body: { email: 'alex@example.com', password: 'correct horse' },
    ip: '127.0.0.1',
    headers: { 'user-agent': 'unit-test' }
  }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: 'Login successful' });
  assert.equal(res.cookies.length, 1);
  assert.equal(res.cookies[0].name, 'token');
  assert.equal(res.cookies[0].options.httpOnly, true);
  assert.equal(jwt.verify(res.cookies[0].value, process.env.JWT_SECRET).userId, '507f1f77bcf86cd799439011');
});

test('bootstrap rejects a wrong token and promotes the signed-in user with the right token', async (t) => {
  restoreMethod(t, User, 'exists');
  restoreMethod(t, User, 'findByIdAndUpdate');
  const originalToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
  t.after(() => {
    if (originalToken === undefined) delete process.env.ADMIN_BOOTSTRAP_TOKEN;
    else process.env.ADMIN_BOOTSTRAP_TOKEN = originalToken;
  });
  process.env.ADMIN_BOOTSTRAP_TOKEN = 'test-bootstrap-secret';

  User.exists = async () => null;
  let promotedUserId;
  User.findByIdAndUpdate = (userId, update) => ({
    select: async () => {
      promotedUserId = userId;
      return { _id: userId, role: update.role };
    }
  });

  const denied = response();
  await authController.bootstrapAdmin({ body: { bootstrapToken: 'wrong' }, user: { userId: 'user-1' } }, denied);
  assert.equal(denied.statusCode, 403);

  const accepted = response();
  await authController.bootstrapAdmin({ body: { bootstrapToken: 'test-bootstrap-secret' }, user: { userId: 'user-1' } }, accepted);
  assert.equal(accepted.statusCode, 200);
  assert.equal(promotedUserId, 'user-1');
  assert.equal(accepted.body.user.role, 'admin');
});
