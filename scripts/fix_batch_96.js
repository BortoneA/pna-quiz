const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_96.js', 'utf8');

c = c.split('!\\`').join('!`');

fs.writeFileSync('scripts/run_antigravity_batch_96.js', c);
console.log('Fixed batch 96 escaped backticks successfully');
