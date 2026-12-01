const fs = require('fs');
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;

const sampleIndices = [
  // Part 1: 2000 - 2199
  2010, 2050, 2100, 2150,
  // Part 2: 2200 - 2399
  2220, 2270, 2320, 2370,
  // Part 3: 2400 - 2599
  2420, 2470, 2525, 2575,
  // Part 4: 2600 - 2799
  2620, 2670, 2720, 2770,
  // Part 5: 2800 - 2999
  2820, 2870, 2920, 2970
];

sampleIndices.forEach(idx => {
  const q = qs[idx];
  console.log(`=== Sample [#${idx} | ID: ${q.id} | Área: ${q.area} | Subárea: ${q.subarea}] ===`);
  console.log('ENUNCIADO:\n' + q.enunciado);
  console.log('\nALTERNATIVAS:');
  for (const [key, val] of Object.entries(q.alternativas || {})) {
    console.log(`  ${key}) ${val}`);
  }
  console.log('RESPOSTA CORRETA:', q.resposta_correta);
  console.log('--------------------------------------------------\n');
});
