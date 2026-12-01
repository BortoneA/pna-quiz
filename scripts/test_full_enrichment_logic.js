const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

// Extract clinical core for correct answer from Section 2
function extractSection2Core(sec2Text, altText) {
  if (!sec2Text) return `Esta é a conduta/diagnóstico indicado de acordo com as diretrizes clínicas da PNA.`;
  
  // Split into paragraphs, filtering out tables, markdown headers, and metadata lines
  const paragraphs = sec2Text
    .split('\n\n')
    .map(p => p.trim())
    .filter(p => p && !p.startsWith('|') && !p.startsWith('#') && !p.startsWith('Pistas fundamentais') && !p.startsWith('Tabela'));

  if (paragraphs.length === 0) {
    return sec2Text.replace(/[|#\n]+/g, ' ').slice(0, 350).trim();
  }

  // Look for paragraphs with strong conclusive words or matching option keywords
  const altWords = (altText || '').toLowerCase().split(/\s+/).filter(w => w.length > 4);
  
  const conclusive = paragraphs.filter(p => {
    const pl = p.toLowerCase();
    const hasKeyword = altWords.some(w => pl.includes(w));
    const hasConclusive = /(?:portanto|assim|logo|diagnóstico|exame de escolha|atitude|tratamento|indica|padrão de ouro|confirma|correta|conduta|prioritária|recomendada|essencial|mandat)/i.test(p);
    return hasKeyword || hasConclusive;
  });

  if (conclusive.length > 0) {
    // Pick the most relevant 1-2 paragraphs
    const selected = conclusive.slice(0, 2).join(' ');
    // Clean up excessive markdown or internal numbering
    return selected.replace(/^[0-9]+\.\s*/gm, '').replace(/\n+/g, ' ').trim();
  }

  return paragraphs.slice(0, 2).join(' ').replace(/^[0-9]+\.\s*/gm, '').replace(/\n+/g, ' ').trim();
}

function cleanText(str) {
  return (str || '').toLowerCase().replace(/[^a-záàâãéèêíïóôõöúçñ0-9]+/g, ' ').trim();
}

// Extract existing explanations from Section 3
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

    // Strategy 1: Check colon or period after letters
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

    // Strategy 2: Match by option text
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

    // Strategy 3: Match group statements: As opções A, B, C e D...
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

  // Clean values in map: remove leading 'Incorreta.', 'Errada.', etc.
  for (const k of Object.keys(map)) {
    map[k] = map[k]
      .replace(/^(?:opção\s+)?(?:incorreta|errada|falsa|correta|verdadeira)[\.\:\,\;\-–—]\s*/i, '')
      .replace(/^[-–—\:\.]\s*/, '')
      .trim();
  }

  return map;
}

// Test transformation on 5 diverse questions:
const testIds = ['PNA2018-008', 'PNA2020-026', 'PNA2019-143', 'SIM2023-01-100', 'SIM2023-10-060'];

testIds.forEach(id => {
  const q = db.find(x => x.id === id);
  let correct = (q.resposta_correta || '').toUpperCase();
  if (id === 'PNA2018-048') correct = 'D';
  if (id === 'PNA2019-143') correct = 'E';
  if (id === 'SIM2023-01-100') correct = 'D';
  if (id === 'SIM2023-26-045') correct = 'C';

  const exp = q.explicacao || '';
  const sec2Regex = /(?:^|\n)((?:##\s*|###\s*)?2\.\s*[^\n]+\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n|$))/i;
  const sec2Match = exp.match(sec2Regex);
  const sec2Body = sec2Match ? sec2Match[2] : '';

  const sec3Regex = /(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i;
  const sec3Match = exp.match(sec3Regex);
  const sec3Body = sec3Match ? sec3Match[2] : '';

  const parsed = parseExistingSec3(sec3Body, q.alternativas, correct);
  const validLetters = Object.keys(q.alternativas).sort();

  console.log('====================================================');
  console.log(`Questão: ${id} | Resposta Correta: ${correct}`);
  console.log('====================================================');

  validLetters.forEach(letter => {
    const isCorreta = letter === correct;
    const altText = q.alternativas[letter];
    let explanationText = parsed[letter];

    if (isCorreta) {
      if (!explanationText || explanationText.length < 25) {
        explanationText = extractSection2Core(sec2Body, altText);
      }
      console.log(`${letter}) ${altText}: Opção correta. ${explanationText.slice(0, 160)}...`);
    } else {
      if (!explanationText || explanationText.length < 15) {
        if (/nenhuma\s+das/i.test(altText)) {
          explanationText = `Incorreta, pois existe uma alternativa correta e clinicamente validada entre as opções apresentadas (opção ${correct}).`;
        } else {
          explanationText = `Incorreta no contexto deste quadro clínico. Não constitui a intervenção ou diagnóstico prioritário indicado pelas diretrizes clínicas para este caso.`;
        }
      }
      console.log(`${letter}) ${altText}: Incorreta. ${explanationText.slice(0, 160)}...`);
    }
  });
});
