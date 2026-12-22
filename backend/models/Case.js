// backend/models/Case.js
const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // This links the case to a specific user
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Case', CaseSchema);