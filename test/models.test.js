const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Aluno = require('../models/Aluno');
const Livro = require('../models/Livro');
const Emprestimo = require('../models/Emprestimo');

test('empréstimo exige pelo menos dois livros diferentes', async () => {
  const aluno = new mongoose.Types.ObjectId();
  const livro = new mongoose.Types.ObjectId();
  const emprestimo = new Emprestimo({
    aluno,
    livros: [livro],
    dataDevolucaoPrevista: new Date()
  });

  test('empréstimo rejeita o mesmo livro repetido', async () => {
    const livro = new mongoose.Types.ObjectId();
    const emprestimo = new Emprestimo({
      aluno: new mongoose.Types.ObjectId(),
      livros: [livro, livro],
      dataDevolucaoPrevista: new Date()
    });

    await assert.rejects(emprestimo.validate(), (error) => {
      assert.match(error.errors.livros.message, /pelo menos dois livros/);
      return true;
    });
  });

  await assert.rejects(emprestimo.validate(), (error) => {
    assert.match(error.errors.livros.message, /pelo menos dois livros/);
    return true;
  });
});

test('empréstimo aceita aluno e dois livros distintos', async () => {
  const emprestimo = new Emprestimo({
    aluno: new mongoose.Types.ObjectId(),
    livros: [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()],
    dataDevolucaoPrevista: new Date()
  });

  await assert.doesNotReject(emprestimo.validate());
});

test('aluno exige e-mail válido', async () => {
  const aluno = new Aluno({
    nome: 'Pessoa Teste',
    matricula: 'TESTE-1',
    curso: 'Sistemas',
    email: 'email-invalido'
  });

  await assert.rejects(aluno.validate(), (error) => {
    assert.ok(error.errors.email);
    return true;
  });
});

test('livro não aceita quantidade disponível negativa', async () => {
  const livro = new Livro({
    titulo: 'Livro de teste',
    autor: 'Autoria',
    isbn: '9780000000000',
    categoria: 'Teste',
    quantidadeDisponivel: -1
  });

  await assert.rejects(livro.validate(), (error) => {
    assert.ok(error.errors.quantidadeDisponivel);
    return true;
  });
});
