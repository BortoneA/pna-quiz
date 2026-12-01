// Print a block of questions in compact format for clinical review
const data = require('./wave2_slice_1.json');
const start = parseInt(process.argv[2] || 0);
const count = parseInt(process.argv[3] || 100);
const end = Math.min(start + count, data.length);

for (let i = start; i < end; i++) {
  const q = data[i];
  const altKeys = Object.keys(q.alternativas);
  const altSummary = altKeys.map(k => `${k}:${q.alternativas[k].substring(0, 60)}`).join(' | ');
  const enun = q.enunciado.substring(0, 220).replace(/\n/g, ' ');
  console.log(`\n--- Q${i} [${q.id}] area="${q.area}" sub="${q.subarea}" nivel="${q.nivel_atual}" resp=${q.resposta_correta}`);
  console.log(`ENT: ${enun}`);
  console.log(`ALT: ${altSummary}`);
}
console.log(`\n=== Showed ${start} to ${end-1} of ${data.length} ===`);
