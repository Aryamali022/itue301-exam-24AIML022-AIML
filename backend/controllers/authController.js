const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// Signs a JWT containing the user's id and role (expires in 1h by default)
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });

// Only these fields are ever sent back: never the password hash
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

// POST /api/v1/auth/register  (public)
// Always creates a patient: any "role" sent by the client is ignored.
const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  // Password is hashed by the bcrypt pre-save hook in models/User.js.
  // Missing/invalid fields -> ValidationError -> 400; duplicate email -> 11000 -> 409
  const user = await User.create({ name, email, password, phone, role: 'patient' });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token: signToken(user),
    user: publicUser(user),
  });
};

// POST /api/v1/auth/login  (public)
const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // password has select:false, so ask for it explicitly to compare
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

  // Same message for "no such user" and "wrong password" so emails cannot be probed
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token: signToken(user),
    user: publicUser(user),
  });
};

// GET /api/v1/auth/me  (any logged-in user): returns the profile for the token
const getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new AppError('User not found', 404);
  res.status(200).json({ success: true, user: publicUser(user) });
};

module.exports = { register, login, getMe };
