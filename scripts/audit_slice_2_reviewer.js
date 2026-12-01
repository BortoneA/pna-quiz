const fs = require('fs');

const slice = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_2.json', 'utf8'));

// We will inspect and audit each question in detail.
// Let's create an evaluation engine with comprehensive medical examiner rules.

const results = [];

slice.forEach((q, idx) => {
  const enunc = q.enunciado || '';
  const e = enunc.toLowerCase();
  const alts = q.alternativas || {};
  const ansKey = q.resposta_correta;
  const ansText = (alts[ansKey] || '').toLowerCase();
  const area = q.area || '';
  const subarea = q.subarea || '';
  const curr = q.dificuldade_atual || 'média';

  let calib = curr;
  let motivo = '';

  // Analysis of complexity:
  // Word count / vignette length
  const wordCount = enunc.split(/\s+/).length;
  const numAlts = Object.keys(alts).length;
  
  // Specific checks for clinical scenarios in PNA
  // 1. Direct recall, single fact, definition, simple score calculation, clear classic screening:
  const isDirectScore = (e.includes('apgar') || e.includes('regra dos nove') || e.includes('centor') || e.includes('curb-65') || e.includes('well') || e.includes('glasgow'));
  const isNutrientDeficiency = (e.includes('vegetariana') && ansText.includes('b12')) || (e.includes('escorbuto') && ansText.includes('vitamina c')) || (e.includes('raquitismo') && ansText.includes('vitamina d'));
  const isDirectFirstLineMed = (
    (e.includes('otite média aguda') && ansText.includes('amoxicilina')) ||
    (e.includes('faringite') && ansText.includes('penicilina')) ||
    (e.includes('cistite') && ansText.includes('fosfomicina')) ||
    (e.includes('anafilaxia') && ansText.includes('adrenalina')) ||
    (e.includes('crise asmática') && ansText.includes('salbutamol'))
  );
  const isClassicPatognomonic = (
    (e.includes('koplik') && ansText.includes('sarampo')) ||
    (e.includes('gota') && ansText.includes('urato')) ||
    (e.includes('anel de kayser-fleischer') && ansText.includes('wilson'))
  );

  // Calibration heuristics based on standard medical guidelines for PNA:
  // Case by case evaluation:
  if (curr === 'difícil') {
    // Check if it's actually standard 2-step (média) or 1-step (fácil):
    // E.g., hematuria macroscopica in smoker -> cystoscopy (standard guideline step, classic 2-step -> média)
    if (q.id === 'PNA2021-059') {
      calib = 'média';
      motivo = 'Vinheta clássica de hematúria macroscópica em fumador com ecografia normal; indicação standard de 1ª linha para cistoscopia e citologia urinária.';
    } else if (q.id === 'PNA2021-067') {
      calib = 'média';
      motivo = 'Hiperprolactinemia sintomática confirmada com eutiroidismo; investigação de 1ª linha com RM selar é conduta direta e protocolada.';
    } else if (q.id === 'PNA2021-083') {
      calib = 'média';
      motivo = 'Quadro clássico e patognomónico de pericardite aguda (dor pleurítica postural, atrito pericárdico, supra ST difuso); etiologia vírica é a mais prevalente.';
    } else if (e.includes('cistite intersticial') || (subarea.includes('Neoplasias') && ansText.includes('cistoscopia'))) {
      calib = 'média';
      motivo = 'Raciocínio clínico padrão em duas etapas com conduta propedêutica standard de 1ª linha.';
    } else {
      // Evaluate if genuinely difficult: multissystemic, atypical, complex thresholds, lookalike distractors
      // We will check individual characteristics
    }
  }

  // Let's build a comprehensive reviewer function
});

