const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

let success = 0;
let failed = [];

db.forEach(q => {
  const exp = q.explicacao || '';
  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const m = exp.match(sec3Regex);
  if (m) {
    success++;
  } else {
    failed.push(q.id);
  }
});

console.log('Successfully split 3-way:', success, 'of', db.length);
console.log('Failed:', failed.length);
if (failed.length > 0) console.log('Failed IDs:', failed.slice(0, 10));
