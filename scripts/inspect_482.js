const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

// Run test_extractor logic and print 5 samples of missing
const samples = [];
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
  // check which letters match loosely
  const missing = [];
  for (const l of validLetters) {
    if (l === correct) continue;
    const hasL = new RegExp('(?:^|[\\s•\\-*\/\\(]|\\b\\*{1,2})' + l + '(?=[\\s\\)\\:\\(\\/,\\-\\–—]|\\*{1,2}|$)', 'i').test(sec3Body);
    if (!hasL) missing.push(l);
  }

  if (missing.length > 0 && samples.length < 5) {
    samples.push({
      id: q.id,
      correct,
      missing,
      alts: q.alternativas,
      sec3Body: sec3Body.slice(0, 400)
    });
  }
});

console.log(JSON.stringify(samples, null, 2));
