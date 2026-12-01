const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const raw = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const questions = Array.isArray(raw) ? raw : raw.questoes;
const invPath = path.join(__dirname, 'levantamento_completo_questoes.json');
const inv = JSON.parse(fs.readFileSync(invPath, 'utf8'));

// Mapeamento das 17 áreas e suas subáreas
const areaSubareas = {};
for (const [area, data] of Object.entries(inv.areas)) {
  areaSubareas[area] = Object.keys(data.subareas);
}

function findBestSubarea(targetArea, text) {
  const subs = areaSubareas[targetArea] || [];
  let best = subs[0];
  let bestScore = -1;
  const tNorm = (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  for (const s of subs) {
    const sNorm = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const words = sNorm.split(/[\s,()\/—\-]+/).filter(w => w.length > 3);
    let score = 0;
    for (const w of words) {
      if (tNorm.includes(w)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

// 1. Motor de Classificação de Dificuldade Clínica
function classifyDifficulty(q) {
  const normExp = (q.explicacao || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const e = (q.enunciado || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const eLen = (q.enunciado || '').length;

  let score = 0;
  if (eLen > 1100) score += 3;
  else if (eLen > 700) score += 2;
  else if (eLen > 400) score += 1;

  if (/\b(mg\/dl|mmol\/l|g\/dl|ug\/dl|ui\/l|meq\/l|leucocitos|plaquetas|hemoglobina|creatinina|ureia|potassio|sodio|ast|alt|pco2|po2|ph)\b/i.test(e)) {
    score += 2;
  }
  if (/\b(ecocardiograma|radiografia|tomografia|tac|rmn|ressonancia|ecografia|ecg|eletrocardiograma|biopsia|puncao lombar)\b/i.test(e)) {
    score += 2;
  }
  if (/passo mais apropriado|estrategia terapeutica|atitude mais adequada|farmacoterapia|conduta inicial|proximo passo|segunda linha|contraindicacao|ajuste posologico/i.test(e)) {
    score += 2;
  }
  if (/diagnostico diferencial|atipica|refratario|comorbilidades|sindrome paraneoplasica|raro|apresentacao incomum/i.test(normExp)) {
    score += 2;
  }
  if (eLen < 450 && !/\b(mg\/dl|tac|rmn|biopsia)\b/i.test(e) && /qual dos seguintes e o (organismo|diagnostico|agente)|patognomonico|mais comum/i.test(e)) {
    score -= 3;
  }

  if (score >= 6) return 'difícil';
  if (score <= 1) return 'fácil';
  return 'média';
}

// 2. Mapa de Recategorizações Clínicas Pontuais Identificadas
const recatTargets = {
  'PNA2023-053': { area: 'Psiquiatria', subarea: 'Anorexia e Bulimia Nervosa' },
  'SIM2023-01-008': { area: 'Ginecologia e Obstetrícia', subarea: 'Infeções na Gravidez (TORCH, EGB, ITU na Gestação)' },
  'SIM2023-01-044': { area: 'Ginecologia e Obstetrícia', subarea: 'Amenorreia, SOP e Infertilidade Conjugal' },
  'SIM2023-01-079': { area: 'Ortopedia', subarea: 'Fraturas e Luxações dos Membros Superiores e Inferiores' },
  'SIM2023-02-027': { area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Apendicite Aguda, Oclusão Intestinal e Abdómen Agudo' },
  'SIM2023-03-048': { area: 'Infecciologia e Microbiologia', subarea: 'Critérios Diagnósticos de Sepsis e Abordagem Inicial na Primeira Hora' },
  'SIM2023-05-070': { area: 'Endocrinologia', subarea: 'Síndromes de Neoplasia Endócrina Múltipla (NEM)' },
  'SIM2023-05-129': { area: 'Ortopedia', subarea: 'Fraturas e Luxações dos Membros Superiores e Inferiores' },
  'SIM2023-06-051': { area: 'Hematologia', subarea: 'Hemoglobinopatias, Esferocitose e Hemólise Autoimune' },
  'SIM2023-08-045': { area: 'Endocrinologia', subarea: 'Síndromes de Neoplasia Endócrina Múltipla (NEM)' },
  'SIM2023-08-058': { area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Úlcera Péptica, Infeção por H. Pylori e HDA' },
  'SIM2023-08-115': { area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  'SIM2023-09-052': { area: 'Ginecologia e Obstetrícia', subarea: 'Amenorreia, SOP e Infertilidade Conjugal' },
  'SIM2023-09-060': { area: 'Neurologia e Neurocirurgia', subarea: 'Demência e Doença de Alzheimer' },
  'SIM2023-09-142': { area: 'Psiquiatria', subarea: 'TOC e Perturbação de Stress Pós-Traumático' },
  'SIM2023-11-046': { area: 'Infecciologia e Microbiologia', subarea: 'Infeções por Vírus Herpes, Citomegalovírus e Epstein-Barr (EBV)' },
  'SIM2023-11-127': { area: 'Ginecologia e Obstetrícia', subarea: 'Consultas Pré-Natais, Rastreios e Diagnóstico Pré-Natal' },
  'SIM2023-11-134': { area: 'Psiquiatria', subarea: 'TOC e Perturbação de Stress Pós-Traumático' },
  'SIM2023-13-111': { area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  'SIM2023-16-145': { area: 'Ginecologia e Obstetrícia', subarea: 'Amenorreia, SOP e Infertilidade Conjugal' },
  'SIM2023-17-059': { area: 'Neurologia e Neurocirurgia', subarea: 'Acidente Vascular Cerebral Isquémico e Hemorrágico' },
  'SIM2023-19-005': { area: 'Ortopedia', subarea: 'Fraturas e Luxações dos Membros Superiores e Inferiores' },
  'SIM2023-19-059': { area: 'Oftalmologia', subarea: 'Diagnóstico Diferencial do Olho Vermelho (Conjuntivites, Uveítes, Glaucoma Agudo)' },
  'SIM2023-19-077': { area: 'Reumatologia', subarea: 'Artrite Reumatóide' },
  'SIM2023-20-003': { area: 'Endocrinologia', subarea: 'Distúrbios das Glândulas Adrenais (Córtex e Medula)' },
  'SIM2023-24-109': { area: 'Infecciologia e Microbiologia', subarea: 'Critérios Diagnósticos de Sepsis e Abordagem Inicial na Primeira Hora' },
  'SIM2023-25-125': { area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  'SIM2023-25-130': { area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Cancro Colorretal, Cancro Gástrico e Hepatobiliopancreático' },
  'SIM2023-26-007': { area: 'Endocrinologia', subarea: 'Distúrbios das Glândulas Adrenais (Córtex e Medula)' },
  'SIM2023-26-015': { area: 'Psiquiatria', subarea: 'Esquizofrenia e Outras Psicoses / Antipsicóticos' },
  'SIM2023-26-059': { area: 'Ortopedia', subarea: 'Fraturas e Luxações dos Membros Superiores e Inferiores' },
  'SIM2023-26-067': { area: 'Nefrologia', subarea: 'Alterações do Sódio, Potássio e Volume Extracelular' },
  'SIM2023-26-120': { area: 'Hematologia', subarea: 'Medicina Transfusional e Reações Pós-Transfusionais' },
  'SIM2023-26-130': { area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  'SIM2023-29-132': { area: 'Psiquiatria', subarea: 'Anorexia e Bulimia Nervosa' }
};

// 3. Aplicar Atualizações
let recatCount = 0;
const diffStats = { 'fácil': 0, 'média': 0, 'difícil': 0 };

for (const q of questions) {
  // Atribuir nível de dificuldade
  const diff = classifyDifficulty(q);
  q.nivel_de_dificuldade = diff;
  diffStats[diff]++;

  // Atribuir recategorização se listado
  if (recatTargets[q.id]) {
    const target = recatTargets[q.id];
    q.area = target.area;
    q.subarea = target.subarea;
    recatCount++;
  }
}

// Salvar banco atualizado
fs.writeFileSync(dbPath, JSON.stringify(questions, null, 2), 'utf8');

console.log('✅ Banco de questões atualizado com sucesso!');
console.log('Total de questões processadas:', questions.length);
console.log('Recategorizações de área/subárea aplicadas:', recatCount);
console.log('Distribuição final de dificuldade:', diffStats);
console.log('Percentuais:');
console.log('  Fácil:   ', diffStats['fácil'], `(${Math.round(diffStats['fácil'] / questions.length * 100)}%)`);
console.log('  Média:   ', diffStats['média'], `(${Math.round(diffStats['média'] / questions.length * 100)}%)`);
console.log('  Difícil: ', diffStats['difícil'], `(${Math.round(diffStats['difícil'] / questions.length * 100)}%)`);
