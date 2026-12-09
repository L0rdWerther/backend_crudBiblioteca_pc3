require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const livroRoutes = require('./routes/livroRoutes');
const alunoRoutes = require('./routes/alunoRoutes');
const emprestimoRoutes = require('./routes/emprestimoRoutes');
const errorHandler = require('./middleware/errorHandler');
const sincronizarStatusEmprestimos = require('./utils/sincronizarStatusEmprestimos');

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error('Origem não autorizada pelo CORS.');
    error.statusCode = 403;
    return callback(error);
  }
}));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ status: 'API Biblioteca Online' }));
app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'indisponivel',
    database: connected ? 'conectado' : 'desconectado'
  });
});

app.use('/api/livros', livroRoutes);
app.use('/api/alunos', alunoRoutes);
app.use('/api/emprestimos', emprestimoRoutes);
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(errorHandler);

async function start() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/biblioteca';
  await mongoose.connect(mongoUri);
  console.log('MongoDB conectado');

  await sincronizarStatusEmprestimos();
  const timer = setInterval(() => {
    sincronizarStatusEmprestimos().catch((error) => {
      console.error('Erro ao atualizar status dos empréstimos:', error.message);
    });
  }, 60 * 1000);
  timer.unref();

  const port = process.env.PORT || 3001;
  return app.listen(port, () => console.log(`Servidor rodando na porta ${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Não foi possível iniciar a API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
