const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  numero: { type: String, required: true, trim: true, unique: true },
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  email: {
    type: String, required: true, trim: true, lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Adresse email invalide']
  },
  filiere: { type: String, required: true, trim: true },
  niveau: { type: String, required: true, trim: true }
}, { timestamps: true, collection: 'Student' });

module.exports = mongoose.model('Student', studentSchema);
