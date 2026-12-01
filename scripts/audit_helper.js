const fs = require('fs');

const slice = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_3.json', 'utf8'));

// We evaluate each question according to strict medical examination criteria:
// - 'fácil':
//   * Direct 1-step recall or classic patognomonic finding (e.g. Koplik spots -> sarampo; tremores em repouso + rigidez em roda dentada -> Parkinson; clássica ITU não complicada -> fosfomicina/nitrofurantoína; apendicite aguda típica sem complicações -> apendicectomia/TC/eco; profilaxia direta pós-exposição; rastreio clássico).
//   * Clear, unequivocal presentation with 1st line textbook answer, without subtle confounders.
//
// - 'média':
//   * Standard PNA vignette requiring 2-step clinical reasoning:
//     Step 1: synthesize history, exam, labs/imaging to formulate syndromic/etiologic diagnosis.
//     Step 2: select next best diagnostic investigation or standard first-line management amidst reasonable distractors.
//
// - 'difícil':
//   * Multi-systemic / complex cases, atypical presentations, contraindications requiring subtle alternative management (e.g., patient with comorbidities where 1st line drug is contraindicated), advanced 2nd/3rd line therapeutics, ambiguous differential diagnosis, nuanced laboratory/acid-base/electrolyte calculations, or distractor options that are closely competing guidelines/expert-level nuances.

function auditQuestion(q) {
  const en = (q.enunciado || '').toLowerCase();
  const sub = (q.subarea || '').toLowerCase();
  const ar = (q.area || '').toLowerCase();
  const alts = Object.values(q.alternativas || {}).join(' ').toLowerCase();
  const curr = q.dificuldade_atual;

  // Let's analyze features:
  // 1. Complexity factors:
  const hasMultipleLabs = (en.match(/\b(creatinina|hemoglobina|leucócitos|plaquetas|ast|alt|pcr|proteína c reativa|sódio|potássio|gasometria|ph|pco2|hco3|troponina|urina|sedimento|eletroforese|imunofixação)\b/gi) || []).length >= 4;
  const hasAtypicalOrConflicting = en.includes('antecedentes') && (en.includes('insuficiência renal') || en.includes('alergia') || en.includes('cirrose') || en.includes('gravidez') || en.includes('imunodeprimido') || en.includes('transplante') || en.includes('anticoagulado') || en.includes('neoplasia'));
  const isSecondLineOrRefractory = en.includes('refratár') || en.includes('falha') || en.includes('sem resposta') || en.includes('agravamento apesar') || en.includes('intolerância') || en.includes('em curso');
  const isDirectDefinitionOrScreening = en.includes('qual a idade recomendada') || en.includes('rastreio') && !hasMultipleLabs && en.length < 350;
  const isPatognomonicOrDirect = en.includes('sinal de') || en.includes('tríade') || en.includes('patognomónic') || (en.length < 300 && !hasMultipleLabs);

  return {
    hasMultipleLabs,
    hasAtypicalOrConflicting,
    isSecondLineOrRefractory,
    isDirectDefinitionOrScreening,
    isPatognomonicOrDirect
  };
}

console.log('Sample audit test done.');
