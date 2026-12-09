const FORMATADOR_DATA = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

function dataLocal(date) {
  const partes = FORMATADOR_DATA.formatToParts(new Date(date));
  const valores = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
  return `${valores.year}-${valores.month}-${valores.day}`;
}

function obterStatusEmprestimo(dataDevolucaoPrevista, statusAtual, agora = new Date()) {
  if (statusAtual === 'DEVOLVIDO') return 'DEVOLVIDO';
  const vencimento = new Date(dataDevolucaoPrevista);
  if (Number.isNaN(vencimento.getTime())) return statusAtual;
  return dataLocal(vencimento) < dataLocal(agora) ? 'ATRASADO' : 'ATIVO';
}

module.exports = { obterStatusEmprestimo };
