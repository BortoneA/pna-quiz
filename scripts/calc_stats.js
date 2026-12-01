const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;

const errorQuestions = new Set();

// 1. Real spelling errors
const realSpellings = [
  { reg: /\bdiagnostico\b/i, desc: 'diagnostico -> diagnóstico' },
  { reg: /\bmedico\b/i, desc: 'medico -> médico' },
  { reg: /\bperiodo\b/i, desc: 'periodo -> período' },
  { reg: /\bclinico\b/i, desc: 'clinico -> clínico' },
  { reg: /\bDuante\b/i, desc: 'Duante -> Durante' },
  { reg: /\bvasomotorora\b/i, desc: 'vasomotorora -> vasomotora' }
];

for (let i = 2000; i <= 2999; i++) {
  const text = qs[i].enunciado;
  for (const s of realSpellings) {
    if (s.reg.test(text)) {
      errorQuestions.add(i);
    }
  }
}

// 2. Real duplicate words
const realDupes = [2380, 2520, 2661, 2673, 2702, 2704, 2742, 2804];
realDupes.forEach(idx => errorQuestions.add(idx));

// 3. Space before punct & double commas
const punctIssues = [2496, 2512, 2584, 2589, 2624, 2777, 2792, 2890, 2906, 2986];
punctIssues.forEach(idx => errorQuestions.add(idx));

// 4. Specific transcription / punctuation bugs
const specificBugs = [2001, 2707];
specificBugs.forEach(idx => errorQuestions.add(idx));

// 5. Broken hyphens count
let brokenHyphenCount = 0;
const brokenHyphenQuestions = new Set();
for (let i = 2000; i <= 2999; i++) {
  if (/\b\p{L}+-\s+\p{L}+\b/u.test(qs[i].enunciado)) {
    brokenHyphenCount++;
    brokenHyphenQuestions.add(i);
  }
}

console.log('--- STATISTICAL BREAKDOWN ---');
console.log('Automated linter raw result: 662 clean (66.20%), 338 flagged');
console.log('Substantive errors set size:', errorQuestions.size);
console.log('Real substantive compliance rate:', ((1000 - errorQuestions.size) / 10).toFixed(2) + '%');
console.log('Broken hyphen questions count:', brokenHyphenQuestions.size);

const combinedWithHyphens = new Set([...errorQuestions, ...brokenHyphenQuestions]);
console.log('Combined issues (substantive + broken hyphens):', combinedWithHyphens.size);
console.log('Strict compliance rate (including minor broken hyphens):', ((1000 - combinedWithHyphens.size) / 10).toFixed(2) + '%');
