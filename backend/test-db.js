const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function testConnection() {
  // CHANGED: We are now using MONGO_URI to match your .env file
  const uri = process.env.MONGO_URI; 

  console.log("--- 🕵️ Connection Debug ---");
  console.log("Looking for MONGO_URI:", uri ? "✅ FOUND" : "❌ NOT FOUND");
  console.log("--------------------------");

  if (!uri) {
    console.error("❌ Error: MONGO_URI is missing from your .env file.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB successfully!");

    // Basic model test
    const LegalTerm = require('./models/LegalTerm');
    const testTerm = new LegalTerm({
      term: "Bail",
      definition: "The temporary release of an accused person awaiting trial."
    });
    await testTerm.save();
    console.log("✅ Model verification success: Data saved.");

    await LegalTerm.deleteOne({ term: "Bail" });
    console.log("✅ Cleanup complete.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
    process.exit(1);
  }
}

testConnection();