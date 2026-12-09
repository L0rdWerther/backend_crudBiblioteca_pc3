const mongoose = require('mongoose');

const LivroSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
  autor: { type: String, required: true, trim: true, maxlength: 120 },
  isbn: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  categoria: { type: String, required: true, trim: true, maxlength: 80 },
  quantidadeDisponivel: { type: Number, required: true, min: 0, validate: Number.isInteger }
}, { timestamps: true });

module.exports = mongoose.model('Livro', LivroSchema);
