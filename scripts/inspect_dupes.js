const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;
const report = JSON.parse(fs.readFileSync('scripts/ortho_shard_3.json', 'utf8'));

const dupes = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'DUPLICATE_WORD'));
console.log(`Total questions with duplicate word: ${dupes.length}`);

dupes.forEach(q => {
  const item = qs[q.index];
  const dIss = q.issues.filter(i => i.type === 'DUPLICATE_WORD');
  dIss.forEach(iss => {
    console.log(`[Q #${q.index} | ${q.id}] duplicate "${iss.desc}" -> Context: "...${iss.snippet}..."`);
  });
});
