const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const secret = () => process.env.JWT_SECRET;
const tokenFor = (user) => jwt.sign({ id: user._id }, secret(), { expiresIn: '7d' });
const validEmail = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 120 || !validEmail(email) ||
      typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Enter your name, a valid email, and a password of 8–72 bytes.' });
  }
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'Email already registered. Please sign in.' });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ message: 'Account created.', userId: user._id, token: tokenFor(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already registered. Please sign in.' });
    console.error('Registration error:', err.name);
    res.status(500).json({ message: 'Unable to create an account. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Enter a valid email and password.' });
  }
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    res.json({ token: tokenFor(user) });
  } catch (err) {
    console.error('Login error:', err.name);
    res.status(500).json({ message: 'Unable to sign in. Please try again.' });
  }
});
module.exports = router;
