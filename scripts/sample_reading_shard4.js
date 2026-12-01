const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8')).questoes;

const sampleIndices = [3010, 3080, 3150, 3250, 3320, 3450, 3520, 3650, 3750, 3850, 3920, 3985];

console.log('=== LEITURA QUALITATIVA DE AMOSTRAS DO SHARD 4 ===\n');

sampleIndices.forEach(idx => {
  const q = db[idx];
  console.log(`[Índice ${idx} | ID: ${q.id} | Categoria: ${q.categoria || 'N/A'}]`);
  console.log(`Enunciado (${q.enunciado.length} chars):`);
  console.log(q.enunciado);
  console.log('----------------------------------------------------------------------\n');
});
