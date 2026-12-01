const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');
const report = require('./ortho_shard_2.json');

const dups = [];
report.flaggedQuestions.forEach(q => {
  q.issues.filter(i => i.type === 'DUPLICATE_WORD').forEach(iss => {
    dups.push({ qIndex: q.index, id: q.id, snippet: iss.snippet, desc: iss.desc });
  });
});

console.log('=== DETAILED INSPECTION OF DUPLICATE WORDS ===');
dups.forEach((d, i) => {
  const fullText = db.questoes[d.qIndex].enunciado;
  // find exact text around snippet
  console.log(`\n[${i+1}] Q[${d.qIndex}] (${d.id}): ${d.desc}`);
  console.log(`Snippet: "${d.snippet.replace(/\n/g, ' ')}"`);
});
