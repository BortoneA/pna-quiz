const fs = require('fs');
const data = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const slice = data.questoes.slice(3040, 3050);
console.log(JSON.stringify(slice.map((q, idx) => ({
  index: 3040 + idx,
  id: q.id,
  enunciado: q.enunciado.substring(0, 160) + '...',
  alternativas: q.alternativas,
  resposta_correta: q.resposta_correta,
  tema: q.tema,
  subtema: q.subtema
})), null, 2));
