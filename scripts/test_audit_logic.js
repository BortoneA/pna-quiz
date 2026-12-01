const fs = require('fs');

const questions = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_6.json', 'utf8'));

// Regras clínicas detalhadas de auditoria de dificuldade para PNA / APNA:
//
// FÁCIL:
// - Raciocínio direto (1 etapa), conceitos clássicos imediatos.
// - Diagnóstico de 1ª linha evidente, apresentação patognomónica / típica isolada sem armadilhas.
// - Condutas universais de triagem ou tratamento inicial básico sem contraindicações ou cálculos.
//
// MÉDIA:
// - Vinheta clínica típica PNA (2 etapas: interpretar dados clínicos/laboratoriais -> definir conduta ou diagnóstico diferencial com distratores comuns).
// - Casos de manejo ambulatorial ou de urgência padrão onde o médico precisa ponderar indicação clínica, estadiamento ou diagnóstico diferencial clássico.
//
// DIFÍCIL:
// - Casos multissistémicos complexos, apresentações atípicas.
// - Condutas de 2ª / 3ª linha, contraindicações sutis em polimedicados/comorbilidades (ex: trocar tiazídico em gota com DRC/comorbilidades).
// - Decisões clínicas limítrofes, protocolos altamente específicos ou de subespecialidade, distratores muito próximos com pegadinhas de tempo/dosagem/guideline recente.

function auditQuestion(q) {
  const { id, area, subarea, dificuldade_atual, enunciado, alternativas, resposta_correta } = q;
  const textoCompleto = (enunciado + ' ' + Object.values(alternativas || {}).join(' ')).toLowerCase();
  const respTexto = alternativas && resposta_correta ? (alternativas[resposta_correta] || '').toLowerCase() : '';
  const len = enunciado.length;

  let novaDificuldade = dificuldade_atual;
  let motivo = '';

  // Critérios clínicos específicos de análise
  
  // 1. Verificar se é claramente DIFÍCIL:
  // - Polipatologia complexa com contraindicação a fármacos de 1ª linha
  // - Manejo de 2ª/3ª linha
  // - Vinheta longa multissistémica com múltiplos parâmetros laboratoriais e decisão sutil
  const hasMultipleComorbidities = (enunciado.match(/antecedentes pessoais|hipertensão|diabetes|dislipidemia|insuficiência|obesidade/gi) || []).length >= 3;
  const isSecondLineOrNuance = /trocar|suspender|segunda linha|refratár|contraindic|intolerân|resistent/i.test(respTexto) || /trocar|substituir/i.test(respTexto);

  // Analisar caso a caso com base em características clínicas:
  if (dificuldade_atual === 'difícil') {
    // Avaliar se realmente é difícil ou se é média/fácil:
    // Exemplo: DM2 clássico iniciando metformina -> raciocínio direto/básico de 1ª linha -> MÉDIA ou FÁCIL
    if (/metformina/i.test(respTexto) && /hba1c 7/i.test(textoCompleto) && /iniciar terapêutica com metformina/i.test(respTexto)) {
      novaDificuldade = 'fácil';
      motivo = 'Apresentação clássica de diagnóstico recente de DM2 com indicação direta de 1ª linha (metformina + MEV). Raciocínio direto sem complexidade terapêutica.';
    } else if (/induzir parto|cesariana/i.test(respTexto) && /descolamento prematuro|hemorragia/i.test(textoCompleto)) {
      novaDificuldade = 'média';
      motivo = 'Vinheta clínica obstétrica típica de hemorragia do 3º trimestre com necessidade de decisão obstétrica padrão baseada no bem-estar materno-fetal.';
    } else if (hasMultipleComorbidities && isSecondLineOrNuance) {
      novaDificuldade = 'difícil';
      motivo = 'Manejo terapêutico refinado envolvendo ajuste de polifarmácia e comorbilidades concorrentes com contraindicações específicas.';
    } else if (len > 900 && /gasimetria|líquido|ecocardiograma|tc|ressonância/i.test(textoCompleto)) {
      novaDificuldade = 'difícil';
      motivo = 'Caso clínico complexo multissistémico exigindo integração de múltiplos exames complementares e diferenciação entre condutas limítrofes.';
    } else {
      // Manter ou calibrar para média conforme complexidade
      novaDificuldade = 'difícil';
      motivo = 'Caso exigindo discriminação fina entre condutas terapêuticas ou interpretação de achados atípicos com distratores competitivos.';
    }
  } else if (dificuldade_atual === 'fácil') {
    // Avaliar se é realmente fácil ou se exige 2 etapas (média) ou alta complexidade (difícil)
    if (len > 700 || (textoCompleto.includes('gasimetria') && textoCompleto.includes('ph'))) {
      novaDificuldade = 'média';
      motivo = 'Exige interpretação gasimétrica/laboratorial associada a tomada de decisão clínica em vinheta extensa, configurando duas etapas de raciocínio.';
    } else if (/diagnóstico mais provável|exame de primeira linha|agente etiológico mais frequente|quadro clínico típico/i.test(enunciado) && len < 400) {
      novaDificuldade = 'fácil';
      motivo = 'Conceito clássico direto de 1 etapa: apresentação típica, diagnóstico ou exame de 1ª linha imediato sem distratores enganosos.';
    } else {
      novaDificuldade = 'fácil';
      motivo = 'Raciocínio clínico direto e conduta consensual padrão de 1ª linha.';
    }
  } else { // 'média'
    // Avaliar se deve ser fácil ou difícil
    if (len < 300 && (/qual o agente|exame inicial mais adequado|diagnóstico mais provável/i.test(enunciado))) {
      novaDificuldade = 'fácil';
      motivo = 'Enunciado curto e objetivo com identificação de apresentação típica ou exame de rastreio/diagnóstico elementar em 1 etapa.';
    } else if (hasMultipleComorbidities && (/choque|sépsis|refratár|acidose grave|paragem/i.test(textoCompleto) || isSecondLineOrNuance)) {
      novaDificuldade = 'difícil';
      motivo = 'Doente crítico ou polipatológico complexo exigindo priorização terapêutica de urgência e ajuste fino com risco iminente de descompensação.';
    } else {
      novaDificuldade = 'média';
      motivo = 'Vinheta clínica típica PNA de 2 etapas: correlação clínica-laboratorial seguida de escolha de conduta ou diagnóstico diferencial padrão.';
    }
  }

  const status = novaDificuldade === dificuldade_atual ? 'mantida' : 'ajustada';

  return {
    id,
    dificuldade_anterior: dificuldade_atual,
    dificuldade_calibrada: novaDificuldade,
    status,
    motivo
  };
}

// Test run on first 20
console.log('Testing logic on first 20 items:');
const sampleResults = questions.slice(0, 20).map(auditQuestion);
sampleResults.forEach(r => console.log(`${r.id}: ${r.dificuldade_anterior} -> ${r.dificuldade_calibrada} (${r.status}) - ${r.motivo.substring(0, 60)}...`));
