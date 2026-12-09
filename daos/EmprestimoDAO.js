const mongoose = require('mongoose');
const Emprestimo = require('../models/Emprestimo');
const Aluno = require('../models/Aluno');
const Livro = require('../models/Livro');
const httpError = require('../utils/httpError');
const { obterStatusEmprestimo } = require('../utils/statusEmprestimo');
const sincronizarStatusEmprestimos = require('../utils/sincronizarStatusEmprestimos');

const STATUS_QUE_OCUPAM_EXEMPLAR = ['ATIVO', 'ATRASADO'];

async function validarRelacionamentos(dados, emprestimoAtual = null) {
  if (!mongoose.isValidObjectId(dados.aluno)) {
    throw httpError(400, 'Selecione um aluno válido.');
  }
  if (!Array.isArray(dados.livros) || dados.livros.length < 1) {
    throw httpError(400, 'Um empréstimo deve conter pelo menos um livro.');
  }
  if (new Set(dados.livros.map(String)).size !== dados.livros.length) {
    throw httpError(400, 'Não é possível adicionar o mesmo livro mais de uma vez.');
  }
  if (dados.livros.some((id) => !mongoose.isValidObjectId(id))) {
    throw httpError(400, 'Um ou mais livros selecionados são inválidos.');
  }

  const [alunoExiste, livrosExistentes] = await Promise.all([
    Aluno.exists({ _id: dados.aluno }),
    Livro.find({ _id: { $in: dados.livros } }).select('_id titulo quantidadeDisponivel')
  ]);
  if (!alunoExiste) throw httpError(400, 'O aluno selecionado não existe.');
  if (livrosExistentes.length !== dados.livros.length) {
    throw httpError(400, 'Um ou mais livros selecionados não existem.');
  }

  const status = dados.status || emprestimoAtual?.status || 'ATIVO';
  if (STATUS_QUE_OCUPAM_EXEMPLAR.includes(status)) {
    const emprestimosAtivos = await Promise.all(livrosExistentes.map(async (livro) => {
      const filtro = {
        livros: livro._id,
        status: { $in: STATUS_QUE_OCUPAM_EXEMPLAR }
      };
      if (emprestimoAtual) filtro._id = { $ne: emprestimoAtual._id };
      const quantidadeEmprestada = await Emprestimo.countDocuments(filtro);
      return { livro, quantidadeEmprestada };
    }));

    const semExemplares = emprestimosAtivos.find(({ livro, quantidadeEmprestada }) =>
      quantidadeEmprestada >= livro.quantidadeDisponivel
    );
    if (semExemplares) {
      throw httpError(409, `Não há exemplares disponíveis de "${semExemplares.livro.titulo}".`);
    }
  }
}

class EmprestimoDAO {
  async criar(dados) {
    const dadosComStatus = {
      ...dados,
      status: obterStatusEmprestimo(
        dados.dataDevolucaoPrevista,
        dados.status || 'ATIVO'
      )
    };
    await validarRelacionamentos(dadosComStatus);
    const emprestimo = await new Emprestimo(dadosComStatus).save();
    return emprestimo.populate(['aluno', 'livros']);
  }

  async listarTodos() {
    await sincronizarStatusEmprestimos();
    return Emprestimo.find().populate('aluno').populate('livros').sort({ createdAt: -1 });
  }

  async buscarPorId(id) {
    await sincronizarStatusEmprestimos();
    return Emprestimo.findById(id).populate('aluno').populate('livros');
  }

  async atualizar(id, dados) {
    const emprestimo = await Emprestimo.findById(id);
    if (!emprestimo) return null;
    const dadosAtualizados = { ...emprestimo.toObject(), ...dados };
    dadosAtualizados.status = obterStatusEmprestimo(
      dadosAtualizados.dataDevolucaoPrevista,
      dadosAtualizados.status
    );
    await validarRelacionamentos(dadosAtualizados, emprestimo);
    emprestimo.set({ ...dados, status: dadosAtualizados.status });
    await emprestimo.save();
    return emprestimo.populate(['aluno', 'livros']);
  }

  async deletar(id) {
    return Emprestimo.findByIdAndDelete(id);
  }
}

module.exports = new EmprestimoDAO();
