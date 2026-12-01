const fs = require('fs');

const data = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_6.json', 'utf8'));

for (let i = 0; i < 15; i++) {
  const q = data[i];
  console.log(`[#${i}] ID: ${q.id} | Area: ${q.area} | Sub: ${q.subarea} | DifAtual: ${q.dificuldade_atual}`);
  console.log('Q:', q.enunciado.substring(0, 160) + '...');
  console.log('R:', q.resposta_correta, '->', q.alternativas ? q.alternativas[q.resposta_correta] : 'N/A');
  console.log('---');
}
