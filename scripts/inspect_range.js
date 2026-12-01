const fs = require('fs');
const data = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const start = parseInt(process.argv[2] || '2840', 10);
const count = parseInt(process.argv[3] || '10', 10);

for (let i = start; i < start + count && i < data.questoes.length; i++) {
  const q = data.questoes[i];
  console.log(`=== INDEX ${i} | ${q.id} | Gabarito: ${q.resposta_correta} ===`);
  console.log('ENUNCIADO:\n' + q.enunciado);
  const alts = q.alternativas || q.opcoes || {};
  console.log('ALTERNATIVAS:');
  for (const [k, v] of Object.entries(alts)) {
    console.log(`  ${k}: ${v}`);
  }
  console.log('--------------------------------------------------\n');
}
