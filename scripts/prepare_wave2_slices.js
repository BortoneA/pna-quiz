const fs = require('fs');
const path = require('path');

// Load all slices
const allQuestions = [];
for (let i = 1; i <= 5; i++) {
  const slice = JSON.parse(fs.readFileSync(path.join(__dirname, `slice_${i}.json`), 'utf8'));
  allQuestions.push(...slice);
}

// Load already-done IDs from batch 3
const batch3 = JSON.parse(fs.readFileSync(path.join(__dirname, 'eval_batch_3.json'), 'utf8'));
const doneIds = new Set(batch3.map(q => q.id));

// Filter remaining
const remaining = allQuestions.filter(q => !doneIds.has(q.id));
console.log(`Total: ${allQuestions.length}, Already done: ${doneIds.size}, Remaining: ${remaining.length}`);

// Split remaining into 5 new wave slices
const numSlices = 5;
const sliceSize = Math.ceil(remaining.length / numSlices);

for (let i = 0; i < numSlices; i++) {
  const start = i * sliceSize;
  const end = Math.min(start + sliceSize, remaining.length);
  const slice = remaining.slice(start, end);

  const outPath = path.join(__dirname, `wave2_slice_${i + 1}.json`);
  fs.writeFileSync(outPath, JSON.stringify(slice, null, 2), 'utf8');
  console.log(`Wave2 Slice ${i + 1}: ${slice.length} questões -> ${outPath}`);
}
