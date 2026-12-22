const router = require('express').Router();
const axios = require('axios');

router.get('/search', async (req, res) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';

    if (!query || query.trim().length < 2) {
      return res.json({ terms: [], totalPages: 1, currentPage: 1 });
    }

    const response = await axios.post(
      'https://api.indiankanoon.org/search/',
      new URLSearchParams({ formInput: query.trim(), pagenum: '0' }).toString(),
      {
        headers: {
          Authorization: `Token ${process.env.KANOON_API_KEY}`,
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );

    // 🟢 THE FIX: Translate "docs" to "terms" so your cards can read them
    if (response.data.errmsg) return res.status(502).json({ message: response.data.errmsg, terms: [] });
    const normalizedResults = (response.data.docs || []).map(doc => ({
      _id: doc.tid, 
      term: (doc.title || '').replace(/<[^>]*>/g, ''), // Maps case title to your card's title
      definition: doc.headline?.replace(/<[^>]*>/g, '') || "View full case details from Indian Kanoon archives.",
      context: doc.courtname || "Indian Judiciary"
    }));

    // Send the "Translated" package back to frontend
    res.json({ 
      terms: normalizedResults, 
      totalPages: 1, 
      currentPage: 1 
    });

  } catch (err) {
    const status = err.response?.status || 500;
    console.error('Kanoon API Error:', status);
    res.status(status).json({ message: 'Legal database error', terms: [] });
  }
});

module.exports = router;