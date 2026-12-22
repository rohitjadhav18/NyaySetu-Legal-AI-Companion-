const router = require('express').Router();
const axios = require('axios');
const Lawyer = require('../models/Lawyer');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/near-me', async (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city.trim().slice(0, 120) : '';
  if (!city) return res.json({ lawyers: [], notice: '' });
  const local = await Lawyer.find({ location: { $regex: escapeRegex(city), $options: 'i' } }).sort({ rating: -1 });
  try {
    if (!process.env.GOOGLE_PLACES_API_KEY) throw new Error('Google Places API is not configured.');
    const { data } = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
      params: { query: `lawyers in ${city}`, key: process.env.GOOGLE_PLACES_API_KEY }, timeout: 12000,
    });
    if (!['OK', 'ZERO_RESULTS'].includes(data.status)) {
      const error = new Error(data.error_message?.includes('Billing') ?
        'Google Places requires billing to be enabled in Google Cloud.' : 'Google Places is unavailable. Please check its API configuration.');
      throw error;
    }
    const lawyers = (data.results || []).map((place) => ({
      _id: place.place_id, name: place.name, specialty: 'Legal Professional', location: place.formatted_address,
      rating: place.rating || 'New', fees: 'Contact for quote', experience: null,
      imageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(place.name)}`,
      about: `Legal services at ${place.formatted_address}. Contact this office directly for availability.`,
      website: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}&query_place_id=${place.place_id}`,
    }));
    res.json({ lawyers: lawyers.length ? lawyers : local, notice: '' });
  } catch (err) {
    res.json({ lawyers: local, notice: `${err.message.startsWith('Google Places') ? err.message : 'Live lawyer search is unavailable.'} Showing saved matches for ${city}.` });
  }
});
module.exports = router;
