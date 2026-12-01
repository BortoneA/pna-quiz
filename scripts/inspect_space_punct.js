const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;
const report = JSON.parse(fs.readFileSync('scripts/ortho_shard_3.json', 'utf8'));

const spacePunct = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'SPACE_BEFORE_PUNCTUATION'));
console.log('=== SPACE BEFORE PUNCTUATION (all 10) ===');
spacePunct.forEach(q => {
  const item = qs[q.index];
  console.log(`[Index ${q.index} | ID: ${q.id}]`);
  const matches = [...item.enunciado.matchAll(/(\S{1,25}\s+[,;:\.\?!]\s*\S{0,25})/g)];
  matches.forEach(m => console.log('   Match:', JSON.stringify(m[0])));
});
