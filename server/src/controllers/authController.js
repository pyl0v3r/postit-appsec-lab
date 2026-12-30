const User = require('../models/User');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const securityLogger = require('../utils/securityLogger');
const { recordFailure } = require('../utils/authMonitor');

exports.register = async (req, res) => {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password: hashedPassword
  });

  res.json({ message: 'User registered' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;
  const userAgent = req.headers['user-agent'];

  const user = await User.findOne({ email });
  if (!user) {
    securityLogger.warn({
      eventType: 'AUTH_FAILURE',
      reason: 'User not found',
      email,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const alertTriggered = recordFailure(ip);

    securityLogger.warn({
      eventType: 'AUTH_FAILURE',
      reason: 'Invalid password',
      userId: user._id,
      email,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });
    
    if (alertTriggered) {
      securityLogger.error({
        eventType: 'AUTH_BRUTE_FORCE_ALERT',
        ip,
        email,
        message: 'Multiple failed login attempts detected',
        timestamp: new Date().toISOString()
      });
    }

    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  securityLogger.info({
    eventType: 'AUTH_SUCCESS',
    userId: user._id,
    email,
    ip,
    timestamp: new Date().toISOString()
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000
  });
  res.json({ message: 'Login successful' });
};

exports.getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password');
  res.json(user);
};

exports.getBootstrapStatus = async (req, res) => {
  const hasAdmin = await User.exists({ role: 'admin' });
  res.json({ available: !hasAdmin });
};

exports.bootstrapAdmin = async (req, res) => {
  const suppliedToken = req.body && req.body.bootstrapToken;
  const expectedToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
  if (!expectedToken || !suppliedToken || suppliedToken !== expectedToken) {
    return res.status(403).json({ message: 'Invalid or unavailable bootstrap token' });
  }

  const existingAdmin = await User.exists({ role: 'admin' });
  if (existingAdmin) {
    return res.status(409).json({ message: 'An admin account already exists' });
  }

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    { role: 'admin' },
    { new: true }
  ).select('-password');
  res.json({ message: 'Admin role assigned', user });
};

exports.listUsers = async (req, res) => {
  const users = await User.find().select('_id username email role createdAt').sort({ createdAt: 1 });
  res.json(users);
};

exports.updateUserRole = async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;
  if (!['user', 'moderator', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Role must be user, moderator, or admin' });
  }
  if (!mongoose.isObjectIdOrHexString(userId)) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
  if (userId.toLowerCase() === req.user.userId.toLowerCase()) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }

  const target = await User.findById(userId).select('_id role');
  if (!target) return res.status(404).json({ message: 'User not found' });
  if (target.role === 'admin' && role !== 'admin' && await User.countDocuments({ role: 'admin' }) <= 1) {
    return res.status(409).json({ message: 'At least one admin account must remain' });
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { new: true, runValidators: true }
  ).select('_id username email role');
  res.json({ message: 'User role updated', user });
};

exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  res.json({ message: 'Logged out' });
};
