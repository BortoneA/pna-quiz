const fs = require('fs');
const db = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));

['PNA2020-135', 'PNA2020-138', 'PNA2021-009', 'PNA2021-031'].forEach(id => {
  const q = db.find(x => x.id === id);
  console.log('=================== ' + id + ' ===================');
  console.log('alternativas:', q.alternativas);
  console.log('resposta_correta:', q.resposta_correta);
  const m = (q.explicacao || '').match(/(?:^|\n)(?:##\s*|###\s*)?3\.\s*([^\n]*(?:porque|por que|alternativa|análise|analise|justificativa|opç)[^\n]*)\n([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*|$))/i);
  console.log('sec3 header:', m ? m[1] : 'NOT FOUND');
  console.log('sec3 body:\n' + (m ? m[2].slice(0, 500) : ''));
});
