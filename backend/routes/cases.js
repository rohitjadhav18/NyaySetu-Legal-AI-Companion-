// backend/routes/cases.js
const router = require('express').Router();
const Case = require('../models/Case');
const jwt = require('jsonwebtoken');

// Middleware to verify the user's token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /i, '') || req.header('auth-token');
  if (!token) return res.status(401).json({ message: 'Please sign in to access your cases.' });
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Add user payload (which includes the id) to the request
    next();
  } catch (err) {
    res.status(401).json({ message: 'Please sign in again.' });
  }
};

// GET all cases for the logged-in user
router.get('/', verifyToken, async (req, res) => {
  try {
    const cases = await Case.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching cases." });
  }
});

// POST (create) a new case for the logged-in user
router.post('/', verifyToken, async (req, res) => {
  if (typeof req.body?.title !== 'string' || !req.body.title.trim() ||
      typeof req.body?.description !== 'string' || !req.body.description.trim()) {
    return res.status(400).json({ message: 'A title and description are required.' });
  }
  const newCase = new Case({
    title: req.body.title,
    description: req.body.description,
    user: req.user.id, // Associate the case with the logged-in user
  });
  try {
    const savedCase = await newCase.save();
    res.status(201).json(savedCase);
  } catch (err) {
    res.status(400).json({ message: "Failed to save case." });
  }
});

module.exports = router;