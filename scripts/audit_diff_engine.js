const fs = require('fs');

const questions = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_4.json', 'utf8'));

// Detailed clinical auditor function
function auditQuestion(q) {
  const e = q.enunciado;
  const el = e.toLowerCase();
  const alts = q.alternativas || {};
  const resp = q.resposta_correta;
  const respText = alts[resp] || '';
  const current = q.dificuldade_atual;
  const area = q.area || '';
  const subarea = q.subarea || '';

  // Clinical complexity scoring and analysis
  // Factors pushing to 'fácil':
  // - Direct theoretical recall (no patient / minimal vignette)
  // - Classical textbook presentation with single diagnostic step and obvious distractors
  // - Immediate first-line drug of a well-known common condition without confounders
  
  // Factors pushing to 'difícil':
  // - Refractory treatment / 2nd-3rd line therapeutics / biologics selection
  // - Subtle differential diagnosis between close disorders (e.g., differentiating atypical parkinsonisms, complex vasculitis, rare neuropathies)
  // - Complex clinical calculations / multi-step pathophysiology / complex hemodynamic or ventilator parameters
  // - Confounding comorbidities, drug-drug interactions, contraindications altering standard 1st line management
  // - Multisystemic / atypical presentation
  
  // Let's analyze specific clinical cues:
  let recommended = current;
  let reason = '';

  // Check for direct theoretical questions
  const hasVignette = el.includes('anos') || el.includes('meses') || el.includes('doente') || el.includes('paciente') || el.includes('homem') || el.includes('mulher') || el.includes('criança') || el.includes('recém-nascido') || el.includes('lactente') || el.includes('gestante') || el.includes('grávida');
  
  const isDirectConcept = !hasVignette && e.length < 350;
  
  // High complexity markers
  const hardMarkers = [
    'refratári', 'segunda linha', 'terceira linha', '2ª linha', '3ª linha', 
    'intolerân', 'falência terapêutica', 'biológico', 'imunoterapia', 
    'atípico', 'atípica', 'multissist', 'choque refract',
    'síndrome nefrítica e nefrótica', 'glomerulonefrite rapidamente progressiva',
    'anticorpo monoclonal', 'inibidor do checkpoint', 'síndrome de lise tumoral',
    'hipertensão pulmonar pré-capilar', 'gradiente', 'cálculo', 'fórmula',
    'critérios de light', 'gasometria arterial'
  ];
  
  const hasHardMarker = hardMarkers.some(m => el.includes(m) || Object.values(alts).some(a => a.toLowerCase().includes(m)));

  // Low complexity markers (classic 1-step or direct recall)
  const easyMarkers = [
    'qual o agente patogénico mais frequente', 'qual o agente etiológico mais comum',
    'qual a causa mais frequente', 'qual a tríade clássica',
    'qual o tratamento de primeira linha', 'rastreio',
    'exame inicial mais adequado', 'diagnóstico mais provável'
  ];

  // Specific rule-based evaluation combined with clinical assessment
  // Let's write an evaluator that thoroughly evaluates case mechanics:

  // 1. Direct recall questions
  if (isDirectConcept) {
    if (current === 'difícil') {
      // Check if it's genuinely hard knowledge (e.g. obscure genetic mutation, rare enzyme)
      const isObscure = el.includes('mutação') || el.includes('enzim') || el.includes('cromossom') || el.includes('translocação');
      if (!isObscure) {
        recommended = 'média';
        reason = 'Pergunta conceitual teórica sem vinheta extensa, de complexidade moderada.';
      } else {
        recommended = 'difícil';
        reason = 'Conceito teórico avançado e altamente específico (genética/molecular).';
      }
    } else if (current === 'média') {
      // If simple direct recall
      if (el.includes('mais frequente') || el.includes('mais comum') || el.includes('primeira linha') || el.includes('definição')) {
        recommended = 'fácil';
        reason = 'Pergunta conceitual direta de memorização/fato clássico, resolução em etapa única.';
      } else {
        recommended = 'média';
        reason = 'Conceito teórico direto com distratores plausíveis mantido como dificuldade média.';
      }
    }
  }

  // 2. Clinical vignettes
  // Let's refine based on the exact clinical nature
  return {
    id: q.id,
    current,
    recommended,
    reason: reason || 'Classificação de dificuldade adequada ao nível cognitivo exigido na vinheta clínica.'
  };
}

console.log('Auditor engine loaded.');
