const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

function parseAlternatives(sec3Body) {
  const lines = sec3Body.split('\n');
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

    // Check if line contains letters at start or multi-letter headers
    // e.g. - D) Mutação... / E) COL4A5: Explicacao...
    // e.g. A e B) Explicacao...
    // e.g. B, C, D e E: Explicacao...
    // e.g. • A) Explicacao...
    // First, let's look for a colon ':' or end of header that separates the alternative title(s) from explanation
    const colonIdx = trimmed.indexOf(':');
    let headerPart = trimmed;
    let bodyPart = '';

    if (colonIdx > 0 && colonIdx < 150) {
      headerPart = trimmed.slice(0, colonIdx);
      bodyPart = trimmed.slice(colonIdx + 1);
    } else {
      const matchParen = trimmed.match(/^([•\-*]\s*(?:\*\*)?[A-E](?:\s*[\/,e\-]\s*(?:\*\*)?[A-E])*\s*\))\s*(.*)$/i);
      if (matchParen) {
        headerPart = matchParen[1];
        bodyPart = matchParen[2];
      }
    }

    // Now extract all letters declared in headerPart:
    // Any letter followed by ')', or ':', or alone, or with 'e / ou'
    // Let's find all occurrences of [A-E] in headerPart that act as labels
    const lettersFound = [];
    const letterMatches = headerPart.matchAll(/(?:^|[\s•\-*\/,e(])(?:\*\*)?([A-E])(?:\)|\:|\s+[-–—]|\s*\([^\)]+\)|\*\*|\b)/gi);
    for (const lm of letterMatches) {
      const letter = lm[1].toUpperCase();
      // Verify that this is not an isolated Portuguese conjunction 'e'
      // If letter === 'E', is it surrounded by spaces and preceded by another letter?
      // In regex above, if raw was ' e ', lm[1] could be 'E'
      const matchStr = lm[0];
      if (letter === 'E' && /^\s+e\s+/i.test(matchStr)) {
        continue;
      }
      if (!lettersFound.includes(letter)) {
        lettersFound.push(letter);
      }
    }

    // Only treat as a new alternative block if headerPart actually starts with an alternative or bullet+alternative
    const startsWithAlt = /^[•\-*]?\s*(?:\*\*)?[A-E]\b/i.test(trimmed);

    if (startsWithAlt && lettersFound.length > 0) {
      flush();
      currentLetters = lettersFound;
      currentText = bodyPart ? bodyPart.trim() : '';
      continue;
    }

    if (currentLetters.length > 0) {
      currentText += ' ' + trimmed;
    }
  }
  flush();
  return map;
}

let allDistractorsPresent = 0;
let missingDistractorCases = [];

db.forEach(q => {
  const exp = q.explicacao || '';
  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const m = exp.match(sec3Regex);
  const sec3Body = m ? m[2] : '';

  const map = parseAlternatives(sec3Body);
  let correct = (q.resposta_correta || '').toUpperCase();
  // Check if header says correct is different (the 4 known mismatches)
  const headerMatch = exp.match(/^Resposta correta:\s*([A-E])/i);
  if (headerMatch && headerMatch[1].toUpperCase() !== correct) {
    correct = headerMatch[1].toUpperCase();
  }

  const alts = q.alternativas || {};
  const allLetters = Object.keys(alts);
  const distractors = allLetters.filter(l => l !== correct);
  const missingDist = distractors.filter(l => !map[l]);

  if (missingDist.length === 0) {
    allDistractorsPresent++;
  } else {
    missingDistractorCases.push({
      id: q.id,
      correct,
      missingDist,
      parsedLetters: Object.keys(map),
      sec3Snippet: sec3Body.slice(0, 200)
    });
  }
});

console.log('Total questions:', db.length);
console.log('All distractors covered in Sec 3:', allDistractorsPresent);
console.log('Missing distractors cases:', missingDistractorCases.length);
if (missingDistractorCases.length > 0) {
  console.log('Sample missing (first 5):', JSON.stringify(missingDistractorCases.slice(0, 5), null, 2));
}
