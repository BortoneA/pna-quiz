const db = require('../banco_questoes_pna_recategorizado_4a_edicao.json');
const report = require('./ortho_shard_2.json');

const abrupts = report.flaggedQuestions.filter(q => q.issues.some(i => i.type === 'ABRUPT_ENDING'));
console.log('Total abrupt endings flagged:', abrupts.length);

let endsWithColon = 0;
let endsWithPrepOrOther = 0;

abrupts.forEach(q => {
  const text = db.questoes[q.index].enunciado.trim();
  if (text.endsWith(':')) {
    endsWithColon++;
  } else {
    endsWithPrepOrOther++;
    console.log(`Non-colon abrupt ending Q[${q.index}] (${q.id}): "${text.substr(-60).replace(/\n/g, ' ')}"`);
  }
});

console.log('Ends with colon (:):', endsWithColon);
console.log('Ends with other/prep:', endsWithPrepOrOther);
