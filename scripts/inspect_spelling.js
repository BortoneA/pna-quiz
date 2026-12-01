const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;

console.log('=== INSPECTION OF "medica" (sample 20 occurrences) ===');
let medicaCount = 0;
for (let i = 2000; i <= 2999; i++) {
  const text = qs[i].enunciado;
  const matches = [...text.matchAll(/\bmedica\b/gi)];
  if (matches.length > 0) {
    medicaCount++;
    if (medicaCount <= 15) {
      console.log(`[Q #${i} ${qs[i].id}]:`);
      matches.forEach(m => {
        const start = Math.max(0, m.index - 30);
        const end = Math.min(text.length, m.index + 35);
        console.log(`   "...${text.slice(start, end).replace(/\n/g, ' ')}..."`);
      });
    }
  }
}
console.log('Total questions with "medica":', medicaCount);

console.log('\n=== INSPECTION OF OTHER SPELLING FLAGS ===');
const wordsToCheck = ['diagnostico', 'diagnostica', 'medico', 'periodo', 'clinico'];
wordsToCheck.forEach(w => {
  const reg = new RegExp(`\\b${w}\\b`, 'gi');
  console.log(`--- Checking word: ${w} ---`);
  for (let i = 2000; i <= 2999; i++) {
    const text = qs[i].enunciado;
    const matches = [...text.matchAll(reg)];
    if (matches.length > 0) {
      matches.forEach(m => {
        const start = Math.max(0, m.index - 30);
        const end = Math.min(text.length, m.index + 35);
        console.log(`[Q #${i} ${qs[i].id}]: "...${text.slice(start, end).replace(/\n/g, ' ')}..."`);
      });
    }
  }
});
