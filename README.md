# Biblioteca Universitária — API

API REST em Node.js, Express e MongoDB/Mongoose para alunos, livros e empréstimos.

## Executar localmente

Requer Node.js 18+ e acesso a um MongoDB local ou Atlas.

```powershell
Copy-Item .env.example .env
# Edite .env e informe MONGO_URI com sua URI privada do MongoDB
npm install
npm start
```

A API inicia na porta `3001` por padrão. Confirme a conexão em `http://localhost:3001/api/health`.

Variáveis:

- `MONGO_URI`: URI privada do MongoDB; não publique o arquivo `.env`.
- `PORT`: porta opcional do servidor.
- `FRONTEND_URL`: origem permitida pelo CORS (em desenvolvimento, `http://localhost:3000`).

## Recursos

- `/api/alunos`: CRUD de alunos.
- `/api/livros`: CRUD de livros.
- `/api/emprestimos`: CRUD de empréstimos.
- `/api/health`: status do servidor e do banco.

Um empréstimo deve referenciar um aluno existente e pelo menos um livro existente. O backend atualiza automaticamente o status entre `ATIVO` e `ATRASADO` conforme a data prevista (considerando o fuso `America/Sao_Paulo`); `DEVOLVIDO` é preservado. Essa atualização ocorre ao iniciar a API, periodicamente e ao consultar empréstimos. Empréstimos ativos e atrasados ocupam exemplares; o sistema recusa novos empréstimos quando todos os exemplares do título já estão emprestados. O campo `quantidadeDisponivel` representa o total de exemplares cadastrados no acervo. Alunos e livros usados por empréstimos não podem ser excluídos até que os empréstimos associados sejam removidos.

## Testes

```powershell
npm test
```
