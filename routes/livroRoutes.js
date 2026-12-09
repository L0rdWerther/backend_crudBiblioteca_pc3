const express = require('express');
const LivroDAO = require('../daos/LivroDAO');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json(await LivroDAO.listarTodos());
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const livro = await LivroDAO.buscarPorId(req.params.id);
  if (!livro) throw httpError(404, 'Livro não encontrado.');
  res.json(livro);
}));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await LivroDAO.criar(req.body));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const livro = await LivroDAO.atualizar(req.params.id, req.body);
  if (!livro) throw httpError(404, 'Livro não encontrado.');
  res.json(livro);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const livro = await LivroDAO.deletar(req.params.id);
  if (!livro) throw httpError(404, 'Livro não encontrado.');
  res.status(204).send();
}));

module.exports = router;
