const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8')).questoes;

console.log('=== VERIFICAÇÃO MINUCIOSA DE POTENCIAIS ERROS REAIS (SHARD 4: 3000-3999) ===\n');

// 1. Verificar palavras duplicadas reais
console.log('1. PALAVRAS DUPLICADAS:');
for (let i = 3000; i <= 3999; i++) {
  const q = db[i];
  if (!q) continue;
  // Regex usando caracteres unicode \p{L}
  const dupRegex = /(?<!\p{L})(de|em|com|para|por|que|se|e|ou|o|a|os|as|um|uma)\s+\1(?!\p{L})/gui;
  let m;
  while ((m = dupRegex.exec(q.enunciado)) !== null) {
    const idx = m.index;
    const snippet = q.enunciado.substring(Math.max(0, idx - 25), Math.min(q.enunciado.length, idx + m[0].length + 25));
    console.log(`[${q.id} - Idx ${i}] Duplicata: "${m[0]}" -> "...${snippet}..."`);
  }
}

// 2. Verificar espaços antes de pontuação
console.log('\n2. ESPAÇO ANTES DE PONTUAÇÃO:');
for (let i = 3000; i <= 3999; i++) {
  const q = db[i];
  if (!q) continue;
  const m = q.enunciado.match(/(\S+)\s+([,;:\?!]|\.(?!\.))/g);
  if (m) {
    // filtrar abreviaturas ou unidades válidas se houver
    console.log(`[${q.id} - Idx ${i}] Espaço indevido: ${JSON.stringify(m)}`);
    console.log(`   Texto: "${q.enunciado.substring(0, 100)}..."`);
  }
}

// 3. Verificar problemas de acentuação / ortografia reais
console.log('\n3. ERROS ORTOGRÁFICOS REAIS:');
const realSpelling = [
  { regex: /(?<!\p{L})apos(?!\p{L})/gui, word: 'após' },
  { regex: /(?<!\p{L})ja(?!\p{L})/gui, word: 'já' },
  { regex: /(?<!\p{L})tambem(?!\p{L})/gui, word: 'também' },
  { regex: /(?<!\p{L})atraves(?!\p{L})/gui, word: 'através' },
  { regex: /(?<!\p{L})diagnostico(?!\p{L})/gui, word: 'diagnóstico' },
  { regex: /(?<!\p{L})diagnosticos(?!\p{L})/gui, word: 'diagnósticos' },
  { regex: /(?<!\p{L})diagnostica(?!\p{L})/gui, word: 'diagnóstica' },
  { regex: /(?<!\p{L})diagnosticas(?!\p{L})/gui, word: 'diagnósticas' },
  { regex: /(?<!\p{L})terapeutica(?!\p{L})/gui, word: 'terapêutica' },
  { regex: /(?<!\p{L})terapeutico(?!\p{L})/gui, word: 'terapêutico' },
  { regex: /(?<!\p{L})sindrome(?!\p{L})/gui, word: 'síndrome' },
  { regex: /(?<!\p{L})sindromes(?!\p{L})/gui, word: 'síndromes' },
  { regex: /(?<!\p{L})hipertensao(?!\p{L})/gui, word: 'hipertensão' },
  { regex: /(?<!\p{L})hipotensao(?!\p{L})/gui, word: 'hipotensão' },
  { regex: /(?<!\p{L})avaliaçao(?!\p{L})/gui, word: 'avaliação' },
  { regex: /(?<!\p{L})infeccao(?!\p{L})/gui, word: 'infecção' },
  { regex: /(?<!\p{L})recem-nascid[oa]s?(?!\p{L})/gui, word: 'recém-nascido' },
  { regex: /(?<!\p{L})pneumotorax(?!\p{L})/gui, word: 'pneumotórax' },
  { regex: /(?<!\p{L})frequencia(?!\p{L})/gui, word: 'frequência' },
  { regex: /(?<!\p{L})periodo(?!\p{L})/gui, word: 'período' },
  { regex: /(?<!\p{L})clinico(?!\p{L})/gui, word: 'clínico' },
  { regex: /(?<!\p{L})clinica(?!\p{L})/gui, word: 'clínica' },
  { regex: /(?<!\p{L})medico(?!\p{L})/gui, word: 'médico' },
  { regex: /(?<!\p{L})medica(?!\p{L})/gui, word: 'médica' },
  { regex: /(?<!\p{L})quimic[oa]s?(?!\p{L})/gui, word: 'química/o' }
];

for (let i = 3000; i <= 3999; i++) {
  const q = db[i];
  if (!q) continue;
  realSpelling.forEach(rule => {
    let m;
    while ((m = rule.regex.exec(q.enunciado)) !== null) {
      // verificar se é verbo (ex: ele diagnostica / ela medica)
      const snippet = q.enunciado.substring(Math.max(0, m.index - 25), Math.min(q.enunciado.length, m.index + m[0].length + 25));
      console.log(`[${q.id} - Idx ${i}] Possível falta de acento: "${m[0]}" (esperado "${rule.word}") -> "...${snippet}..."`);
    }
  });
}

// 4. Parênteses e caracteres quebrados / OCR
console.log('\n4. CORRUPÇÕES DE OCR / TEXTO TRUNCADO:');
for (let i = 3000; i <= 3999; i++) {
  const q = db[i];
  if (!q) continue;
  if (/[\uE000-\uF8FF]|\uFFFD|\?{2,}/.test(q.enunciado)) {
    console.log(`[${q.id} - Idx ${i}] Caractere estranho/OCR`);
  }
}
