const d = require('./wave2_slice_2.json');
const start = parseInt(process.argv[2]) || 0;
const count = parseInt(process.argv[3]) || 100;
const end = Math.min(start + count, d.length);
console.log(`--- Block ${start}-${end-1} of ${d.length} ---`);
for (let i = start; i < end; i++) {
  const q = d[i];
  const en = q.enunciado.replace(/\n/g,' ').substring(0,220);
  const alts = Object.entries(q.alternativas).map(([k,v]) => `${k}:${v.substring(0,60)}`).join(' | ');
  console.log(`\n[${i}] ${q.id} | ${q.area} > ${q.subarea} | Resp: ${q.resposta_correta}`);
  console.log(`  EN: ${en}`);
  console.log(`  ALT: ${alts}`);
}
