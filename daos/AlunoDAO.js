const Aluno = require('../models/Aluno');
const Emprestimo = require('../models/Emprestimo');
const httpError = require('../utils/httpError');

class AlunoDAO {
  async criar(dados) {
    const aluno = new Aluno(dados);
    return await aluno.save();
  }

  async listarTodos() {
    return await Aluno.find().sort({ createdAt: -1 });
  }

  async buscarPorId(id) {
    return await Aluno.findById(id);
  }

  async atualizar(id, dados) {
    return await Aluno.findByIdAndUpdate(id, dados, { new: true, runValidators: true });
  }

  async deletar(id) {
    if (await Emprestimo.exists({ aluno: id })) {
      throw httpError(409, 'Este aluno possui empréstimos. Remova os empréstimos antes de excluir o cadastro.');
    }
    return await Aluno.findByIdAndDelete(id);
  }
}

module.exports = new AlunoDAO();
