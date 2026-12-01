const fs = require('fs');
const path = require('path');

function merge() {
  const scriptsDir = __dirname;
  const dbPath = path.join(scriptsDir, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
  const backupPath = path.join(scriptsDir, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json.bak_pre_audit');

  console.log('=== CONSOLIDAÇÃO DA AUDITORIA CLÍNICA (5 SHARDS) ===\n');

  const shards = [1, 2, 3, 4, 5];
  const allResults = [];
  let totalChecked = 0;
  let totalCompatible = 0;
  let totalAdjusted = 0;
  let totalNewSubareas = 0;

  for (const s of shards) {
    const shardFile = path.join(scriptsDir, `audit_shard_${s}.json`);
    if (!fs.existsSync(shardFile)) {
      console.error(`ERRO: Arquivo do shard ${s} não encontrado: ${shardFile}`);
      process.exit(1);
    }
    const shardData = JSON.parse(fs.readFileSync(shardFile, 'utf8'));
    console.log(`Shard ${s}: índices ${shardData.start}..${shardData.end} | Total: ${shardData.totalChecked} | Compatíveis: ${shardData.totalCompatible} | Ajustados: ${shardData.totalAdjusted} | Novas Subáreas: ${shardData.totalNewSubareas}`);
    
    totalChecked += shardData.totalChecked;
    totalCompatible += shardData.totalCompatible;
    totalAdjusted += shardData.totalAdjusted;
    totalNewSubareas += shardData.totalNewSubareas;

    for (const r of shardData.results) {
      allResults.push(r);
    }
  }

  console.log(`\nTotal consolidado: ${allResults.length} questões.`);
  if (allResults.length !== 5073) {
    console.error(`ERRO: Esperado 5073 questões, mas obtido ${allResults.length}!`);
    process.exit(1);
  }

  // Ordenar por índice para garantir ordem perfeita
  allResults.sort((a, b) => a.idx - b.idx);

  // Verificar se há índices duplicados ou faltantes
  for (let i = 0; i < allResults.length; i++) {
    if (allResults[i].idx !== i) {
      console.error(`ERRO: Discrepância de índice na posição ${i}: esperado ${i}, obtido ${allResults[i].idx}`);
      process.exit(1);
    }
  }

  // Carregar banco original
  const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const qs = dbData.questoes;

  // Estatísticas antes
  const areaCountsBefore = {};
  for (const q of qs) {
    areaCountsBefore[q.area] = (areaCountsBefore[q.area] || 0) + 1;
  }

  // Criar backup
  if (!fs.existsSync(backupPath)) {
    console.log(`Criando backup em: ${backupPath}`);
    fs.copyFileSync(dbPath, backupPath);
  }

  // Aplicar auditoria
  const areaCountsAfter = {};
  const subareaCountsAfter = {};
  const newSubareaList = {};

  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const audit = allResults[i];

    // Atualizar área e subárea
    q.area = audit.auditedArea;
    q.subarea = audit.auditedSubarea;

    areaCountsAfter[q.area] = (areaCountsAfter[q.area] || 0) + 1;
    subareaCountsAfter[q.subarea] = (subareaCountsAfter[q.subarea] || 0) + 1;

    if (audit.isNewSubarea) {
      newSubareaList[audit.auditedSubarea] = (newSubareaList[audit.auditedSubarea] || 0) + 1;
    }
  }

  // Gravar banco atualizado
  fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf8');
  console.log(`\nBanco de questões atualizado com sucesso: ${dbPath}`);

  // Gravar relatório completo
  const reportPath = path.join(scriptsDir, 'relatorio_auditoria_completa.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    totalQuestoes: qs.length,
    totalCompativeis: totalCompatible,
    totalAjustadas: totalAdjusted,
    porcentagemCompativeis: ((totalCompatible / qs.length) * 100).toFixed(2) + '%',
    porcentagemAjustadas: ((totalAdjusted / qs.length) * 100).toFixed(2) + '%',
    totalNovasSubareasAtribuidas: totalNewSubareas,
    novasSubareasDistribuicao: newSubareaList,
    distribuicaoPorAreaAntes: areaCountsBefore,
    distribuicaoPorAreaDepois: areaCountsAfter
  }, null, 2), 'utf8');

  console.log(`Relatório salvo em: ${reportPath}`);
  console.log('\n=== RESUMO GLOBAL DA AUDITORIA ===');
  console.log(`Total de questões: ${qs.length}`);
  console.log(`Compatíveis mantidas: ${totalCompatible} (${((totalCompatible / qs.length) * 100).toFixed(1)}%)`);
  console.log(`Ajustadas/Recategorizadas: ${totalAdjusted} (${((totalAdjusted / qs.length) * 100).toFixed(1)}%)`);
  console.log(`\nDistribuição por Grande Área (Depois da Auditoria):`);
  for (const [area, count] of Object.entries(areaCountsAfter).sort((a,b) => b[1] - a[1])) {
    const before = areaCountsBefore[area] || 0;
    console.log(`  - ${area}: ${count} questões (anterior: ${before})`);
  }
}

merge();
