const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');
const report = require('./ortho_shard_2.json');

console.log('=== INSPECTION OF ALL FLAGGED QUESTIONS IN SHARD 2 ===');

const categories = {};
report.flaggedQuestions.forEach(q => {
  q.issues.forEach(iss => {
    if (!categories[iss.type]) categories[iss.type] = [];
    categories[iss.type].push({ qIndex: q.index, id: q.id, issue: iss });
  });
});

for (const type in categories) {
  console.log(`\n======================================================`);
  console.log(`--- TYPE: ${type} (Count: ${categories[type].length}) ---`);
  console.log(`======================================================`);
  
  if (type === 'SPELLING_ERROR') {
    const subDesc = {};
    categories[type].forEach(item => {
      subDesc[item.issue.desc] = (subDesc[item.issue.desc] || 0) + 1;
    });
    console.log(JSON.stringify(subDesc, null, 2));

    // Inspect non-medica, non-hemoglobina, non-eletrocardiograma, non-cardiopatia
    console.log('\n--- Specific inspection of suspicious spelling errors: ---');
    categories[type].forEach(item => {
      const desc = item.issue.desc;
      if (!desc.includes('medica') && !desc.includes('hemoglobina') && !desc.includes('eletrocardiograma') && !desc.includes('cardiopatia')) {
        const text = db.questoes[item.qIndex].enunciado;
        console.log(`Q[${item.qIndex}] (${item.id}) - ${desc}`);
        const found = item.issue.desc.match(/encontrado:\s*"([^"]+)"/);
        if (found) {
          const word = found[1];
          const idx = text.toLowerCase().indexOf(word.toLowerCase());
          const snippet = idx >= 0 ? text.substr(Math.max(0, idx - 30), 80).replace(/\n/g, ' ') : text.substr(0, 80);
          console.log(`   Snippet: "...${snippet}..."`);
        }
      }
    });
  } else if (type === 'DUPLICATE_WORD') {
    categories[type].forEach((item, idx) => {
      console.log(`${idx + 1}. Q[${item.qIndex}] (${item.id}) - ${item.issue.desc}`);
      console.log(`   Snippet: "...${item.issue.snippet.replace(/\n/g, ' ')}..."`);
    });
  } else if (type === 'SPACE_BEFORE_PUNCTUATION') {
    categories[type].forEach(item => {
      const text = db.questoes[item.qIndex].enunciado;
      const match = text.match(/.{0,25}\s+[,;:\.\?!].{0,25}/);
      console.log(`Q[${item.qIndex}] (${item.id}): ${match ? match[0].replace(/\n/g, ' ') : ''}`);
    });
  } else if (type === 'ABRUPT_ENDING') {
    console.log(`All ${categories[type].length} abrupt endings:`);
    categories[type].forEach(item => {
      const text = db.questoes[item.qIndex].enunciado.trim();
      const lastLine = text.split('\n').pop().trim();
      console.log(`Q[${item.qIndex}] (${item.id}) ending: "${lastLine.substr(-50)}"`);
    });
  }
}
