const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8')).questoes;
const report = JSON.parse(fs.readFileSync(path.join(__dirname, 'ortho_shard_4.json'), 'utf8'));

console.log('=== ANÁLISE DETALHADA DO SHARD 4 (3000..3999) ===\n');

// Agrupar por tipo
const byType = {};
report.flaggedQuestions.forEach(q => {
  const fullText = db[q.index].enunciado;
  q.issues.forEach(iss => {
    if (!byType[iss.type]) byType[iss.type] = [];
    byType[iss.type].push({
      id: q.id,
      index: q.index,
      desc: iss.desc,
      correct: iss.correct,
      snippet: iss.snippet,
      fullText
    });
  });
});

// 1. SPELLING_ERROR
console.log('--- 1. SPELLING_ERROR ---');
const spellingByDesc = {};
byType['SPELLING_ERROR'].forEach(item => {
  spellingByDesc[item.desc] = (spellingByDesc[item.desc] || 0) + 1;
});
console.log('Contagem por descrição:', JSON.stringify(spellingByDesc, null, 2));

// Inspecionar os casos que não são falsos positivos óbvios (medicação, hemoglobina, eletrocardiograma, etc.)
console.log('\nCasos específicos de SPELLING_ERROR:');
const interestingSpelling = byType['SPELLING_ERROR'].filter(item => {
  return !item.desc.includes('médica') &&
         !item.desc.includes('hemoglobina') &&
         !item.desc.includes('eletrocardiograma') &&
         !item.desc.includes('intramuscular') &&
         !item.desc.includes('cardiopatia');
});

interestingSpelling.forEach(item => {
  // Encontrar o contexto no texto
  console.log(`[${item.id} - Idx ${item.index}] ${item.desc}`);
  // Mostrar frase onde ocorre
  const words = item.fullText.split(/(?<=[.?!])\s+/);
  words.forEach(w => {
    if (/diagnostica|diagnostico|clinica|medico|periodo/i.test(w)) {
      console.log(`   Trecho: "${w.trim()}"`);
    }
  });
});

// 2. UNBALANCED_PARENS
console.log('\n--- 2. UNBALANCED_PARENS ---');
(byType['UNBALANCED_PARENS'] || []).forEach(item => {
  console.log(`[${item.id} - Idx ${item.index}] ${item.desc}`);
  console.log(`   Texto: "${item.fullText}"\n`);
});

// 3. SPACE_BEFORE_PUNCTUATION
console.log('\n--- 3. SPACE_BEFORE_PUNCTUATION ---');
(byType['SPACE_BEFORE_PUNCTUATION'] || []).forEach(item => {
  console.log(`[${item.id} - Idx ${item.index}] ${item.desc}`);
  // encontrar onde está o espaço antes de pontuação
  const match = item.fullText.match(/\w+\s+[,;:\.\?!]/g);
  console.log(`   Ocorrência: ${JSON.stringify(match)}`);
  console.log(`   Texto: "${item.fullText.substring(0, 120)}..."\n`);
});

// 4. DUPLICATE_WORD
console.log('\n--- 4. DUPLICATE_WORD ---');
(byType['DUPLICATE_WORD'] || []).forEach(item => {
  console.log(`[${item.id} - Idx ${item.index}] ${item.desc}`);
  console.log(`   Snippet: "${item.snippet}"`);
  console.log(`   Texto comp: "${item.fullText.substring(0, 150)}..."\n`);
});

// 5. ABRUPT_ENDING
console.log('\n--- 5. ABRUPT_ENDING ---');
(byType['ABRUPT_ENDING'] || []).forEach(item => {
  console.log(`[${item.id} - Idx ${item.index}] Fim: "...${item.fullText.slice(-40)}"`);
});
