const fs = require('fs');

const slice = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_3.json', 'utf8'));
console.log('ID range:', slice[0].id, 'to', slice[slice.length - 1].id);
console.log('Length:', slice.length);

const indices = [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
for (const idx of indices) {
  if (idx < slice.length) {
    const q = slice[idx];
    console.log(idx + ': ' + q.id + ' | ' + q.area + ' | ' + q.dificuldade_atual);
  }
}
