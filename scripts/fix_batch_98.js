const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_98.js', 'utf8');

c = c.split('!\\`').join('!`').replace(/\\uparrow/g, '↑');

fs.writeFileSync('scripts/run_antigravity_batch_98.js', c);
console.log('Sanitized batch 98 successfully');
