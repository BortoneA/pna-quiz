const fs = require('fs');

let c = fs.readFileSync('scripts/run_antigravity_batch_94.js', 'utf8');

c = c.replace('const batch94 = {\n  "SIM2023-01-056": `', 'const batch94Array = [\n  {\n    id: "SIM2023-01-056",\n    explicacao: `');

c = c.replace("Dica PNA: Para saber se a infeção delta é co-infeção ou sobreinfeção, olhe para o IgM anti-HBc: se for POSITIVO é Co-infeção; se for NEGATIVO é Sobreinfeção!`\n};", "Dica PNA: Para saber se a infeção delta é co-infeção ou sobreinfeção, olhe para o IgM anti-HBc: se for POSITIVO é Co-infeção; se for NEGATIVO é Sobreinfeção!`\n  }\n];\nconst batch94 = {};\nbatch94Array.forEach(x => batch94[x.id] = x.explicacao);");

fs.writeFileSync('scripts/run_antigravity_batch_94.js', c);
console.log('Fixed batch 94 structure successfully');
