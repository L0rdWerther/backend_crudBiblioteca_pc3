module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O corpo da requisição contém JSON inválido.' });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return res.status(409).json({ erro: `Já existe um registro com este valor para ${field || 'um campo único'}.` });
  }

  const status = error.statusCode || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  const message = status === 500 ? 'Erro interno do servidor.' : error.message;
  if (status === 500) console.error(error);
  return res.status(status).json({ erro: message });
};
