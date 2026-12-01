const fs = require('fs');

const startIdx = parseInt(process.argv[2] || '3990', 10);
const count = parseInt(process.argv[3] || '10', 10);

const data = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

for (let i = startIdx; i < startIdx + count && i < data.questoes.length; i++) {
  const q = data.questoes[i];
  console.log(`\n========================================`);
  console.log(`INDEX: ${i} | ID: ${q.id} | GABARITO: ${q.resposta_correta}`);
  console.log(`ENUNCIADO:\n${q.enunciado}`);
  console.log(`ALTERNATIVAS:`);
  for (const [k, v] of Object.entries(q.alternativas)) {
    console.log(`  ${k}: ${v}`);
  }
}
