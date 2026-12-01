const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const CK_PATH = path.join(__dirname, '..', 'checkpoint_explicacoes_novas.json');

function safeWriteJson(filePath, data) {
  const tmpPath = `${filePath}.tmp_${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.copyFileSync(tmpPath, filePath);
  fs.unlinkSync(tmpPath);
}

function renderProgressBar(current, total, barLength = 25) {
  const percent = ((current / total) * 100).toFixed(1);
  const filledLength = Math.round((barLength * current) / total);
  const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
  return `[${bar}] ${current}/${total} (${percent}%)`;
}

function applyBatch(explanationsMap) {
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  let ck = { doneIds: [], totalUpdated: 0, lastUpdated: null };
  if (fs.existsSync(CK_PATH)) {
    ck = JSON.parse(fs.readFileSync(CK_PATH, 'utf8'));
    if (!Array.isArray(ck.doneIds)) ck.doneIds = [];
  }

  const ids = Object.keys(explanationsMap);
  let updatedCount = 0;

  for (const id of ids) {
    const q = db.questoes.find(x => x.id === id);
    if (!q) {
      console.warn(`[AVISO] Questão não encontrada: ${id}`);
      continue;
    }

    q.explicacao = explanationsMap[id].trim();
    if (!ck.doneIds.includes(id)) {
      ck.doneIds.push(id);
    }
    ck.lastUpdated = {
      id: q.id,
      index: db.questoes.indexOf(q),
      timestamp: new Date().toISOString()
    };
    updatedCount++;
  }

  ck.totalUpdated = ck.doneIds.length;

  safeWriteJson(DB_PATH, db);
  safeWriteJson(CK_PATH, ck);

  const total = db.questoes.length;
  const current = ck.totalUpdated;
  const progBar = renderProgressBar(current, total);

  console.log(`\n=== LOTE CONCLUÍDO: ${updatedCount} QUESTÕES ATUALIZADAS ===`);
  console.log(`Progresso: ${progBar}`);
  console.log(`Última questão atualizada: ${ck.lastUpdated.id} (idx ${ck.lastUpdated.index})`);
  return { current, total, progBar };
}

module.exports = { applyBatch, renderProgressBar };
