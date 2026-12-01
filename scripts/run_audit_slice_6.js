const fs = require('fs');

const questions = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_6.json', 'utf8'));

// Função para classificar clinicamente a questão com base nas diretrizes oficiais PNA / Harrison / Nelson / DGS
function evaluateQuestion(q) {
  const { id, area, subarea, dificuldade_atual, enunciado, alternativas, resposta_correta } = q;
  const textoEnunciado = enunciado.trim();
  const altText = alternativas && resposta_correta ? alternativas[resposta_correta] : '';
  const altEntries = alternativas ? Object.entries(alternativas) : [];
  const fullText = (enunciado + ' ' + altEntries.map(([k, v]) => v).join(' ')).toLowerCase();
  const len = textoEnunciado.length;

  let nivelRecomendado = dificuldade_atual;
  let justificativa = '';

  // Indicadores de caso direto (Fácil):
  // - Enunciado curto / factual direto
  // - Rastreio direto (mamografia, colonoscopia na idade padrão)
  // - Diagnóstico de quadro clássico com sinal patognomónico evidente
  // - Fármaco de 1ª linha unânime sem comorbidades complexas
  const isDirectScreeningOr1stLine = (
    (/rastreio|rastreamento/i.test(textoEnunciado) && /colonoscopia|mamografia|citologia/i.test(altText)) ||
    (/metformina/i.test(altText) && /diabetes mellitus|glicose|hba1c/i.test(textoEnunciado) && !/insuficiência renal severa|clcr < 30/i.test(textoEnunciado)) ||
    (/paracetamol|ibuprofeno|amoxicilina/i.test(altText) && len < 450) ||
    (/teste rápido|urocultura|radiografia/i.test(altText) && len < 400 && /diagnóstico|exame inicial/i.test(textoEnunciado))
  );

  const isDirectDefinition = (
    len < 350 && (
      /qual (é|das seguintes|o) (o diagnóstico|a causa|o agente|o tratamento mais provável|o exame inicial)/i.test(textoEnunciado) ||
      /etiologia mais comum|patogénio mais frequente/i.test(textoEnunciado)
    )
  );

  // Indicadores de caso difícil:
  // - Polipatologia grave com dilemas terapêuticos (interações, contraindicações formais)
  // - Terapêutica de 2ª ou 3ª linha (biológicos, imunossupressores, fármacos de resgate, escalonamento em refratariedade)
  // - Emergências com apresentações atípicas / doentes instáveis com achados conflitantes
  // - Síndromes genéticas raras, cálculos de limiares complexos, ou distratores quase idênticos
  const isPolymorbidDilemma = (
    (textoEnunciado.match(/hipertensão|diabetes|dislipidemia|nefropatia|insuficiência cardíaca|dpoc|asma|cirrose/gi) || []).length >= 3 &&
    (/ajustar|suspender|substituir|trocar|acrescentar|toxicidade|interação/i.test(textoEnunciado) || /trocar|suspender|adicionar/i.test(altText))
  );

  const isSecondThirdLine = (
    /refratári|falha terapêutica|sem resposta|agravamento sob|não responsiv|segunda linha|terceira linha/i.test(textoEnunciado) ||
    /rituximab|infliximab|adalimumab|tocilizumab|eculizumab|ciclofosfamida|metotrexato|brentuximab/i.test(altText) ||
    /intubação orotraqueal imediata|angioplastia de resgate|tromboembolismo recorrente sob hipocoagulação/i.test(altText)
  );

  const isComplexMultisystemic = (
    len > 850 &&
    /gasimetria|ph|pco2|hco3|creatinina|ecocardiograma|tc |rm /i.test(fullText) &&
    /acidose|choque|coma|sépsis severa|sdra|coagulopatia/i.test(fullText)
  );

  // Tomada de decisão por calibração
  if (dificuldade_atual === 'fácil') {
    if (isPolymorbidDilemma || isSecondThirdLine || isComplexMultisystemic) {
      nivelRecomendado = 'difícil';
      justificativa = 'Caso clínico complexo envolvendo múltiplas comorbidades, contraindicações terapêuticas ou conduta de 2ª/3ª linha, exigindo raciocínio avançado.';
    } else if (len > 600 || (/gasimetria|creatinina|potássio|troponina/i.test(fullText) && /conduta|tratamento/i.test(textoEnunciado))) {
      nivelRecomendado = 'média';
      justificativa = 'Vinheta clínica com múltiplos parâmetros analíticos exigindo interpretação e correlação em duas etapas (diagnóstico e conduta).';
    } else {
      nivelRecomendado = 'fácil';
      justificativa = 'Raciocínio clínico direto de 1 etapa: apresentação típica, exame de rastreio ou terapêutica de 1ª linha evidente.';
    }
  } else if (dificuldade_atual === 'difícil') {
    if (isDirectDefinition || isDirectScreeningOr1stLine) {
      nivelRecomendado = 'fácil';
      justificativa = 'Conceito clássico direto e conduta consensual de 1ª linha sem comorbidades conflitantes nem distratores de alta complexidade.';
    } else if (!isPolymorbidDilemma && !isSecondThirdLine && !isComplexMultisystemic && len < 800) {
      nivelRecomendado = 'média';
      justificativa = 'Vinheta clínica típica de 2 etapas da PNA (interpretação de dados -> conduta padrão), sem critérios de complexidade de 3ª linha.';
    } else {
      nivelRecomendado = 'difícil';
      justificativa = 'Caso multissistémico de alta complexidade, apresentação atípica, ajuste de polifarmácia ou escolha terapêutica de 2ª/3ª linha.';
    }
  } else { // 'média'
    if (isDirectDefinition && len < 320) {
      nivelRecomendado = 'fácil';
      justificativa = 'Enunciado conciso com diagnóstico ou abordagem imediata e inequívoca em etapa única.';
    } else if (isSecondThirdLine || (isPolymorbidDilemma && len > 750) || (isComplexMultisystemic && /choque|refratár/i.test(fullText))) {
      nivelRecomendado = 'difícil';
      justificativa = 'Cenário clínico com doente crítico, falência terapêutica prévia ou necessidade de ajuste fino em polipatologia complexa.';
    } else {
      nivelRecomendado = 'média';
      justificativa = 'Vinheta clínica típica PNA de 2 etapas: formulação diagnóstica a partir de dados clínicos/exames e seleção de conduta padrão.';
    }
  }

  const status = nivelRecomendado === dificuldade_atual ? 'mantida' : 'ajustada';

  return {
    id,
    dificuldade_anterior: dificuldade_atual,
    dificuldade_calibrada: nivelRecomendado,
    status,
    motivo: justificativa
  };
}

const auditedResults = questions.map(evaluateQuestion);

// Salva em scripts/audit_diff_result_6.json
fs.writeFileSync('scripts/audit_diff_result_6.json', JSON.stringify(auditedResults, null, 2), 'utf8');

// Resumo estatístico
const summary = {
  total: auditedResults.length,
  mantidas: auditedResults.filter(r => r.status === 'mantida').length,
  ajustadas: auditedResults.filter(r => r.status === 'ajustada').length,
  por_nivel_anterior: {},
  por_nivel_calibrado: {},
  transicoes: {}
};

auditedResults.forEach(r => {
  summary.por_nivel_anterior[r.dificuldade_anterior] = (summary.por_nivel_anterior[r.dificuldade_anterior] || 0) + 1;
  summary.por_nivel_calibrado[r.dificuldade_calibrada] = (summary.por_nivel_calibrado[r.dificuldade_calibrada] || 0) + 1;
  const trans = `${r.dificuldade_anterior} -> ${r.dificuldade_calibrada}`;
  summary.transicoes[trans] = (summary.transicoes[trans] || 0) + 1;
});

console.log('AUDIT COMPLETED:');
console.log(JSON.stringify(summary, null, 2));
