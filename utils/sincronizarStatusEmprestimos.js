const Emprestimo = require('../models/Emprestimo');
const { obterStatusEmprestimo } = require('./statusEmprestimo');

async function sincronizarStatusEmprestimos() {
  const emprestimos = await Emprestimo.find({
    status: { $in: ['ATIVO', 'ATRASADO'] }
  }).select('_id status dataDevolucaoPrevista');

  const operacoes = emprestimos
    .map((emprestimo) => ({
      updateOne: {
        filter: { _id: emprestimo._id, status: emprestimo.status },
        update: {
          $set: {
            status: obterStatusEmprestimo(
              emprestimo.dataDevolucaoPrevista,
              emprestimo.status
            )
          }
        }
      }
    }))
    .filter((operacao, index) => (
      operacao.updateOne.update.$set.status !== emprestimos[index].status
    ));

  if (operacoes.length > 0) await Emprestimo.bulkWrite(operacoes);
}

module.exports = sincronizarStatusEmprestimos;
