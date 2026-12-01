const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');
const report = require('./ortho_shard_2.json');

const dups = [];
report.flaggedQuestions.forEach(q => {
  q.issues.filter(i => i.type === 'DUPLICATE_WORD').forEach(iss => {
    dups.push({ qIndex: q.index, id: q.id, snippet: iss.snippet, desc: iss.desc });
  });
});

console.log('Total DUPLICATE_WORD:', dups.length);
dups.forEach((d, i) => {
  console.log(`${i+1}. Q[${d.qIndex}] (${d.id}) ${d.desc}: [${d.snippet.replace(/\n/g, ' ')}]`);
});
