const router = require('express').Router();
const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { GoogleGenAI } = require('@google/genai');
const Thread = require('../models/Thread');
const ai = new GoogleGenAI({});

router.use((req, res, next) => {
    const token = req.headers.authorization?.replace(/^Bearer /i, '');
    try {
        req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
        if (!req.userId) throw new Error('Invalid user');
        next();
    } catch {
        res.status(401).json({ message: 'Please sign in to access your chats.' });
    }
});

router.get('/threads', async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.userId })
            .select('threadId title createdAt updatedAt').sort({ updatedAt: -1, _id: -1 }).lean();
        res.json({ threads });
    } catch {
        res.status(500).json({ message: 'Unable to load chat history.' });
    }
});

router.get('/threads/:threadId', async (req, res) => {
    try {
        const thread = await Thread.findOne({ threadId: req.params.threadId, userId: req.userId }).lean();
        if (!thread) return res.status(404).json({ message: 'Chat not found.' });
        res.json({ thread });
    } catch {
        res.status(500).json({ message: 'Unable to load this chat.' });
    }
});

router.post('/', async (req, res) => {
    let thread;
    try {
        const body = req.body || {};
        const { message, language: preferredLanguage = 'en' } = body;
        const threadId = body.threadId || randomUUID();
        if (typeof threadId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(threadId)) {
            return res.status(400).json({ message: 'A valid UUID thread ID is required.' });
        }
        if (typeof message !== 'string' || !message.trim() || message.length > 20000) {
            return res.status(400).json({ message: 'Enter a message of up to 20,000 characters.' });
        }
        thread = await Thread.findOne({ threadId, userId: req.userId });
        if (!thread) {
            if (await Thread.exists({ threadId })) return res.status(404).json({ message: 'Chat not found.' });
            thread = await Thread.create({ threadId, userId: req.userId, title: message.trim().replace(/\s+/g, ' ').slice(0, 80) });
        }
        // Persist the user's message even when the AI service fails.
        thread = await Thread.findOneAndUpdate({ threadId, userId: req.userId }, {
            $push: { messages: { id: randomUUID(), role: 'user', parts: [{ text: message.trim() }], createdAt: new Date() } },
        }, { new: true, runValidators: true });
        const contents = thread.messages.map(({ role, parts }) => ({ role, parts: parts.map(({ text }) => ({ text })) }));
        const language = { en: 'English', hi: 'Hindi', mr: 'Marathi' }[preferredLanguage] || 'English';
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents,
            config: {
                systemInstruction: `You are NyaySetu, an Indian legal information assistant. Respond in ${language} using structured Markdown. Be concise, do not claim to be a verified lawyer, and distinguish general information from advice for a specific case.`,
                thinkingConfig: { thinkingLevel: 'low' },
            },
        });
        let reply = response.text;
        if (!reply) throw new Error('Empty AI response');
        thread = await Thread.findOneAndUpdate({ threadId, userId: req.userId }, {
            $push: { messages: { id: randomUUID(), role: 'model', parts: [{ text: reply }], createdAt: new Date() } },
        }, { new: true, runValidators: true });
        res.json({ reply, threadId, thread });
    } catch (err) {
        console.error('Chat error:', err.status || err.name);
        res.status(err.status === 429 ? 429 : 500).json({
            message: err.status === 429 ? 'AI is busy. Please try again shortly.' : 'Unable to get a reply. Please try again.',
            threadId: thread?.threadId,
            thread,
        });
    }
});

module.exports = router;
