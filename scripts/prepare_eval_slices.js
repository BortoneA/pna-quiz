const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const raw = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const questions = Array.isArray(raw) ? raw : (raw.questoes || []);

const numSlices = 5;
const sliceSize = Math.ceil(questions.length / numSlices);

for (let i = 0; i < numSlices; i++) {
  const start = i * sliceSize;
  const end = Math.min(start + sliceSize, questions.length);
  const slice = questions.slice(start, end).map(q => ({
    id: q.id,
    numero: q.numero,
    area: q.area,
    subarea: q.subarea,
    nivel_atual: q.nivel_de_dificuldade,
    doenca: q.doenca_ou_conjunto_de_doencas,
    enunciado: q.enunciado,
    alternativas: q.alternativas,
    resposta_correta: q.resposta_correta
  }));

  const outPath = path.join(__dirname, `slice_${i + 1}.json`);
  fs.writeFileSync(outPath, JSON.stringify(slice, null, 2), 'utf8');
  console.log(`Slice ${i + 1}: ${slice.length} questões (indices ${start}..${end - 1}) -> ${outPath}`);
}
