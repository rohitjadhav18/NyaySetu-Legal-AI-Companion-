const mongoose = require('mongoose');

const legalTermSchema = new mongoose.Schema({
  term: { type: String, required: true, unique: true },
  definition: { type: String, required: true },
  context: { type: String }, // Example: "Criminal Law", "Civil Procedure"
  // For RAG: We will eventually add an 'embedding' field here
  embedding: { type: [Number] } 
});

module.exports = mongoose.model('LegalTerm', legalTermSchema);