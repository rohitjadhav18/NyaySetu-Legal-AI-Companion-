// backend/seed.js
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const LegalTerm = require('./models/LegalTerm');
const ConstitutionArticle = require('./models/ConstitutionArticle');

const legalTerms = [
  // IPC SECTIONS
  { term: "Section 302 IPC", definition: "Punishment for Murder: Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.", context: "Indian Penal Code" },
  { term: "Section 304B IPC", definition: "Dowry Death: Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of her marriage.", context: "Indian Penal Code" },
  { term: "Section 307 IPC", definition: "Attempt to Murder: Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder.", context: "Indian Penal Code" },
  { term: "Section 323 IPC", definition: "Punishment for voluntarily causing hurt: Except in the case provided for by section 334, shall be punished with imprisonment up to one year.", context: "Indian Penal Code" },
  { term: "Section 354 IPC", definition: "Assault or criminal force to woman with intent to outrage her modesty.", context: "Indian Penal Code" },
  { term: "Section 375 IPC", definition: "Rape: Defined as sexual intercourse with a woman against her will or without her consent.", context: "Indian Penal Code" },
  { term: "Section 376 IPC", definition: "Punishment for Rape: Usually rigorous imprisonment not less than ten years, which may extend to life imprisonment.", context: "Indian Penal Code" },
  { term: "Section 378 IPC", definition: "Theft: Whoever, intending to take dishonestly any moveable property out of the possession of any person without that person's consent.", context: "Indian Penal Code" },
  { term: "Section 379 IPC", definition: "Punishment for Theft: Imprisonment of either description for a term which may extend to three years, or with fine, or with both.", context: "Indian Penal Code" },
  { term: "Section 406 IPC", definition: "Punishment for Criminal Breach of Trust: Imprisonment up to three years, or fine, or both.", context: "Indian Penal Code" },
  { term: "Section 415 IPC", definition: "Cheating: Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property.", context: "Indian Penal Code" },
  { term: "Section 420 IPC", definition: "Cheating and dishonestly inducing delivery of property: Punishment up to seven years and fine.", context: "Indian Penal Code" },
  { term: "Section 498A IPC", definition: "Husband or relative of husband of a woman subjecting her to cruelty: Punishment up to three years and fine.", context: "Indian Penal Code" },
  { term: "Section 499 IPC", definition: "Defamation: Whoever, by words either spoken or intended to be read, or by signs or by visible representations, makes any imputation concerning any person.", context: "Indian Penal Code" },
  { term: "Section 500 IPC", definition: "Punishment for Defamation: Simple imprisonment for a term which may extend to two years, or with fine, or with both.", context: "Indian Penal Code" },
  { term: "Section 503 IPC", definition: "Criminal Intimidation: Whoever threatens another with any injury to his person, reputation or property.", context: "Indian Penal Code" },
  { term: "Section 506 IPC", definition: "Punishment for Criminal Intimidation.", context: "Indian Penal Code" },
  { term: "Section 509 IPC", definition: "Word, gesture or act intended to insult the modesty of a woman.", context: "Indian Penal Code" },
  
  // ADDITIONAL LEGAL TERMS
  { term: "Cognizable Offence", definition: "An offence for which the police may arrest without a warrant.", context: "Criminal Procedure" },
  { term: "Non-Cognizable Offence", definition: "An offence for which a police officer has no authority to arrest without a warrant.", context: "Criminal Procedure" },
  { term: "Bailable Offence", definition: "An offence in which bail is a matter of right.", context: "Criminal Procedure" },
  { term: "Non-Bailable Offence", definition: "An offence where bail is a matter of discretion of the court, not a right.", context: "Criminal Procedure" },
  { term: "Summons", definition: "A document issued by a court ordering a person to appear before it.", context: "Court Procedure" },
  { term: "Warrant", definition: "A written order issued by a judicial officer authorizing the police to perform an act, such as making an arrest.", context: "Law Enforcement" },
  { term: "Chargesheet", definition: "A final report prepared by the police after completing their investigation of a case.", context: "Police Procedure" },
  { term: "Quashing", definition: "The act of a court setting aside or nullifying a legal proceeding or document, like an FIR.", context: "Legal Remedy" },
  { term: "Ex Parte", definition: "A legal proceeding brought by one person in the absence of the other.", context: "Court Procedure" },
  { term: "Injunction", definition: "A court order requiring a person to do or cease doing a specific action.", context: "Civil Law" }
];

const constitutionArticles = [
  { articleNumber: "Article 14", title: "Equality before law", content: "The State shall not deny to any person equality before the law or the equal protection of the laws.", part: "Part III: Fundamental Rights" },
  { articleNumber: "Article 19", title: "Protection of six rights regarding freedom", content: "Freedom of speech and expression, assembly, association, movement, residence, and profession.", part: "Part III: Fundamental Rights" },
  { articleNumber: "Article 21", title: "Protection of life and personal liberty", content: "No person shall be deprived of his life or personal liberty except according to procedure established by law.", part: "Part III: Fundamental Rights" },
  { articleNumber: "Article 22", title: "Protection against arrest and detention in certain cases", content: "Every person who is arrested shall be informed of the grounds and produced before a magistrate within 24 hours.", part: "Part III: Fundamental Rights" },
  { articleNumber: "Article 32", title: "Right to Constitutional Remedies", content: "The right to move the Supreme Court for the enforcement of Fundamental Rights.", part: "Part III: Fundamental Rights" },
  { articleNumber: "Article 44", title: "Uniform Civil Code", content: "The State shall endeavour to secure for the citizens a uniform civil code throughout the territory of India.", part: "Part IV: Directive Principles" }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connecting to NyaySetu DB...");
    
    await LegalTerm.deleteMany({});
    await ConstitutionArticle.deleteMany({});
    console.log("Cleaning old legal data...");

    await LegalTerm.insertMany(legalTerms);
    await ConstitutionArticle.insertMany(constitutionArticles);

    console.log(`✅ Successfully seeded ${legalTerms.length} IPC/Legal terms!`);
    console.log(`✅ Successfully seeded ${constitutionArticles.length} Constitution articles!`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
}

seedDatabase();