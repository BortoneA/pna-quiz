const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_95.js', 'utf8');

c = c.split('!\\`').join('!`');

fs.writeFileSync('scripts/run_antigravity_batch_95.js', c);
console.log('Fixed escaped closing backticks');
