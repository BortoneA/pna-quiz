const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;

console.log('=== 1. UNICODE-AWARE DUPLICATE WORDS ===');
const dupeRegex = /(?<!\p{L})(o|a|os|as|um|uma|de|do|da|dos|das|em|no|na|nos|nas|com|por|para|que|se|e|ou|ao|aos|à|às)\s+\1(?!\p{L})/gui;

const realDupes = [];
for (let i = 2000; i <= 2999; i++) {
  const text = qs[i].enunciado;
  let m;
  while ((m = dupeRegex.exec(text)) !== null) {
    const snippet = text.slice(Math.max(0, m.index - 25), Math.min(text.length, m.index + m[0].length + 25));
    realDupes.push({ i, id: qs[i].id, match: m[0], snippet });
  }
}
console.log('Duplicates found:', realDupes.length);
realDupes.forEach(d => {
  console.log(`[#${d.i} ${d.id}] "${d.match}" in "...${d.snippet}..."`);
});

console.log('\n=== 2. COMMON OCR AND CORRUPTION PATTERNS ===');
const ocrPatterns = [
  { name: 'Double words (general)', regex: /\b(\w{3,})\s+\1\b/gi },
  { name: 'Misplaced numbers in words', regex: /\b\p{L}+\d+\p{L}+\b/gu },
  { name: 'Broken words with hyphen/space', regex: /\b\p{L}+-\s+\p{L}+\b/gu },
  { name: 'Question mark inside sentence followed by lowercase', regex: /\?\s+[a-z]/g },
  { name: 'Private Use Unicode characters', regex: /[\uE000-\uF8FF\uFFF0-\uFFFF]/g },
  { name: 'Residual HTML/OCR tags', regex: /<[^>]+>|#\s*Page/gi }
];

ocrPatterns.forEach(pat => {
  console.log(`--- Checking: ${pat.name} ---`);
  let hitCount = 0;
  for (let i = 2000; i <= 2999; i++) {
    const text = qs[i].enunciado;
    const matches = [...text.matchAll(pat.regex)];
    if (matches.length > 0) {
      matches.forEach(m => {
        hitCount++;
        const snippet = text.slice(Math.max(0, m.index - 20), Math.min(text.length, m.index + m[0].length + 20));
        console.log(`[#${i} ${qs[i].id}] Matched: "${m[0]}" -> Context: "...${snippet}..."`);
      });
    }
  }
  console.log(`Total hits for ${pat.name}: ${hitCount}`);
});

console.log('\n=== 3. EXTREME LENGTHS / SUSPICIOUS STEMS ===');
for (let i = 2000; i <= 2999; i++) {
  const text = qs[i].enunciado.trim();
  if (text.length < 50) {
    console.log(`[#${i} ${qs[i].id}] Short stem (${text.length} chars): "${text}"`);
  }
  if (!/[.?!:;]$/.test(text)) {
    console.log(`[#${i} ${qs[i].id}] No ending punctuation: "${text.slice(-50)}"`);
  }
}
