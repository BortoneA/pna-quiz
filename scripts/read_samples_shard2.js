const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');

const sampleIndices = [
  1000, 1015, 1030, 1045, // PNA2024
  1075, 1130,             // SIM2023-01
  1220, 1280,             // SIM2023-02
  1380, 1440,             // SIM2023-03
  1520, 1560,             // SIM2023-04
  1620, 1670,             // SIM2023-05
  1730, 1800,             // SIM2023-06
  1890, 1950, 1995        // SIM2023-08
];

console.log('=== QUALITATIVE SAMPLE READING (SHARD 2) ===\n');

sampleIndices.forEach(idx => {
  const q = db.questoes[idx];
  console.log(`--------------------------------------------------------------------------------`);
  console.log(`[Índice ${idx}] ID: ${q.id} | Especialidade: ${q.grande_area || q.tema}`);
  console.log(`Enunciado:\n${q.enunciado}`);
  console.log(`--------------------------------------------------------------------------------\n`);
});
