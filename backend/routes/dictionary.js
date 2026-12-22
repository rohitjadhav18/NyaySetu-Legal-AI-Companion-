// backend/routes/dictionary.js
const router = require('express').Router();
const fs = require('fs');
const path = require('path');

router.get('/', (req, res) => {
    try {
        const filePath = path.join(__dirname, '..', 'legal_terms.json');
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                console.error("Error reading legal terms file:", err);
                return res.status(500).json({ message: "Could not read legal terms data." });
            }
            let terms = JSON.parse(data);

            // Check for a search query
            const { search } = req.query;
            if (search) {
                terms = terms.filter(item => 
                    item.term.toLowerCase().includes(search.toLowerCase()) || 
                    item.definition.toLowerCase().includes(search.toLowerCase())
                );
            }

            res.status(200).json(terms);
        });
    } catch (error) {
        res.status(500).json({ message: "Server error while fetching legal terms." });
    }
});

module.exports = router;