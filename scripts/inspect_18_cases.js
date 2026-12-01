const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

// Run test_full_coverage logic and print the 18 questions
const ids = ['SIM2023-01-100', 'SIM2023-10-060', 'SIM2023-10-061', 'SIM2023-16-044', 'SIM2023-19-078', 'SIM2023-20-111', 'SIM2023-21-017', 'SIM2023-28-094', 'SIM2023-29-097', 'SIM2023-29-098', 'SIM2023-29-099', 'SIM2023-29-112', 'SIM2023-29-114', 'SIM2023-29-126', 'SIM2023-29-134', 'SIM2023-29-137', 'SIM2023-29-150', 'SIM2023-30-006'];

ids.forEach(id => {
  const q = db.find(x => x.id === id);
  console.log('=== ' + id + ' (Correct: ' + q.resposta_correta + ') ===');
  console.log('alternativas:', q.alternativas);
  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const m = (q.explicacao || '').match(sec3Regex);
  console.log('sec3:\n' + (m ? m[2].trim() : 'NONE') + '\n');
});
