const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_97.js', 'utf8');

c = c.split('!\\`').join('!`');

fs.writeFileSync('scripts/run_antigravity_batch_97.js', c);
console.log('Fixed batch 97 escaped closing backticks');
