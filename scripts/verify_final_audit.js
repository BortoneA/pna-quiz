const fs = require('fs');
const path = require('path');

function auditFile(filePath) {
  console.log(`\n=======================================================`);
  console.log(`Auditoria do arquivo: ${filePath}`);
  console.log(`=======================================================`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  console.log(`Total de questões: ${data.length}`);

  let missingLettersCount = 0;
  let perfect5Count = 0;
  let headerMismatchCount = 0;
  let missingSec3Count = 0;
  let missingSec1or2Count = 0;
  let missingSec4or5Count = 0;

  const failureSamples = [];

  data.forEach((q, idx) => {
    const exp = q.explicacao || '';
    const correct = (q.resposta_correta || '').toUpperCase();
    const alts = q.alternativas || {};
    const validLetters = Object.keys(alts).sort();

    // Check header
    const headerMatch = exp.match(/^Resposta correta:\s*([A-E])/i);
    if (!headerMatch || headerMatch[1].toUpperCase() !== correct) {
      headerMismatchCount++;
      if (failureSamples.length < 3) failureSamples.push({ id: q.id, issue: 'Header mismatch' });
    }

    // Check sections 1, 2, 3, 4, 5
    if (!/(?:^|\n)(?:##\s*|###\s*)?1\.\s*/i.test(exp) || !/(?:^|\n)(?:##\s*|###\s*)?2\.\s*/i.test(exp)) {
      missingSec1or2Count++;
    }
    if (!/(?:^|\n)(?:##\s*|###\s*)?3\.\s*Porque\s+/i.test(exp)) {
      missingSec3Count++;
    }
    if (!/(?:^|\n)(?:##\s*|###\s*)?4\.\s*/i.test(exp) || !/(?:^|\n)(?:##\s*|###\s*)?5\.\s*/i.test(exp)) {
      missingSec4or5Count++;
    }

    // Extract Section 3 body
    const sec3Match = exp.match(/(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*|$))/i);
    const sec3Body = sec3Match ? sec3Match[2] : '';

    // Check each alternative letter
    const missingInSec3 = [];
    for (const l of validLetters) {
      // Look for e.g. "A) [texto]:" or "A) "
      const lRegex = new RegExp('(?:^|\\n)' + l + '\\)\\s*', 'i');
      if (!lRegex.test(sec3Body)) {
        missingInSec3.push(l);
      }
    }

    if (missingInSec3.length === 0) {
      perfect5Count++;
    } else {
      missingLettersCount++;
      if (failureSamples.length < 5) {
        failureSamples.push({ id: q.id, missing: missingInSec3, sec3Start: sec3Body.slice(0, 150) });
      }
    }
  });

  console.log(`- Questões com 100% de alternativas explicadas (A a E): ${perfect5Count} (${((perfect5Count/data.length)*100).toFixed(2)}%)`);
  console.log(`- Questões com letras em falta na Seção 3: ${missingLettersCount}`);
  console.log(`- Discrepâncias de cabeçalho: ${headerMismatchCount}`);
  console.log(`- Questões sem Seção 1 ou 2: ${missingSec1or2Count}`);
  console.log(`- Questões sem Seção 3: ${missingSec3Count}`);
  console.log(`- Questões sem Seção 4 ou 5: ${missingSec4or5Count}`);

  if (failureSamples.length > 0) {
    console.log('Falhas encontradas:', JSON.stringify(failureSamples, null, 2));
  } else {
    console.log('STATUS: APROVADO COM 100% DE SUCESSO!');
  }

  return missingLettersCount === 0 && headerMismatchCount === 0;
}

const okRoot = auditFile('banco_questoes_pna_recategorizado_4a_edicao.json');
const okFrontend = auditFile('pna-quiz/frontend/public/questoes.json');

if (okRoot && okFrontend) {
  console.log('\n>>> AUDITORIA GLOBAL FINAL: 100% CONFORME! TODAS AS ALTERNATIVAS EXPLICADAS! <<<');
} else {
  console.error('\n>>> FALHA NA AUDITORIA! <<<');
  process.exit(1);
}
