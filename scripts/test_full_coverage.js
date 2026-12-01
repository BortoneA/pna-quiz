const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

function cleanText(str) {
  return (str || '').toLowerCase().replace(/[^a-záàâãéèêíïóôõöúçñ0-9]+/g, ' ').trim();
}

function parseExistingSec3(sec3Body, alternativas, correctLetter) {
  const lines = sec3Body.split('\n');
  const validLetters = Object.keys(alternativas).sort();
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

    const noBullet = trimmed.replace(/^[•\-*]+\s*/, '');
    let matchedLetters = [];
    let restOfText = '';

    // Check for colon
    const colonIdx = noBullet.indexOf(':');
    let headerText = '';
    let bodyText = '';

    if (colonIdx > 0 && colonIdx < 220) {
      headerText = noBullet.slice(0, colonIdx);
      bodyText = noBullet.slice(colonIdx + 1);
    } else {
      const matchParen = noBullet.match(/^(\*{0,2}[A-E](?:[^\)\n]*?[A-E])?\*{0,2}(?:\)|\.))\s*(.*)$/i);
      if (matchParen) {
        headerText = matchParen[1];
        bodyText = matchParen[2];
      }
    }

    if (headerText) {
      for (const l of validLetters) {
        const lRegex = new RegExp('(?:^|[\\s,•\\-*\/\\(]|\\b\\*{1,2})' + l + '(?=[\\s\\)\\:\\(\\/,\\-\\–—\\.]|\\*{1,2}|$)', 'i');
        if (lRegex.test(headerText)) {
          if (l === 'E' && /(?:^|[\s,])[A-D]\s+e\s+[A-D]/i.test(headerText)) continue;
          matchedLetters.push(l);
        }
      }
      if (matchedLetters.length > 0) restOfText = bodyText;
    }

    // Match by option text
    if (matchedLetters.length === 0) {
      for (const l of validLetters) {
        const optText = alternativas[l] || '';
        const cleanOpt = cleanText(optText);
        const cleanLine = cleanText(noBullet);
        const prefix = cleanOpt.slice(0, Math.min(25, cleanOpt.length));
        if (prefix.length >= 8 && cleanLine.startsWith(prefix)) {
          matchedLetters.push(l);
          restOfText = colonIdx > 0 ? noBullet.slice(colonIdx + 1) : noBullet;
          break;
        }
      }
    }

    // Match sentences like: As alíneas **A, C, D e E** contêm afirmações...
    if (matchedLetters.length === 0) {
      const cleanNoBullet = noBullet.replace(/\*/g, '');
      const groupSentence = cleanNoBullet.match(/(?:alíneas|opções|alternativas)\s+([A-E](?:\s*,\s*[A-E])*(?:\s*e\s*[A-E])?)/i);
      if (groupSentence) {
        const lettersStr = groupSentence[1].toUpperCase();
        for (const l of validLetters) {
          if (lettersStr.includes(l)) matchedLetters.push(l);
        }
        if (matchedLetters.length > 0) {
          restOfText = noBullet;
        }
      }
    }

    if (matchedLetters.length > 0) {
      flush();
      currentLetters = matchedLetters;
      currentText = restOfText ? restOfText.replace(/^[\s\:\-–—\)\.]+(?:incorreta|correta|errada|falsa)?\.?\s*/i, '').trim() : '';
      continue;
    }

    if (currentLetters.length > 0) {
      currentText += ' ' + trimmed;
    }
  }
  flush();
  return map;
}

let fullyCoveredDistractors = 0;
let missingCases = [];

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
  const distractors = validLetters.filter(l => l !== correct);
  const parsed = parseExistingSec3(sec3Body, alts, correct);

  const missingDist = distractors.filter(l => !parsed[l]);
  if (missingDist.length === 0) {
    fullyCoveredDistractors++;
  } else {
    missingCases.push({
      id: q.id,
      correct,
      missingDist,
      parsedLetters: Object.keys(parsed)
    });
  }
});

console.log('Total questions:', db.length);
console.log('Fully covered all distractors:', fullyCoveredDistractors, `(${((fullyCoveredDistractors/db.length)*100).toFixed(2)}%)`);
console.log('Missing distractor cases count:', missingCases.length);
if (missingCases.length > 0) {
  console.log('Missing cases IDs:', missingCases.map(x => x.id).join(', '));
}
