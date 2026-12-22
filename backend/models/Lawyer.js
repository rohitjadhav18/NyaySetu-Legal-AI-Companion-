const mongoose = require('mongoose');

const LawyerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true }, // e.g., Criminal, Family, Corporate
  experience: { type: Number, required: true }, // years
  fees: { type: Number, required: true },
  rating: { type: Number, default: 0 },
  location: { type: String, required: true }, // City name
  imageUrl: { type: String },
  about: { type: String }
});

module.exports = mongoose.model('Lawyer', LawyerSchema);