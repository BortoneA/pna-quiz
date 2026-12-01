const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

// Helper: extract clinical core from Section 2
function extractSection2Core(sec2Text) {
  if (!sec2Text) return '';
  // Split into paragraphs
  const paragraphs = sec2Text
    .split('\n\n')
    .map(p => p.trim())
    .filter(p => p && !p.startsWith('|') && !p.startsWith('#') && !p.startsWith('Pistas fundamentais'));

  if (paragraphs.length === 0) return sec2Text.slice(0, 300).trim();

  // Find paragraphs that explain the choice (often mention 'Portanto', 'Assim', 'Logo', 'O exame', 'A conduta', 'diagnóstico', 'escolha', 'recomend')
  const conclusive = paragraphs.filter(p => 
    /(?:portanto|assim|logo|diagnóstico de|exame de escolha|atitude|tratamento|indica|padrão de ouro|confirma|correta|conduta)/i.test(p)
  );

  if (conclusive.length > 0) {
    // Return first 1-2 conclusive paragraphs
    return conclusive.slice(0, 2).join(' ');
  }

  // Fallback: return the first 1-2 paragraphs
  return paragraphs.slice(0, 2).join(' ');
}

// Helper: clean text
function cleanText(str) {
  return (str || '').toLowerCase().replace(/[^a-záàâãéèêíïóôõöúçñ0-9]+/g, ' ').trim();
}

// Helper: parse existing explanations in Section 3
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

    // Check for colon or period after letters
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

    // Match sentences like: As alíneas A, C, D e E contêm afirmações...
    if (matchedLetters.length === 0) {
      const groupSentence = noBullet.match(/(?:alíneas|opções|alternativas)\s+([A-E](?:\s*,\s*[A-E])*(?:\s*e\s*[A-E])?)/i);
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

// Test on sample questions:
const sampleIds = ['PNA2018-008', 'PNA2020-026', 'PNA2019-143', 'SIM2023-01-100', 'SIM2023-02-106'];
sampleIds.forEach(id => {
  const q = db.find(x => x.id === id);
  let correct = (q.resposta_correta || '').toUpperCase();
  const headerMatch = (q.explicacao || '').match(/^Resposta correta:\s*([A-E])/i);
  if (headerMatch && headerMatch[1].toUpperCase() !== correct) {
    correct = headerMatch[1].toUpperCase();
  }

  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const m = (q.explicacao || '').match(sec3Regex);
  const sec3Body = m ? m[2] : '';

  const parsed = parseExistingSec3(sec3Body, q.alternativas, correct);
  console.log('=== ' + id + ' (Correct: ' + correct + ') ===');
  Object.keys(q.alternativas).sort().forEach(letter => {
    const isCorreta = letter === correct;
    const exp = parsed[letter];
    console.log(`  ${letter}) [${isCorreta ? 'CORRETA' : 'INCORRETA'}]: ${exp ? exp.slice(0, 100) + '...' : 'MISSING'}`);
  });
});
