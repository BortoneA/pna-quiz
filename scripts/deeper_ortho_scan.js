const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');

const shard2 = db.questoes.slice(1000, 2000);
console.log('Shard 2 total questions:', shard2.length);

// Count exams in Shard 2
const examCounts = {};
shard2.forEach((q, idx) => {
  const prefix = q.id.split('-').slice(0, 2).join('-');
  examCounts[prefix] = (examCounts[prefix] || 0) + 1;
});
console.log('Exam distribution in Shard 2:', examCounts);

// Look for potential real spelling/OCR glitches:
// 1. Double spaces
// 2. Unclosed quotes/parentheses
// 3. Known OCR misreadings (e.g. rn -> m, cl -> d, etc., or weird accents)
// 4. Missing spaces after punctuation
// 5. Common Portuguese spelling errors without accents
const potentialIssues = [];

const accentCheck = [
  { word: 'apos', correct: 'após' },
  { word: 'ate', correct: 'até' },
  { word: 'esta', isAmbiguous: true }, // can be está or esta
  { word: 'tambem', correct: 'também' },
  { word: 'atraves', correct: 'através' },
  { word: 'sindrome', correct: 'síndrome' },
  { word: 'sindromes', correct: 'síndromes' },
  { word: 'diagnostico', correct: 'diagnóstico' },
  { word: 'terapeutica', correct: 'terapêutica' },
  { word: 'terapeutico', correct: 'terapêutico' },
  { word: 'clinico', correct: 'clínico' },
  { word: 'clinica', isAmbiguous: true }, // can be clínica or verb clinica (rare)
  { word: 'periodo', correct: 'período' },
  { word: 'frequencia', correct: 'frequência' },
  { word: 'hipertensao', correct: 'hipertensão' },
  { word: 'hipotensao', correct: 'hipotensão' },
  { word: 'infeccao', correct: 'infecção / infeção' },
  { word: 'infeccoes', correct: 'infecções / infeções' },
  { word: 'pos-operatorio', correct: 'pós-operatório' },
  { word: 'pre-natal', correct: 'pré-natal' },
  { word: 'recem-nascido', correct: 'recém-nascido' }
];

shard2.forEach((q, relIdx) => {
  const absIdx = 1000 + relIdx;
  const text = q.enunciado || '';

  // Check missing spaces after period/comma followed by letter (e.g. "dor.O doente", "febre,mas")
  const missingSpaceMatch = text.match(/[a-zà-ú][\.,;:][A-ZÁ-Úa-zà-ú]/g);
  if (missingSpaceMatch) {
    // filter out decimal numbers like 1.5 or mg/dL or abbreviations like vs.
    const realMissing = missingSpaceMatch.filter(m => !/^\d\.\d$/.test(m) && !/^[a-z]\.[a-z]$/i.test(m));
    if (realMissing.length > 0) {
      potentialIssues.push({ idx: absIdx, id: q.id, type: 'MISSING_SPACE_PUNCT', items: realMissing });
    }
  }

  // Check specific unaccented words
  for (const ac of accentCheck) {
    if (ac.isAmbiguous) continue;
    const re = new RegExp(`(?<![a-zA-Z0-9áéíóúâêîôûãõçÁÉÍÓÚÂÊÎÔÛÃÕÇ])${ac.word}(?![a-zA-Z0-9áéíóúâêîôûãõçÁÉÍÓÚÂÊÎÔÛÃÕÇ])`, 'i');
    const m = text.match(re);
    if (m) {
      potentialIssues.push({ idx: absIdx, id: q.id, type: 'UNACCENTED_WORD', word: m[0], correct: ac.correct });
    }
  }
});

console.log('Total potential issues detected by deeper scan:', potentialIssues.length);
console.log('Breakdown by type:');
const byType = {};
potentialIssues.forEach(i => byType[i.type] = (byType[i.type] || 0) + 1);
console.log(byType);

console.log('\nList of unaccented words detected:');
potentialIssues.filter(i => i.type === 'UNACCENTED_WORD').forEach(i => {
  console.log(`Q[${i.idx}] (${i.id}): found "${i.word}" -> should be "${i.correct}"`);
});

console.log('\nSample of missing space after punctuation:');
potentialIssues.filter(i => i.type === 'MISSING_SPACE_PUNCT').slice(0, 10).forEach(i => {
  console.log(`Q[${i.idx}] (${i.id}): ${JSON.stringify(i.items)}`);
});
