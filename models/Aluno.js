const mongoose = require('mongoose');

const AlunoSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  matricula: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
  curso: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  }
}, { timestamps: true });

module.exports = mongoose.model('Aluno', AlunoSchema);
