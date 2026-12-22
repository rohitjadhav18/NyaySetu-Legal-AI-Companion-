const mongoose = require('mongoose');

const constitutionSchema = new mongoose.Schema({
  articleNumber: { type: String, required: true }, // e.g., "Article 21"
  title: { type: String, required: true },         // e.g., "Protection of Life and Personal Liberty"
  content: { type: String, required: true },       // The full text of the article
  part: { type: String },                         // e.g., "Part III: Fundamental Rights"
  embedding: { type: [Number] }                   // For context-aware AI search
});

module.exports = mongoose.model('ConstitutionArticle', constitutionSchema);