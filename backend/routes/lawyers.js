const router = require('express').Router();
const Lawyer = require('../models/Lawyer');

// Fetch and filter lawyers
router.get('/', async (req, res) => {
  try {
    const { city, specialty } = req.query;
    let query = {};

    if (typeof city === 'string' && city.trim()) query.location = { $regex: city.slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (typeof specialty === 'string' && specialty) query.specialty = specialty.slice(0, 80);

    const lawyers = await Lawyer.find(query).sort({ rating: -1 });
    res.json(lawyers);
  } catch (err) {
    res.status(500).json({ message: "Error fetching lawyers" });
  }
});

module.exports = router;