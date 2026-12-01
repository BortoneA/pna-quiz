const fs = require('fs');

const report = JSON.parse(fs.readFileSync('scripts/ortho_shard_3.json', 'utf8'));
const banco = JSON.parse(fs.readFileSync('banco_questoes_pna_recategorizado_4a_edicao.json', 'utf8'));
const qs = banco.questoes;

console.log('=== SUMMARY ===');
console.log('Shard:', report.shard);
console.log('Range:', report.range);
console.log('Total audited:', report.totalAudited);
console.log('Clean count:', report.cleanCount, `(${report.cleanPercentage})`);
console.log('Flagged questions count:', report.issuesCount);
console.log('Issue type counts:', JSON.stringify(report.issueTypeCounts, null, 2));

console.log('\n=== 1. ABRUPT ENDING (inspecting all) ===');
const abrupt = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'ABRUPT_ENDING'));
abrupt.forEach(q => {
  const item = qs[q.index];
  console.log(`[Index ${q.index} | ID: ${q.id}]`);
  console.log('Issues:', q.issues.filter(i => i.type === 'ABRUPT_ENDING'));
  console.log('Enunciado last 150 chars:', JSON.stringify(item.enunciado.slice(-150)));
  console.log('Full Enunciado:', JSON.stringify(item.enunciado));
  console.log('---');
});

console.log('\n=== 2. SPACE BEFORE PUNCTUATION (inspecting all) ===');
const spacePunct = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'SPACE_BEFORE_PUNCTUATION'));
console.log(`Total count: ${spacePunct.length}`);
spacePunct.forEach(q => {
  const item = qs[q.index];
  console.log(`[Index ${q.index} | ID: ${q.id}]`);
  console.log('Enunciado snippet around spaces:');
  const matches = [...item.enunciado.matchAll(/(\S{1,20}\s+[,;:\.\?!]\s*\S{0,20})/g)];
  matches.forEach(m => console.log('   Match:', JSON.stringify(m[0])));
});

console.log('\n=== 3. DUPLICATE WORD (inspecting all) ===');
const dupes = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'DUPLICATE_WORD'));
console.log(`Total count: ${dupes.length}`);
dupes.forEach(q => {
  const item = qs[q.index];
  console.log(`[Index ${q.index} | ID: ${q.id}]`);
  q.issues.filter(i => i.type === 'DUPLICATE_WORD').forEach(iss => {
    console.log(`   Desc: ${iss.desc} | Snippet: "${iss.snippet}"`);
  });
});

console.log('\n=== 4. SPELLING ERROR BREAKDOWN ===');
const spelling = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'SPELLING_ERROR'));
console.log(`Total questions with SPELLING_ERROR: ${spelling.length}`);

const ruleCounts = {};
spelling.forEach(q => {
  q.issues.filter(i => i.type === 'SPELLING_ERROR').forEach(iss => {
    ruleCounts[iss.desc] = (ruleCounts[iss.desc] || 0) + 1;
  });
});

const sortedRules = Object.entries(ruleCounts).sort((a,b) => b[1] - a[1]);
console.log('Rule frequency:');
sortedRules.forEach(([desc, count]) => {
  console.log(`  - ${count}x: ${desc}`);
});
