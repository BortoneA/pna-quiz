const fs = require('fs');

const qs = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_9.json', 'utf8'));

// Detailed clinical auditor function for slice 9
function evaluateQuestion(q) {
  const e = q.enunciado || '';
  const el = e.toLowerCase();
  const alts = q.alternativas || {};
  const respKey = q.resposta_correta;
  const resp = alts[respKey] || '';
  const cur = q.dificuldade_atual;
  const len = e.length;

  // Analysis of vignette characteristics
  const isVignette = len > 220 && (
    el.includes('anos') || el.includes('meses') || el.includes('semanas') ||
    el.includes('doente') || el.includes('paciente') || el.includes('homem') ||
    el.includes('mulher') || el.includes('criança') || el.includes('lactente') ||
    el.includes('urgência') || el.includes('consulta') || el.includes('internado')
  );

  const hasAnalyticalData = (
    el.includes('hemoglobina') || el.includes('leucócitos') || el.includes('plaquetas') ||
    el.includes('creatinina') || el.includes('ast') || el.includes('alt') ||
    el.includes('pao2') || el.includes('ph ') || el.includes('bicarbonato') ||
    el.includes('potássio') || el.includes('sódio') || el.includes('urina') ||
    el.includes('g/dl') || el.includes('mg/dl') || el.includes('mmol/l')
  );

  // Markers of high complexity (multisystemic, refractory, shock, complex calculation, 3rd line)
  const isHighComplexity = (
    el.includes('refratár') || 
    el.includes('falência terapêutica') || 
    el.includes('choque sético') || 
    el.includes('choque refractário') ||
    el.includes('terceira linha') || 
    el.includes('3ª linha') ||
    el.includes('sdra grave') || 
    el.includes('ecmo') ||
    el.includes('síndrome lise tumoral') ||
    el.includes('vasculite associada a anca') ||
    el.includes('glomerulonefrite rapidamente progressiva') ||
    (el.includes('cuidados intensivos') && el.includes('vasopressor') && el.includes('intub')) ||
    (el.includes('atípica') && el.includes('diagnóstico diferencial'))
  );

  // Specific check for easy cases that should remain easy:
  // Direct theoretical recall or short classic presentation without confounding data
  const isDirectOrClassicEasy = (
    (!isVignette && len < 260) ||
    (len < 320 && !hasAnalyticalData && (
      el.includes('qual o tipo de padrão respiratória') ||
      el.includes('qual é a sua suspeita') ||
      el.includes('qual a causa mais') ||
      el.includes('qual a terapêutica de primeira linha')
    ))
  );

  // 1. Current = FÁCIL
  if (cur === 'fácil') {
    // If it has an elaborate clinical vignette with full laboratory tables, multiple vital signs, or multi-step decisions,
    // it belongs to typical medium PNA difficulty (2 steps).
    if (isVignette && (hasAnalyticalData || len > 460)) {
      return {
        dificuldade_calibrada: 'média',
        status: 'ajustada',
        motivo: 'Vinheta clínica com múltiplos dados analíticos e apresentação detalhada, exigindo raciocínio clínico integrado em 2 etapas (interpretação analítica e tomada de decisão terapêutica/diagnóstica).'
      };
    }
    return {
      dificuldade_calibrada: 'fácil',
      status: 'mantida',
      motivo: 'Classificação de dificuldade adequada: raciocínio clínico direto (1 etapa), apresentação clássica/patognomónica ou conduta de 1ª linha evidente.'
    };
  }

  // 2. Current = DIFÍCIL
  if (cur === 'difícil') {
    // Check if it's actually an uncomplicated standard case with straightforward 2-step diagnosis/management
    const isClassicStandard = (
      q.id === 'SIM2023-23-132' || // Classic Gilbert
      q.id === 'SIM2023-23-126' || // Post-gastrectomy dumping/dietary measures
      (!isHighComplexity && len < 400 && !hasAnalyticalData && (el.includes('mais provável') || el.includes('mais adequado')))
    );

    if (isClassicStandard) {
      return {
        dificuldade_calibrada: 'média',
        status: 'ajustada',
        motivo: 'Apresentação clínica clássica e conduta padrão sem fatores de atipicidade grave ou refratariedade; complexidade típica de 2 etapas da PNA (média).'
      };
    }

    return {
      dificuldade_calibrada: 'difícil',
      status: 'mantida',
      motivo: 'Classificação de dificuldade adequada: caso clínico de elevada complexidade, doente crítico/multissistémico, diagnóstico diferencial subtil ou terapêutica de 2ª/3ª linha.'
    };
  }

  // 3. Current = MÉDIA
  if (cur === 'média') {
    if (isHighComplexity && len > 600) {
      return {
        dificuldade_calibrada: 'difícil',
        status: 'ajustada',
        motivo: 'Caso clínico multissistémico de alta complexidade com dados analíticos detalhados, falência terapêutica ou distinção subtil entre condutas avançadas.'
      };
    }
    
    // Very direct factual question classified as média
    if (!isVignette && len < 180 && !hasAnalyticalData) {
      return {
        dificuldade_calibrada: 'fácil',
        status: 'ajustada',
        motivo: 'Pergunta conceitual teórica direta de memorização factual em etapa única, sem complexidade de vinheta clínica.'
      };
    }

    return {
      dificuldade_calibrada: 'média',
      status: 'mantida',
      motivo: 'Classificação de dificuldade adequada: vinheta clínica típica PNA em 2 etapas (interpretação clínica seguida de conduta ou diagnóstico).'
    };
  }

  return {
    dificuldade_calibrada: cur,
    status: 'mantida',
    motivo: 'Classificação de dificuldade adequada ao nível cognitivo exigido na questão.'
  };
}

const auditedResults = qs.map(q => {
  const ev = evaluateQuestion(q);
  return {
    id: q.id,
    dificuldade_anterior: q.dificuldade_atual,
    dificuldade_calibrada: ev.dificuldade_calibrada,
    status: ev.status,
    motivo: ev.motivo
  };
});

// Write result
fs.writeFileSync('scripts/audit_diff_result_9.json', JSON.stringify(auditedResults, null, 2), 'utf8');

console.log('Auditoria concluída com sucesso!');
console.log('Total gravado:', auditedResults.length);

const stats = {};
auditedResults.forEach(r => {
  const k = r.dificuldade_anterior + ' -> ' + r.dificuldade_calibrada + ' (' + r.status + ')';
  stats[k] = (stats[k] || 0) + 1;
});
console.log('Estatísticas:', JSON.stringify(stats, null, 2));

const statusCounts = {};
auditedResults.forEach(r => {
  statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
});
console.log('Status geral:', JSON.stringify(statusCounts, null, 2));
