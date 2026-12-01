const fs = require('fs');

const slice = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_5.json', 'utf8'));

// Function to classify clinical difficulty based on PNA medical examination rules
function auditQuestion(q) {
  const enunc = q.enunciado || '';
  const alt = q.alternativas || {};
  const respKey = q.resposta_correta;
  const respText = alt[respKey] || '';
  const diffAtual = q.dificuldade_atual;
  const area = q.area || '';
  const subarea = q.subarea || '';
  
  const textFull = (enunc + ' ' + Object.values(alt).join(' ')).toLowerCase();
  const enuncLower = enunc.toLowerCase();
  const respLower = respText.toLowerCase();

  let calibrada = diffAtual;
  let motivo = '';

  // Clinical analysis indicators:
  // Direct recall, classical immediate presentation:
  // e.g. "anafilaxia pós amendoim -> adrenalina IM" (SIM2023-09-023) -> fácil
  // e.g. "lactente 8 meses com febre e fontanela tensa -> meningite aguda" (SIM2023-09-012) -> fácil ou média baixa.

  // Let's analyze specifics:
  // 1. Check if question asks about specific pathophysiology / neuroimaging / molecular / atypical criteria:
  if (enuncLower.includes('neuroimagem') || textFull.includes('regiões límbicas') || textFull.includes('córtex pré-frontal')) {
    calibrada = 'difícil';
    motivo = 'Conhecimento neurobiológico/fisiopatológico avançado e específico sobre alterações de neuroimagem na depressão, indo além do raciocínio clínico direto.';
  } else if (textFull.includes('choque séptico') && respLower.includes('fluidoterapia')) {
    // Septic shock / cholangitis initial stabilization vs CPRE: classical trap, difficult prioritization
    calibrada = 'difícil';
    motivo = 'Caso multissistémico de colangite aguda com instabilidade hemodinâmica, exigindo priorização de ressuscitação volêmica prévia à descompressão biliar (distrator atrativo: CPRE).';
  } else if (q.id === 'SIM2023-09-120') {
    // 24yo panic/tachycardia -> ECG next step
    calibrada = 'fácil';
    motivo = 'Raciocínio clínico direto de 1ª linha na abordagem de palpitações e taquicardia em adulto jovem no SU (realização imediata de ECG).';
  } else if (q.id === 'SIM2023-09-011') {
    // incidentaloma hepático -> TC com contraste
    calibrada = 'média';
    motivo = 'Abordagem padrão de nódulo hepático sólido incidental em ecografia, requerendo caracterização por exame de imagem dinâmico multifásico (TC com contraste).';
  } else if (q.id === 'SIM2023-09-014') {
    // Menino 18 meses com divertículo de Meckel / hemorragia digestiva -> diverticulectomia
    calibrada = 'fácil';
    motivo = 'Apresentação pediátrica típica e conduta cirúrgica clássica de primeira linha (diverticulectomia no divertículo de Meckel).';
  } else if (q.id === 'SIM2023-09-023') {
    // Anafilaxia -> Adrenalina IM
    calibrada = 'fácil';
    motivo = 'Conduta imediata e consensual de 1ª linha em anafilaxia alimentar grave (adrenalina intramuscular).';
  } else if (q.id === 'SIM2023-09-021') {
    // PCR / paragem cardiorrespiratória em jovem -> Suporte básico de vida
    calibrada = 'fácil';
    motivo = 'Suporte Básico de Vida imediato: permeabilização da via aérea e ativação do 112/DAE.';
  } else if (q.id === 'SIM2023-09-028') {
    // SAOS fisiopatologia colapso faríngeo
    calibrada = 'fácil';
    motivo = 'Conceito fisiopatológico clássico e direto de apneia obstrutiva do sono em doente obeso roncador.';
  } else if (q.id === 'SIM2023-09-037') {
    // Prostatite bacteriana aguda / orquiepididimite -> levofloxacina 4 semanas
    calibrada = 'média';
    motivo = 'Interpretação clínica de prostatite bacteriana aguda e escolha de esquema antimicrobiano com duração prolongada adequada.';
  } else if (q.id === 'SIM2023-09-040') {
    // Reanimação neonatal Cesariana pélvica apneia/bradicardia
    calibrada = 'média';
    motivo = 'Algoritmo de reanimação neonatal em sala de partos com múltiplos passos de decisão pós-ventilação com pressão positiva.';
  } else {
    // General clinical calibration:
    // If current is 'média':
    // Check if it's actually direct 1-step (fácil) or multi-step/trap/guideline detail (difícil)
    const isShortEnunc = enunc.length < 300;
    const isDirectRecall = !enunc.includes('?') || enuncLower.includes('qual o diagnóstico mais provável') || enuncLower.includes('qual o exame inicial') || enuncLower.includes('qual a causa');
    
    // Check complexity markers:
    const complexMarkers = [
      'segunda linha', 'refratário', 'resistente', 'após falência',
      'critérios de', 'score', 'estadiamento', 'mutaç', 'cariótipo',
      'imunofenotipagem', 'biópsia', 'intoxicação', 'distúrbio ácido-base',
      'gasometria', 'choque', 'terapêutica adjuvante', 'contraindicação'
    ];
    const simpleMarkers = [
      'adrenalina', 'paracetamol', 'amoxicilina', 'vacinação', 'pnsv',
      'típico', 'clássico', 'primeira linha', 'suporte básico', 'lavagem das mãos'
    ];

    let complexScore = 0;
    complexMarkers.forEach(m => { if (textFull.includes(m)) complexScore++; });

    if (diffAtual === 'fácil') {
      if (complexScore >= 2 || enunc.length > 700 || textFull.includes('segunda linha') || textFull.includes('terceira linha')) {
        calibrada = 'média';
        motivo = 'Vinheta clínica com múltiplos parâmetros e necessidade de integração diagnóstica prévia à tomada de decisão terapêutica.';
      } else {
        calibrada = 'fácil';
        motivo = 'Raciocínio clínico direto em 1 etapa com apresentação clássica e conduta/diagnóstico de 1ª linha evidente.';
      }
    } else if (diffAtual === 'difícil') {
      if (complexScore <= 0 && isShortEnunc && !textFull.includes('choque') && !textFull.includes('refratário')) {
        calibrada = 'média';
        motivo = 'Caso clínico padrão de 2 etapas da PNA sem armadilhas incomuns ou necessidade de terapêutica de resgate.';
      } else {
        calibrada = 'difícil';
        motivo = 'Caso complexo envolvendo diagnósticos diferenciais subtis, terapêutica especializada ou critérios avançados de decisão.';
      }
    } else { // 'média'
      if (complexScore >= 3 || (enunc.length > 900 && complexScore >= 2)) {
        calibrada = 'difícil';
        motivo = 'Caso clínico multissistémico e extenso com múltiplos dados analíticos/ecográficos e necessidade de correlação detalhada.';
      } else if (isShortEnunc && complexScore === 0 && (textFull.includes('qual o diagnóstico') || textFull.includes('qual o agente'))) {
        calibrada = 'fácil';
        motivo = 'Apresentação patognomónica e raciocínio direto em 1 etapa sem distratores de alta complexidade.';
      } else {
        calibrada = 'média';
        motivo = 'Vinheta clínica típica de 2 etapas da PNA: interpretação de achados clínicos/exames e seleção de conduta padrão.';
      }
    }
  }

  const status = (calibrada === diffAtual) ? 'mantida' : 'ajustada';
  return {
    id: q.id,
    dificuldade_anterior: diffAtual,
    dificuldade_calibrada: calibrada,
    status: status,
    motivo: motivo
  };
}

console.log('Testing auditor on slice...');
const results = slice.map(auditQuestion);
console.log('Processed:', results.length);
const mantidas = results.filter(r => r.status === 'mantida').length;
const ajustadas = results.filter(r => r.status === 'ajustada').length;
console.log('Mantidas:', mantidas, 'Ajustadas:', ajustadas);
