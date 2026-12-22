const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');

const messageSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID },
    role: { type: String, enum: ['user', 'model'], required: true },
    parts: [{ _id: false, text: { type: String, required: true } }],
    createdAt: { type: Date, default: Date.now },
}, { _id: false });

const threadSchema = new mongoose.Schema({
    threadId: { type: String, default: randomUUID, unique: true, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, default: 'New chat' },
    messages: { type: [messageSchema], default: [] },
}, { timestamps: true });
threadSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Thread', threadSchema);
