const fs = require('fs');
const path = require('path');

function verifyShard(shardNum, startIdx, endIdx) {
  const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
  const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const qs = data.questoes;

  const total = endIdx - startIdx + 1;
  const verified = [];
  const flagged = [];
  const samplesBySubarea = {};

  for (let i = startIdx; i <= endIdx; i++) {
    const q = qs[i];
    if (!q) continue;

    // Extrair seção 1 da explicação
    const exp = q.explicacao || '';
    const mGrandeArea = exp.match(/\*{0,2}Grande área:\*{0,2}\s*([^\n\r]+)/i);
    const mEspecialidade = exp.match(/\*{0,2}Especialidade:\*{0,2}\s*([^\n\r]+)/i);
    const mSubtema = exp.match(/\*{0,2}Subtema(?:\/Tema Específico)?:\*{0,2}\s*([^\n\r]+)/i);
    const mDoenca = exp.match(/\*{0,2}Doença\/Condição Clínica:\*{0,2}\s*([^\n\r]+)/i);

    const expGA = mGrandeArea ? mGrandeArea[1].trim() : '';
    const expEsp = mEspecialidade ? mEspecialidade[1].trim() : '';
    const expSub = mSubtema ? mSubtema[1].trim() : '';
    const expDoenca = mDoenca ? mDoenca[1].trim() : '';

    // Avaliar coerência clínica
    // Uma questão é altamente coerente se:
    // 1. A área coincide ou é correlata com Grande área / Especialidade
    // 2. A subárea cobre o Subtema, Doença ou termos do enunciado
    const enunciadoLower = q.enunciado.toLowerCase();
    const subareaLower = q.subarea.toLowerCase();
    const areaLower = q.area.toLowerCase();

    // Palavras-chave do subtema/doença
    const keywords = (expSub + ' ' + expDoenca + ' ' + expEsp).toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .split(' ')
      .filter(w => w.length > 3);

    let matchCount = 0;
    for (const kw of keywords) {
      if (subareaLower.includes(kw) || areaLower.includes(kw) || enunciadoLower.includes(kw)) {
        matchCount++;
      }
    }

    const isCoherent = matchCount > 0 || (expSub.length >= 4 && subareaLower.includes(expSub.toLowerCase().slice(0, 5)));

    const itemResult = {
      idx: i,
      id: q.id,
      area: q.area,
      subarea: q.subarea,
      expArea: expGA || expEsp,
      expSub: expSub,
      expDoenca: expDoenca,
      isCoherent: isCoherent,
      matchCount
    };

    if (isCoherent) {
      verified.push(itemResult);
    } else {
      flagged.push(itemResult);
    }

    // Guardar 1 amostra por subárea para relatório clínico
    if (!samplesBySubarea[q.subarea]) {
      samplesBySubarea[q.subarea] = {
        idx: i,
        id: q.id,
        area: q.area,
        subarea: q.subarea,
        enunciadoSnippet: q.enunciado.slice(0, 140) + '...',
        expSub,
        expDoenca
      };
    }
  }

  const result = {
    shard: shardNum,
    range: `${startIdx}..${endIdx}`,
    total,
    coherentCount: verified.length,
    coherentPercentage: ((verified.length / total) * 100).toFixed(2) + '%',
    flaggedCount: flagged.length,
    flaggedList: flagged,
    distinctSubareasCount: Object.keys(samplesBySubarea).length,
    samplesBySubarea
  };

  const outPath = path.join(__dirname, `coherence_shard_${shardNum}.json`);
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8');

  console.log(`[SHARD ${shardNum}] Auditoria de Coerência Concluída:`);
  console.log(`  - Total analisado: ${total}`);
  console.log(`  - Coerência confirmada: ${verified.length} (${result.coherentPercentage})`);
  console.log(`  - Alertas/Sinalizadas: ${flagged.length}`);
  console.log(`  - Subáreas distintas auditadas: ${result.distinctSubareasCount}`);
  console.log(`  - Arquivo salvo: scripts/coherence_shard_${shardNum}.json`);

  return result;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let shard = 1, start = 0, end = 999;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--shard') shard = parseInt(args[i + 1]);
    if (args[i] === '--start') start = parseInt(args[i + 1]);
    if (args[i] === '--end') end = parseInt(args[i + 1]);
  }
  verifyShard(shard, start, end);
}

module.exports = { verifyShard };
