const express = require('express');
const EmprestimoDAO = require('../daos/EmprestimoDAO');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json(await EmprestimoDAO.listarTodos());
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const emprestimo = await EmprestimoDAO.buscarPorId(req.params.id);
  if (!emprestimo) throw httpError(404, 'Empréstimo não encontrado.');
  res.json(emprestimo);
}));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await EmprestimoDAO.criar(req.body));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const emprestimo = await EmprestimoDAO.atualizar(req.params.id, req.body);
  if (!emprestimo) throw httpError(404, 'Empréstimo não encontrado.');
  res.json(emprestimo);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const emprestimo = await EmprestimoDAO.deletar(req.params.id);
  if (!emprestimo) throw httpError(404, 'Empréstimo não encontrado.');
  res.status(204).send();
}));

module.exports = router;
