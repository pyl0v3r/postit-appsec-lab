const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'auth-routes-test-secret';
process.env.ADMIN_BOOTSTRAP_TOKEN = 'integration-bootstrap-secret';
process.env.CLIENT_ORIGIN = 'http://localhost:3000';

const originalConnect = mongoose.connect;
mongoose.connect = () => Promise.resolve(mongoose);
const app = require('../src/app');
mongoose.connect = originalConnect;

const User = require('../src/models/User');
const securityLogger = require('../src/utils/securityLogger');

test('HTTP auth flow registers, logs in, reports bootstrap availability, then bootstraps admin', async (t) => {
  const originals = {
    create: User.create,
    findOne: User.findOne,
    findById: User.findById,
    exists: User.exists,
    findByIdAndUpdate: User.findByIdAndUpdate,
    info: securityLogger.info
  };
  let currentRole = 'user';
  const userId = '507f1f77bcf86cd799439011';
  const passwordHash = await bcrypt.hash('correct horse', 10);

  User.create = async (user) => ({ ...user, _id: userId });
  User.findOne = async ({ email }) => email === 'alex@example.com'
    ? { _id: userId, password: passwordHash }
    : null;
  User.findById = (id) => ({
    select: async () => id === userId ? { _id: userId, role: currentRole } : null
  });
  User.exists = async ({ role }) => role === 'admin' && currentRole === 'admin' ? { _id: userId } : null;
  User.findByIdAndUpdate = (id, update) => ({
    select: async () => {
      currentRole = update.role;
      return { _id: id, username: 'alex', email: 'alex@example.com', role: currentRole };
    }
  });
  securityLogger.info = () => {};

  const server = app.listen(0);
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    Object.assign(User, {
      create: originals.create,
      findOne: originals.findOne,
      findById: originals.findById,
      exists: originals.exists,
      findByIdAndUpdate: originals.findByIdAndUpdate
    });
    securityLogger.info = originals.info;
  });

  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/auth`;
  const originHeaders = { Origin: process.env.CLIENT_ORIGIN, 'Content-Type': 'application/json' };

  const registration = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: originHeaders,
    body: JSON.stringify({ username: 'alex', email: 'alex@example.com', password: 'correct horse' })
  });
  assert.equal(registration.status, 200);

  const login = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: originHeaders,
    body: JSON.stringify({ email: 'alex@example.com', password: 'correct horse' })
  });
  assert.equal(login.status, 200);
  const tokenCookie = login.headers.get('set-cookie')?.match(/token=([^;]+)/)?.[1];
  assert.ok(tokenCookie);
  assert.equal(jwt.verify(decodeURIComponent(tokenCookie), process.env.JWT_SECRET).userId, userId);

  const cookieHeaders = { Cookie: `token=${tokenCookie}` };
  const beforeSetup = await fetch(`${baseUrl}/bootstrap-status`, { headers: cookieHeaders });
  assert.deepEqual(await beforeSetup.json(), { available: true });

  const bootstrap = await fetch(`${baseUrl}/bootstrap-admin`, {
    method: 'POST',
    headers: { ...originHeaders, ...cookieHeaders },
    body: JSON.stringify({ bootstrapToken: process.env.ADMIN_BOOTSTRAP_TOKEN })
  });
  assert.equal(bootstrap.status, 200);
  assert.equal((await bootstrap.json()).user.role, 'admin');

  const afterSetup = await fetch(`${baseUrl}/bootstrap-status`, { headers: cookieHeaders });
  assert.deepEqual(await afterSetup.json(), { available: false });
});
