const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Aluno = require('../models/Aluno');
const Livro = require('../models/Livro');
const Emprestimo = require('../models/Emprestimo');
const { obterStatusEmprestimo } = require('../utils/statusEmprestimo');

function novoEmprestimo(livros) {
  return new Emprestimo({
    aluno: new mongoose.Types.ObjectId(),
    livros,
    dataDevolucaoPrevista: new Date()
  });
}

test('empréstimo exige pelo menos um livro', async () => {
  const emprestimo = novoEmprestimo([]);

  await assert.rejects(emprestimo.validate(), (error) => {
    assert.match(error.errors.livros.message, /pelo menos um livro/);
    return true;
  });
});

test('empréstimo aceita um livro', async () => {
  await assert.doesNotReject(novoEmprestimo([new mongoose.Types.ObjectId()]).validate());
});

test('empréstimo aceita vários livros diferentes', async () => {
  await assert.doesNotReject(novoEmprestimo([
    new mongoose.Types.ObjectId(),
    new mongoose.Types.ObjectId()
  ]).validate());
});

test('empréstimo rejeita o mesmo livro repetido', async () => {
  const livro = new mongoose.Types.ObjectId();

  await assert.rejects(novoEmprestimo([livro, livro]).validate(), (error) => {
    assert.match(error.errors.livros.message, /não repita/);
    return true;
  });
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

test('empréstimo só fica atrasado depois do fim do dia previsto em São Paulo', () => {
  const vencimentoHoje = new Date('2026-12-10T02:59:59.000Z');
  const agoraHoje = new Date('2026-12-10T02:00:00.000Z');
  assert.equal(obterStatusEmprestimo(vencimentoHoje, 'ATIVO', agoraHoje), 'ATIVO');

  const vencimentoOntem = new Date('2026-12-09T02:59:59.000Z');
  const agoraHojeDeManha = new Date('2026-12-10T12:00:00.000Z');
  assert.equal(obterStatusEmprestimo(vencimentoOntem, 'ATIVO', agoraHojeDeManha), 'ATRASADO');
});

test('devolvido não volta a ficar atrasado', () => {
  assert.equal(
    obterStatusEmprestimo('2026-12-01T12:00:00.000Z', 'DEVOLVIDO', new Date('2026-12-10T12:00:00.000Z')),
    'DEVOLVIDO'
  );
});
