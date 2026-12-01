const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

function getExplanationsFromSec3(sec3Body, validLetters) {
  const lines = sec3Body.split('\n');
  const result = {}; // letter -> text
  let currentLetters = [];
  let currentText = '';

  function flush() {
    if (currentLetters.length > 0 && currentText.trim()) {
      for (const l of currentLetters) {
        if (!result[l]) result[l] = currentText.trim();
        else result[l] += ' ' + currentText.trim();
      }
    }
    currentLetters = [];
    currentText = '';
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^(?:##\s*|###\s*)?[1-5]\./i.test(trimmed)) break;

    // Remove leading bullet characters
    const noBullet = trimmed.replace(/^[•\-*]+\s*/, '');

    // Check if line starts with alternative letter(s)
    // We look for patterns like:
    // A) ...
    // A: ...
    // A (texto): ...
    // A - texto: ...
    // **A)** ...
    // **A (texto)**: ...
    // A e B) ...
    // A, B e C) ...
    // B, C, D e E: ...
    // A) ... / B) ... : ...
    const headerMatch = noBullet.match(/^(\*{0,2}[A-E](?:[^\:\n\)]*?[A-E])?\*{0,2}(?:\)|\:|\s+[-–—]|\s*\([^\)]+\)))(.*)$/i);

    if (headerMatch) {
      const headerText = headerMatch[1];
      const rest = headerMatch[2];

      // Extract all letters from headerText
      // Find all letters A-E that are followed by ')', ':', '(', or space or end of string, OR preceded by comma/e/ou
      const found = [];
      for (const l of validLetters) {
        // Regex to check if letter l is present as an identifier in headerText
        // Matches e.g. 'A)', 'A:', 'A (', ' e A', ', A', '- A', '^A'
        const lRegex = new RegExp('(?:^|[\\s,•\\-*\/\\(]|\\b\\*{1,2})' + l + '(?=[\\s\\)\\:\\(\\/,\\-\\–—]|\\*{1,2}|$)', 'i');
        if (lRegex.test(headerText)) {
          // Double check it's not the Portuguese conjunction 'e'
          if (l === 'E' && /(?:^|[\s,])[A-D]\s+e\s+[A-D]/i.test(headerText)) {
            // here ' e ' was between two other letters e.g. 'B e C', so E is not an identifier
            continue;
          }
          found.push(l);
        }
      }

      if (found.length > 0) {
        flush();
        currentLetters = found;
        currentText = rest ? rest.replace(/^[\s\:\-–—\)]+/, '').trim() : '';
        continue;
      }
    }

    if (currentLetters.length > 0) {
      currentText += ' ' + trimmed;
    }
  }
  flush();
  return result;
}

let totalQuestions = db.length;
let fullyCovered5 = 0;
let fullyCoveredDistractors = 0;
let missingDistractorQuestions = 0;
let missingDistractorCount = 0;

db.forEach(q => {
  const exp = q.explicacao || '';
  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const m = exp.match(sec3Regex);
  const sec3Body = m ? m[2] : '';

  let correct = (q.resposta_correta || '').toUpperCase();
  const headerMatch = exp.match(/^Resposta correta:\s*([A-E])/i);
  if (headerMatch && headerMatch[1].toUpperCase() !== correct) {
    correct = headerMatch[1].toUpperCase();
  }

  const alts = q.alternativas || {};
  const validLetters = Object.keys(alts).sort();
  const map = getExplanationsFromSec3(sec3Body, validLetters);

  const missingAll = validLetters.filter(l => !map[l]);
  const distractors = validLetters.filter(l => l !== correct);
  const missingDist = distractors.filter(l => !map[l]);

  if (missingAll.length === 0) fullyCovered5++;
  if (missingDist.length === 0) fullyCoveredDistractors++;
  else {
    missingDistractorQuestions++;
    missingDistractorCount += missingDist.length;
  }
});

console.log('Total questions:', totalQuestions);
console.log('Fully covered all 5 in Sec 3:', fullyCovered5);
console.log('Fully covered all distractors in Sec 3:', fullyCoveredDistractors, `(${((fullyCoveredDistractors/totalQuestions)*100).toFixed(1)}%)`);
console.log('Questions with at least one missing distractor:', missingDistractorQuestions);
console.log('Total individual missing distractor letters:', missingDistractorCount);
