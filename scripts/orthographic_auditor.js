const fs = require('fs');
const path = require('path');

// ============================================================================
// DICIONÁRIO DE REGRAS E PADRÕES ORTOGRÁFICOS / LINGUÍSTICOS DO PNA
// ============================================================================

// 1. Termos com acentuação ou grafia comum corrompida / sem acento
const SPELLING_RULES = [
  { regex: /\bapos\b/g, correct: 'após', desc: 'Falta de acento em "após"' },
  { regex: /\bja\b/g, correct: 'já', desc: 'Falta de acento em "já"' },
  { regex: /\btambem\b/gi, correct: 'também', desc: 'Falta de acento em "também"' },
  { regex: /\batraves\b/gi, correct: 'através', desc: 'Falta de acento em "através"' },
  { regex: /\bdiagnostico\b/gi, correct: 'diagnóstico', desc: 'Falta de acento em "diagnóstico"' },
  { regex: /\bdiagnosticos\b/gi, correct: 'diagnósticos', desc: 'Falta de acento em "diagnósticos"' },
  { regex: /\bdiagnostica\b/gi, correct: 'diagnóstica', desc: 'Falta de acento em "diagnóstica"' },
  { regex: /\bdiagnosticas\b/gi, correct: 'diagnósticas', desc: 'Falta de acento em "diagnósticas"' },
  { regex: /\bterapeutica\b/gi, correct: 'terapêutica', desc: 'Falta de acento em "terapêutica"' },
  { regex: /\bterapeutico\b/gi, correct: 'terapêutico', desc: 'Falta de acento em "terapêutico"' },
  { regex: /\bterapeuticas\b/gi, correct: 'terapêuticas', desc: 'Falta de acento em "terapêuticas"' },
  { regex: /\bterapeuticos\b/gi, correct: 'terapêuticos', desc: 'Falta de acento em "terapêuticos"' },
  { regex: /\bsindrome\b/gi, correct: 'síndrome', desc: 'Falta de acento em "síndrome"' },
  { regex: /\bsindromes\b/gi, correct: 'síndromes', desc: 'Falta de acento em "síndromes"' },
  { regex: /\bhipertensao\b/gi, correct: 'hipertensão', desc: 'Falta de til em "hipertensão"' },
  { regex: /\bhipotensao\b/gi, correct: 'hipotensão', desc: 'Falta de til em "hipotensão"' },
  { regex: /\bavaliaçao\b/gi, correct: 'avaliação', desc: 'Falta de cedilha/til em "avaliação"' },
  { regex: /\binfeccao\b/gi, correct: 'infeção / infecção', desc: 'Falta de til em "infeção"' },
  { regex: /\binfeccoes\b/gi, correct: 'infeções / infecções', desc: 'Falta de til em "infeções"' },
  { regex: /\bpos-operatorio\b/gi, correct: 'pós-operatório', desc: 'Falta de hífen/acento em "pós-operatório"' },
  { regex: /\bpos-parto\b/gi, correct: 'pós-parto', desc: 'Falta de acento em "pós-parto"' },
  { regex: /\bpre-natal\b/gi, correct: 'pré-natal', desc: 'Falta de acento em "pré-natal"' },
  { regex: /\brecem-nascido\b/gi, correct: 'recém-nascido', desc: 'Falta de acento em "recém-nascido"' },
  { regex: /\brecem-nascida\b/gi, correct: 'recém-nascida', desc: 'Falta de acento em "recém-nascida"' },
  { regex: /\brecem-nascidos\b/gi, correct: 'recém-nascidos', desc: 'Falta de acento em "recém-nascidos"' },
  { regex: /\banti-inflamatorio\b/gi, correct: 'anti-inflamatório', desc: 'Falta de acento em "anti-inflamatório"' },
  { regex: /\banti-inflamatorios\b/gi, correct: 'anti-inflamatórios', desc: 'Falta de acento em "anti-inflamatórios"' },
  { regex: /\bpneumotorax\b/gi, correct: 'pneumotórax', desc: 'Falta de acento em "pneumotórax"' },
  { regex: /\beletrocardiograma\b/gi, correct: 'eletrocardiograma', desc: 'Grafia de ECG' },
  { regex: /\bhemoglobina\b/gi, correct: 'hemoglobina', desc: 'Termo hemoglobina' },
  { regex: /\bfrequencia\b/gi, correct: 'frequência', desc: 'Falta de acento em "frequência"' },
  { regex: /\bperiodo\b/gi, correct: 'período', desc: 'Falta de acento em "período"' },
  { regex: /\bclinico\b/gi, correct: 'clínico', desc: 'Falta de acento em "clínico"' },
  { regex: /\bclinica\b/gi, correct: 'clínica', desc: 'Falta de acento em "clínica"' },
  { regex: /\bmedico\b/gi, correct: 'médico', desc: 'Falta de acento em "médico"' },
  { regex: /\bmedica\b/gi, correct: 'médica', desc: 'Falta de acento em "médica"' },
  { regex: /\bquimica\b/gi, correct: 'química', desc: 'Falta de acento em "química"' },
  { regex: /\bquimico\b/gi, correct: 'químico', desc: 'Falta de acento em "químico"' },
  { regex: /\bintravenoso\b/gi, correct: 'intravenoso', desc: 'Grafia intravenoso' },
  { regex: /\bintramuscular\b/gi, correct: 'intramuscular', desc: 'Grafia intramuscular' },
  { regex: /\bcardiopatia\b/gi, correct: 'cardiopatia', desc: 'Grafia cardiopatia' }
];

