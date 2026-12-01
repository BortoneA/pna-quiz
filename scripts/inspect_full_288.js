const fs = require('fs');
const data = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
for (let i = 3040; i <= 3049; i++) {
  const q = data.questoes[i];
  console.log(`=== [${i}] ${q.id} (Gabarito: ${q.resposta_correta}) ===`);
  console.log('ENUNCIADO:\n' + q.enunciado);
  console.log('ALTERNATIVAS:');
  for (const [k, v] of Object.entries(q.alternativas)) {
    console.log(`  ${k}: ${v}`);
  }
  console.log('\n');
}
