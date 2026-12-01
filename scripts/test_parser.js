const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

function parseSec3Map(sec3Content) {
  const lines = sec3Content.split('\n');
  const map = {};
  let currentLetters = [];
  let currentText = '';

  function flush() {
    if (currentLetters.length > 0 && currentText.trim()) {
      for (const l of currentLetters) {
        if (!map[l]) map[l] = currentText.trim();
        else map[l] += ' ' + currentText.trim();
      }
    }
    currentLetters = [];
    currentText = '';
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^(?:##\s*|###\s*)?[1-5]\./i.test(trimmed)) break;
    if (/porque estão erradas/i.test(trimmed) || /porque estão certas/i.test(trimmed)) continue;

    const headerMatch = trimmed.match(/^(?:[•\-*]\s*)?(?:\*\*)?([A-E](?:\s*(?:,|e|ou|\/|-)\s*[A-E])*)\s*(?:\)|\:|\s+[-–—]|\s*\([^\)]+\))\s*(?:\*\*)?\s*:?\s*(.*)$/i);
    if (headerMatch && headerMatch[1]) {
      const rawHeader = headerMatch[1];
      const cleaned = rawHeader
        .replace(/\s+e\s+([A-E])\b/gi, ', $1')
        .replace(/\s+ou\s+([A-E])\b/gi, ', $1')
        .replace(/[\/–—\-]/g, ',');
      const lettersFound = cleaned.split(/[^A-E]+/i).map(s => s.trim().toUpperCase()).filter(s => s.length === 1 && s >= 'A' && s <= 'E');
      if (lettersFound.length > 0) {
        flush();
        currentLetters = lettersFound;
        currentText = headerMatch[2] ? headerMatch[2].trim() : '';
        continue;
      }
    }

    if (currentLetters.length > 0) {
      currentText += ' ' + trimmed;
    }
  }
  flush();
  return map;
}

let hasAll5 = 0;
let hasAllDistractors = 0;
let missingDistractorsList = [];

db.forEach(q => {
  const exp = q.explicacao || '';
  const m = exp.match(/(?:^|\n)(?:##\s*|###\s*)?3\.\s*([^\n]*(?:porque|por que|alternativa|análise|analise|justificativa|opç)[^\n]*)\n([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*|$))/i);
  const sec3 = m ? m[2] : '';
  const map = parseSec3Map(sec3);
  const correct = (q.resposta_correta || '').toUpperCase();
  const alts = q.alternativas || {};
  const allLetters = Object.keys(alts);
  const distractors = allLetters.filter(l => l !== correct);

  const missingAll = allLetters.filter(l => !map[l]);
  const missingDist = distractors.filter(l => !map[l]);

  if (missingAll.length === 0) hasAll5++;
  if (missingDist.length === 0) hasAllDistractors++;
  else missingDistractorsList.push({ id: q.id, correct, missingDist, sec3Start: sec3.slice(0, 150) });
});

console.log('Total questions:', db.length);
console.log('Already has all 5 in Sec 3:', hasAll5);
console.log('Already has all distractors in Sec 3:', hasAllDistractors);
console.log('Questions with missing distractors:', missingDistractorsList.length);
if (missingDistractorsList.length > 0) {
  console.log('Sample missing distractors (first 5):', JSON.stringify(missingDistractorsList.slice(0, 5), null, 2));
}
