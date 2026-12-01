const fs = require('fs');
const path = require('path');
const { auditarQuestao } = require('./audit_worker_core');

function run() {
  const args = process.argv.slice(2);
  let shard = null;
  let start = null;
  let end = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--shard') shard = parseInt(args[i + 1]);
    if (args[i] === '--start') start = parseInt(args[i + 1]);
    if (args[i] === '--end') end = parseInt(args[i + 1]);
  }

  if (shard === null || start === null || end === null) {
    console.error('Uso: node scripts/run_audit_shard.js --shard <num> --start <idx> --end <idx>');
    process.exit(1);
  }

  console.log(`[SHARD ${shard}] Iniciando auditoria das questões ${start} a ${end}...`);
  const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
  const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const qs = data.questoes;

  const results = [];
  let totalChecked = 0;
  let totalCompatible = 0;
  let totalAdjusted = 0;
  let totalNewSubareas = 0;

  for (let i = start; i <= end; i++) {
    const q = qs[i];
    if (!q) continue;

    const audit = auditarQuestao(q);
    audit.idx = i;
    results.push(audit);

    totalChecked++;
    if (audit.isCompatible) {
      totalCompatible++;
    } else {
      totalAdjusted++;
    }
    if (audit.isNewSubarea) {
      totalNewSubareas++;
    }
  }

  const outPath = path.join(__dirname, `audit_shard_${shard}.json`);
  fs.writeFileSync(outPath, JSON.stringify({
    shard,
    start,
    end,
    totalChecked,
    totalCompatible,
    totalAdjusted,
    totalNewSubareas,
    results
  }, null, 2), 'utf8');

  console.log(`[SHARD ${shard}] Concluído com sucesso!`);
  console.log(`  - Total auditado: ${totalChecked}`);
  console.log(`  - Compatíveis (mantidos): ${totalCompatible} (${((totalCompatible / totalChecked) * 100).toFixed(1)}%)`);
  console.log(`  - Incompatíveis (ajustados): ${totalAdjusted} (${((totalAdjusted / totalChecked) * 100).toFixed(1)}%)`);
  console.log(`  - Novas subáreas criadas/atribuídas: ${totalNewSubareas}`);
  console.log(`  - Arquivo salvo em: scripts/audit_shard_${shard}.json`);
}

run();
