const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

db.forEach(q => {
  const exp = q.explicacao || '';
  if (!/(?:^|\n)(?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+.*alternativas/i.test(exp)) {
    console.log(q.id, 'does not have standard 3. header');
  }
});
