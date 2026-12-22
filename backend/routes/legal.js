// backend/routes/legal.js
const router = require('express').Router();
const LegalTerm = require('../models/LegalTerm');
const ConstitutionArticle = require('../models/ConstitutionArticle');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini with your API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 1. Get Paginated Legal Terms (Standard database fetch)
router.get('/dictionary', async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 9));
        const skip = (page - 1) * limit;

        const terms = await LegalTerm.find()
            .sort({ term: 1 })
            .skip(skip)
            .limit(limit);
        
        const total = await LegalTerm.countDocuments();

        res.json({
            terms,
            totalPages: Math.ceil(total / limit),
            currentPage: page
        });
    } catch (err) {
        res.status(500).json({ message: "Error fetching dictionary" });
    }
});

// 2. UPDATED: Hybrid Search (DB First, then Gemini AI)
router.get('/search', async (req, res) => {
    try {
        const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';
        const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!query) return res.json({ terms: [], totalPages: 1, currentPage: 1 });

        // A. Search local MongoDB first
        let results = await LegalTerm.find({
            $or: [
                { term: { $regex: literal, $options: 'i' } },
                { context: { $regex: literal, $options: 'i' } }
            ]
        }).limit(10);

        // B. If no local match found, use Gemini AI
        if (results.length === 0) {
            console.log(`🔍 Query "${query}" not found in DB. Fetching from Gemini...`);
            
            const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
            const prompt = `You are an expert on Indian Law. Provide the legal definition and context for: "${query}". 
            If it's an IPC, CrPC, or BNS section, describe the offense and the punishment.
            
            Return ONLY a valid JSON array in this exact format, with no extra text or markdown code blocks:
            [{"term": "Section Name/Legal Term", "definition": "The explanation", "context": "Source like IPC, CrPC, or Evidence Act"}]`;

            const aiResult = await model.generateContent(prompt);
            const response = await aiResult.response;
            let text = response.text().trim();
            
            // Clean up Markdown if Gemini includes it
            text = text.replace(/```json/g, "").replace(/```/g, "").trim();

            try {
                const aiData = JSON.parse(text);
                // C. SAVE the AI result to MongoDB for future instant access
                results = await LegalTerm.insertMany(aiData);
                console.log("✅ AI result successfully cached to MongoDB.");
            } catch (parseError) {
                console.error("AI JSON Parse Error:", parseError);
                return res.status(500).json({ message: "AI response error" });
            }
        }

        res.json({ terms: results, totalPages: 1, currentPage: 1 });
    } catch (err) {
        console.error("Hybrid Search Error:", err.message);
        res.status(500).json({ message: "Search failed" });
    }
});

// 3. Get All Constitution Articles (Standard database fetch)
router.get('/constitution', async (req, res) => {
    try {
        const articles = await ConstitutionArticle.find().sort({ articleNumber: 1 });
        res.json(articles);
    } catch (err) {
        res.status(500).json({ message: "Error fetching articles" });
    }
});

module.exports = router;