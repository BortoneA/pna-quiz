const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_91.js', 'utf8');

// Find where question 35 ends:
const marker = "tratadas com CIRURGIA DE INTENÇÃO CURATIVA seguida de Quimioterapia!`";
// Let's check if marker exists or search for SIM2023-01-035 ending
const targetText = "tratadas com CIRURGIA DE INTENÇÃO CURATIVA seguida de Quimioterapia!`\n";

// Let's reconstruct the file cleanly from lines:
const lines = c.split('\n');
const fixedLines = [];
let inArray = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('const batch91 =') || line.includes('const batch91Array =')) {
    fixedLines.push('const batch91Array = [');
    inArray = true;
    continue;
  }
  if (line.includes('"SIM2023-01-026": `') || (line.includes('SIM2023-01-026') && line.includes('id:'))) {
    fixedLines.push('  {');
    fixedLines.push('    id: "SIM2023-01-026",');
    fixedLines.push('    explicacao: `Resposta correta: D — Cesariana.');
    // skip the original line
    continue;
  }
  if (line.includes('tratadas com CIRURGIA DE INTENÇÃO CURATIVA') || line.includes('tratadas com CIRURGIA')) {
    fixedLines.push(line);
    fixedLines.push('  }');
    fixedLines.push('];');
    fixedLines.push('');
    fixedLines.push('const batch91 = {};');
    fixedLines.push('batch91Array.forEach(x => batch91[x.id] = x.explicacao);');
    fixedLines.push('');
    fixedLines.push('async function run() {');
    fixedLines.push('  await applyBatch(batch91, "Batch 91 (SIM2023-01-026 to SIM2023-01-035)");');
    fixedLines.push('}');
    fixedLines.push('');
    fixedLines.push('run().catch(err => {');
    fixedLines.push('  console.error("Batch 91 failed:", err);');
    fixedLines.push('  process.exit(1);');
    fixedLines.push('});');
    break; // We're done!
  }
  fixedLines.push(line);
}

fs.writeFileSync('scripts/run_antigravity_batch_91.js', fixedLines.join('\n'));
console.log('Cleanly reconstructed run_antigravity_batch_91.js');
