const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

const headers = {};
db.forEach(q => {
  const lines = (q.explicacao || '').split('\n');
  for (const line of lines) {
    const m = line.match(/^(?:##\s*|###\s*)?3\.\s*(.+)$/i);
    if (m) {
      const h = m[1].trim();
      // If it looks like a section header (e.g. mentions 'erradas', 'outras', 'alternativas', 'análise', 'por que', 'porque')
      if (/errad|outras|alternativa|por\s*que|porque|análise|analise/i.test(h)) {
        headers[h] = (headers[h] || 0) + 1;
      }
    }
  }
});

console.log('Real Section 3 headers found:', headers);
