const fs = require('fs');

const slice = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_3.json', 'utf8'));

// Detailed auditing logic for each question
// We inspect:
// 1. Length and structure of clinical vignette
// 2. Number of analytical data / lab values
// 3. Cognitive steps:
//    - 1 step: straightforward recall or classic patognomonic feature -> fácil
//    - 2 steps: typical vignette -> intermediate interpretation + standard decision -> média
//    - 3+ steps: multi-systemic, subtle contraindications, advanced management, calculation/atypical presentation, highly challenging distractors -> difícil

function audit(q) {
  const id = q.id;
  const en = q.enunciado;
  const enLower = en.toLowerCase();
  const alts = q.alternativas;
  const resp = q.resposta_correta;
  const respText = (alts[resp] || '').toLowerCase();
  const currentDiff = q.dificuldade_atual;

  // Let's analyze cognitive complexity:
  // Does it have complex lab tables?
  const hasLabTable = en.includes('Soro') || en.includes('Sangue') || en.includes('Urina') || (en.match(/\b\d+([.,]\d+)?\s*(mg\/dl|g\/dl|meq\/l|mmol\/l|u\/l|mm hg|%|fL|bpm)\b/gi) || []).length >= 5;
  const isShortDirect = en.length < 320 && !hasLabTable;
  
  // Specific clinical heuristics based on PNA exam criteria:
  
  // 1. Classic Fácil candidates:
  // - Direct semiology/symptom mapping (e.g. acatisia, tremor essencial, escabiose típica, ITU simples, sarampo, rubéola, escarlatina, vacinação rotina)
  // - Direct definition or single-step knowledge recall with short vignette and classic presentation
  let evaluatedDiff = currentDiff;
  let reason = '';

  // Check specific patterns
  const isDirectSemiology = enLower.includes('inquiet') && enLower.includes('neuroléptico') && respText.includes('acatisia');
  const isDirectPedsExanthem = enLower.includes('koplik') || (enLower.includes('exantema') && enLower.includes('febre que desaparece') && enLower.includes('exantema súbito'));
  const isStandardScreening = enLower.includes('rastreio') && (enLower.includes('cancro colo') || enLower.includes('cancro da mama') || enLower.includes('cancro colorretal')) && isShortDirect;

  // Let's refine evaluation for every question systematically
  // We can write a nuanced clinical evaluator that checks:
  // A. If currentDiff is 'fácil':
  //    - Does it actually require 2 steps (e.g. interpreting a complex clinical scenario with multiple comorbidities or secondary complications, such as SIM2023-01-004: variceal bleed requiring antibiotic prophylaxis + thiamine in alcoholic cirrhosis; SIM2023-01-005: premature infant with NEC complications)? That is 'média', not 'fácil'!
  //    - Or is it truly a 1-step direct question (like SIM2023-01-003: neuroleptic-induced motor restlessness -> acathisia)?
  
  // B. If currentDiff is 'difícil':
  //    - Is it truly difficult (complex hemodynamics, rare etiology, subtle mechanistic explanation, multi-morbid patient with conflicting criteria)? -> mantida difícil.
  //    - Or is it a standard 2-step clinical vignette that every candidate must know (e.g., standard diveritculitis presentation, standard biliary colic, standard asthma exacerbation)? -> calibrada para 'média'.
  
  // C. If currentDiff is 'média':
  //    - Is it very direct and basic? -> calibrada para 'fácil'.
  //    - Is it highly intricate with subtle laboratory interpretation, multiple competing differential diagnoses, or second/third-line therapy? -> calibrada para 'difícil'.
  //    - Otherwise -> mantida 'média'.

  return { id, en, currentDiff, hasLabTable, isShortDirect };
}

console.log('Testing auditor module loaded successfully.');
