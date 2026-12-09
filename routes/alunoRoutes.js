const express = require('express');
const AlunoDAO = require('../daos/AlunoDAO');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json(await AlunoDAO.listarTodos());
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const aluno = await AlunoDAO.buscarPorId(req.params.id);
  if (!aluno) throw httpError(404, 'Aluno não encontrado.');
  res.json(aluno);
}));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await AlunoDAO.criar(req.body));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const aluno = await AlunoDAO.atualizar(req.params.id, req.body);
  if (!aluno) throw httpError(404, 'Aluno não encontrado.');
  res.json(aluno);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const aluno = await AlunoDAO.deletar(req.params.id);
  if (!aluno) throw httpError(404, 'Aluno não encontrado.');
  res.status(204).send();
}));

module.exports = router;
