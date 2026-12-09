const Livro = require('../models/Livro');
const Emprestimo = require('../models/Emprestimo');
const httpError = require('../utils/httpError');

class LivroDAO {
  async criar(dados) {
    const livro = new Livro(dados);
    return await livro.save();
  }

  async listarTodos() {
    return await Livro.find().sort({ createdAt: -1 });
  }

  async buscarPorId(id) {
    return await Livro.findById(id);
  }

  async atualizar(id, dados) {
    return await Livro.findByIdAndUpdate(id, dados, { new: true, runValidators: true });
  }

  async deletar(id) {
    if (await Emprestimo.exists({ livros: id })) {
      throw httpError(409, 'Este livro consta em empréstimos. Remova os empréstimos antes de excluir o cadastro.');
    }
    return await Livro.findByIdAndDelete(id);
  }
}

module.exports = new LivroDAO();
