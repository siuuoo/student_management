const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const router = express.Router();

const fields = ['numero', 'nom', 'prenom', 'email', 'filiere', 'niveau'];
function cleanPayload(body) {
  const data = {};
  for (const field of fields) {
    if (body[field] !== undefined) data[field] = String(body[field]).trim();
  }
  return data;
}

// GET /api/students?search=... — list/search
router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = search ? { $or: fields.map(field => ({ [field]: { $regex: search, $options: 'i' } })) } : {};
    const students = await Student.find(filter).sort({ nom: 1, prenom: 1 });
    res.json(students);
  } catch (error) { next(error); }
});

// GET /api/students/stats — dashboard statistics
router.get('/stats', async (_req, res, next) => {
  try {
    const [total, byFiliere] = await Promise.all([
      Student.countDocuments(),
      Student.aggregate([{ $group: { _id: '$filiere', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);
    res.json({ total, byFiliere });
  } catch (error) { next(error); }
});

// POST /api/students — create
router.post('/', async (req, res, next) => {
  try {
    const payload = cleanPayload(req.body);
    const student = await Student.create(payload);
    res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Ce numéro étudiant existe déjà.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
});

// PUT /api/students/:id — update
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Identifiant invalide.' });
    const student = await Student.findByIdAndUpdate(req.params.id, cleanPayload(req.body), {
      new: true, runValidators: true
    });
    if (!student) return res.status(404).json({ message: 'Étudiant introuvable.' });
    res.json(student);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Ce numéro étudiant existe déjà.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
});

// DELETE /api/students/:id — delete
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Identifiant invalide.' });
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Étudiant introuvable.' });
    res.json({ message: 'Étudiant supprimé.' });
  } catch (error) { next(error); }
});

module.exports = router;
