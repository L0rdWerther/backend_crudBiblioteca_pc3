const mongoose = require('mongoose');
const Emprestimo = require('../models/Emprestimo');
const Aluno = require('../models/Aluno');
const Livro = require('../models/Livro');
const httpError = require('../utils/httpError');

async function validarRelacionamentos(dados) {
  if (!mongoose.isValidObjectId(dados.aluno)) {
    throw httpError(400, 'Selecione um aluno válido.');
  }
  if (!Array.isArray(dados.livros) || dados.livros.length < 2) {
    throw httpError(400, 'Um empréstimo deve conter pelo menos dois livros.');
  }
  if (new Set(dados.livros.map(String)).size !== dados.livros.length) {
    throw httpError(400, 'Não é possível adicionar o mesmo livro mais de uma vez.');
  }
  if (dados.livros.some((id) => !mongoose.isValidObjectId(id))) {
    throw httpError(400, 'Um ou mais livros selecionados são inválidos.');
  }

  const [alunoExiste, quantidadeLivros] = await Promise.all([
    Aluno.exists({ _id: dados.aluno }),
    Livro.countDocuments({ _id: { $in: dados.livros } })
  ]);
  if (!alunoExiste) throw httpError(400, 'O aluno selecionado não existe.');
  if (quantidadeLivros !== dados.livros.length) {
    throw httpError(400, 'Um ou mais livros selecionados não existem.');
  }
}

class EmprestimoDAO {
  async criar(dados) {
    await validarRelacionamentos(dados);
    const emprestimo = await new Emprestimo(dados).save();
    return emprestimo.populate(['aluno', 'livros']);
  }

  async listarTodos() {
    return Emprestimo.find().populate('aluno').populate('livros').sort({ createdAt: -1 });
  }

  async buscarPorId(id) {
    return Emprestimo.findById(id).populate('aluno').populate('livros');
  }

  async atualizar(id, dados) {
    await validarRelacionamentos(dados);
    const emprestimo = await Emprestimo.findById(id);
    if (!emprestimo) return null;
    emprestimo.set(dados);
    await emprestimo.save();
    return emprestimo.populate(['aluno', 'livros']);
  }

  async deletar(id) {
    return Emprestimo.findByIdAndDelete(id);
  }
}

module.exports = new EmprestimoDAO();
