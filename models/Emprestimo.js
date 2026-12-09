const mongoose = require('mongoose');

const EmprestimoSchema = new mongoose.Schema({
  aluno: { type: mongoose.Schema.Types.ObjectId, ref: 'Aluno', required: true },
  livros: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Livro' }],
    required: true,
    validate: {
      validator: (livros) => livros.length >= 1 && new Set(livros.map(String)).size === livros.length,
      message: 'Selecione pelo menos um livro e não repita títulos.'
    }
  },
  dataEmprestimo: { type: Date, default: Date.now },
  dataDevolucaoPrevista: { type: Date, required: true },
  status: { type: String, enum: ['ATIVO', 'DEVOLVIDO', 'ATRASADO'], default: 'ATIVO' }
}, { timestamps: true });

module.exports = mongoose.model('Emprestimo', EmprestimoSchema);
