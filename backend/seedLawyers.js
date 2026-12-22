const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Lawyer = require('./models/Lawyer');

dotenv.config();

const lawyers = [
  {
    name: "Adv. Rohan Sharma",
    specialty: "Criminal",
    experience: 12,
    fees: 199,
    rating: 4.8,
    location: "Mumbai",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan",
    about: "Specializing in criminal defense and high-profile bail matters."
  },
  {
    name: "Justice Arvind Mehra",
    specialty: "Civil",
    experience: 25,
    fees: 398,
    rating: 5.0,
    location: "Delhi",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arvind",
    about: "Retired judge with extensive experience in property and civil litigation."
  },
  {
    name: "Adv. Faiz Ali",
    specialty: "Family",
    experience: 8,
    fees: 150,
    rating: 4.5,
    location: "Mumbai",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Faiz",
    about: "Focused on domestic law, child custody, and mediation."
  }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected for Seeding...");
    await Lawyer.deleteMany(); // Clears old data
    await Lawyer.insertMany(lawyers);
    console.log("Successfully added specialist lawyers!");
    process.exit();
  })
  .catch(err => console.log(err));