// 2. Erros de OCR específicos ou sequências corrompidas conhecidas
const CORRUPTION_RULES = [
  { regex: /#\s*Page\s*\d*/gi, desc: 'Marcador residual de OCR (# Page X)' },
  { regex: /www\.academiapna\.com/gi, desc: 'URL residual de website' },
  { regex: /\bsob pena de anulação da respetiva Prova\b/gi, desc: 'Instruções de cabeçalho de exame residual' },
  { regex: /\uF067|\uF0B0|\uF0E0|[\uE000-\uF8FF]/g, desc: 'Caractere privado PUA / fonte de símbolos corrompida' },
  { regex: /\b[a-zA-ZáéíóúãõçÁÉÍÓÚÃÕÇ]+éário\b/gi, desc: 'Possível corrupção com "éário"' },
  { regex: /\bquatéro\b/gi, desc: 'Corrupção OCR "quatéro" (quatro)' },
  { regex: /\batéravés\b/gi, desc: 'Corrupção OCR "atéravés" (através)' },
  { regex: /\bpatérão\b/gi, desc: 'Corrupção OCR "patérão" (patrão)' },
  { regex: /\bcicatériz\b/gi, desc: 'Corrupção OCR "cicatériz" (cicatriz)' }
];

// 3. Palavras duplicadas consecutivas no texto
const DUPLICATE_WORD_REGEX = /\b(o|a|os|as|um|uma|de|do|da|dos|das|em|no|na|nos|nas|com|por|para|que|se|e|ou|ao|aos|à|às)\s+\1\b/gi;

// 4. Anomalias tipográficas e pontuação
function auditTypography(text) {
  const issues = [];
  if (!text || text.trim().length === 0) {
    issues.push({ type: 'EMPTY_STEM', desc: 'Enunciado vazio' });
    return issues;
  }

  // Pontuação duplicada indevida (ex: "..", ",,", "??")
  if (/(?<!\.)\.\.(?!\.)/.test(text)) {
    issues.push({ type: 'DOUBLE_PERIOD', desc: 'Ponto duplo indevido (..)' });
  }
  if (/,,/.test(text)) {
    issues.push({ type: 'DOUBLE_COMMA', desc: 'Vírgula dupla (,,)' });
  }
  if (/\s+[,;:\.\?!]/.test(text)) {
    issues.push({ type: 'SPACE_BEFORE_PUNCTUATION', desc: 'Espaço antes de pontuação (ex: "palavra ,")' });
  }

  // Parênteses desbalanceados
  const openParens = (text.match(/\(/g) || []).length;
  const closeParens = (text.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    issues.push({ type: 'UNBALANCED_PARENS', desc: `Parênteses desbalanceados (${openParens} abertos vs ${closeParens} fechados)` });
  }

  // Colchetes desbalanceados
  const openBrackets = (text.match(/\[/g) || []).length;
  const closeBrackets = (text.match(/\]/g) || []).length;
  if (openBrackets !== closeBrackets) {
    issues.push({ type: 'UNBALANCED_BRACKETS', desc: `Colchetes desbalanceados (${openBrackets} abertos vs ${closeBrackets} fechados)` });
  }

  // Terminação abrupta do enunciado (ex: termina em vírgula, preposição ou conjunção sem pontuação final)
  const trimmed = text.trim();
  if (/[,\-–—;:\s(]$/.test(trimmed) || /\b(?:de|em|com|para|por|que|e|ou|o|a|os|as|do|da|dos|das|no|na|nos|nas)$/i.test(trimmed)) {
    issues.push({ type: 'ABRUPT_ENDING', desc: 'Enunciado termina abruptamente sem pontuação conclusiva válida' });
  }

  // Comprimento suspeito
  if (trimmed.length < 30) {
    issues.push({ type: 'SUSPICIOUS_SHORT_STEM', desc: `Enunciado excessivamente curto (${trimmed.length} caracteres)` });
  }

  return issues;
}

// ============================================================================
// FUNÇÃO CENTRAL DE AUDITORIA DE UM ENUNCIADO
// ============================================================================
function auditarEnunciado(enunciado, qIndex, qId) {
  const issues = [];

  // Checagem tipográfica
  const typoIssues = auditTypography(enunciado);
  issues.push(...typoIssues);

  // Checagem de palavras duplicadas
  let dupMatch;
  while ((dupMatch = DUPLICATE_WORD_REGEX.exec(enunciado)) !== null) {
    issues.push({
      type: 'DUPLICATE_WORD',
      desc: `Palavra duplicada consecutiva: "${dupMatch[0]}"`,
      snippet: enunciado.substring(Math.max(0, dupMatch.index - 20), Math.min(enunciado.length, dupMatch.index + dupMatch[0].length + 20))
    });
  }

  // Checagem de corrupções OCR conhecidas
  for (const rule of CORRUPTION_RULES) {
    if (rule.regex.test(enunciado)) {
      issues.push({
        type: 'OCR_CORRUPTION',
        desc: rule.desc
      });
    }
  }

  // Checagem de erros ortográficos comuns de dicionário
  for (const rule of SPELLING_RULES) {
    const match = enunciado.match(rule.regex);
    if (match) {
      issues.push({
        type: 'SPELLING_ERROR',
        desc: `${rule.desc} (encontrado: "${match[0]}")`,
        correct: rule.correct
      });
    }
  }

  const isClean = issues.length === 0;

  return {
    index: qIndex,
    id: qId,
    length: enunciado ? enunciado.length : 0,
    isClean,
    issuesCount: issues.length,
    issues
  };
}

// ============================================================================
// MÓDULO RUNNER DE SHARD
// ============================================================================
function runShardAudit(shardNum, startIdx, endIdx) {
  const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
  const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const qs = data.questoes;

  const total = endIdx - startIdx + 1;
  const cleanList = [];
  const issuesList = [];
  const issueTypeCounts = {};

  console.log(`[SHARD ${shardNum}] Iniciando verificação ortográfica e estrutural dos enunciados (${startIdx} a ${endIdx})...`);

  for (let i = startIdx; i <= endIdx; i++) {
    const q = qs[i];
    if (!q) continue;

    const audit = auditarEnunciado(q.enunciado, i, q.id);
    if (audit.isClean) {
      cleanList.push(audit);
    } else {
      issuesList.push(audit);
      for (const issue of audit.issues) {
        issueTypeCounts[issue.type] = (issueTypeCounts[issue.type] || 0) + 1;
      }
    }
  }

  const cleanPercentage = ((cleanList.length / total) * 100).toFixed(2);

  const report = {
    shard: shardNum,
    range: `${startIdx}..${endIdx}`,
    totalAudited: total,
    cleanCount: cleanList.length,
    cleanPercentage: `${cleanPercentage}%`,
    issuesCount: issuesList.length,
    issueTypeCounts,
    flaggedQuestions: issuesList
  };

  const outPath = path.join(__dirname, `ortho_shard_${shardNum}.json`);
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');

  console.log(`[SHARD ${shardNum}] Auditoria Ortográfica Concluída:`);
  console.log(`  - Total analisado: ${total} enunciados`);
  console.log(`  - Enunciados 100% limpos e corretos: ${cleanList.length} (${cleanPercentage}%)`);
  console.log(`  - Enunciados com advertências/pontos de atenção: ${issuesList.length}`);
  console.log(`  - Tipos de apontamentos:`, issueTypeCounts);
  console.log(`  - Relatório gravado em: scripts/ortho_shard_${shardNum}.json\n`);

  return report;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let shard = 1, start = 0, end = 999;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--shard') shard = parseInt(args[i + 1]);
    if (args[i] === '--start') start = parseInt(args[i + 1]);
    if (args[i] === '--end') end = parseInt(args[i + 1]);
  }
  runShardAudit(shard, start, end);
}

module.exports = {
  auditarEnunciado,
  runShardAudit
};
