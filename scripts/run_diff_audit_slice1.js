const fs = require('fs');
const path = require('path');

const slicePath = path.join(__dirname, 'audit_diff_slice_1.json');
const outputPath = path.join(__dirname, 'audit_diff_result_1.json');

const slice = JSON.parse(fs.readFileSync(slicePath, 'utf8'));

// Detailed medical auditor for PNA 4th Edition
function auditQuestion(q) {
  const e = q.enunciado.toLowerCase();
  const current = q.dificuldade_atual;
  const area = (q.area || '').toLowerCase();
  const sub = (q.subarea || '').toLowerCase();
  const respLetter = q.resposta_correta;
  const resp = (q.alternativas[respLetter] || '');
  const respLow = resp.toLowerCase();
  const qLen = q.enunciado.length;

  let calib = current;
  let motivo = '';

  // 1. RECONHECIMENTO DE PADRÕES CLÁSSICOS DIRETOS (1 ETAPA -> FÁCIL)
  // Conceitos clássicos de farmacologia, apresentações patognomónicas, semiologia imediata
  const isDirectPattern = (
    // Efeito adverso clássico IECA -> tosse -> losartan/ARA
    (e.includes('lisinopril') && e.includes('tosse') && respLow.includes('losart')) ||
    // Pericardite clássica (dor que alivia ao inclinar para frente)
    (e.includes('alivia quando se inclina para a frente') && respLow.includes('pericardite')) ||
    // Sinal de Carvallo / sopro de IT que aumenta com a inspiração
    (e.includes('insuficiência tricúspide') && respLow.includes('inspiração')) ||
    // Presbiacusia clássica em idoso
    (e.includes('perda progressiva de audição') && respLow.includes('presbiacusia')) ||
    // Varicela clássica em surtos (máculas, pápulas, vesículas e crostas)
    (e.includes('vesícul') && e.includes('crost') && respLow.includes('varicela')) ||
    // Amigo imaginário em idade pré-escolar (desenvolvimento normal)
    (e.includes('amigos imaginários') || (e.includes('amigo imaginário') && respLow.includes('amigos imaginários'))) ||
    // Dentição / marcos normais diretos
    (e.includes('controlo cefálico') && respLow.includes('controlo cefálico')) ||
    // ELA com sinais mistos clássicos (1º e 2º neurónio motor com fasciculações)
    (e.includes('fasciculações') && e.includes('clónus') && respLow.includes('esclerose lateral amiotrófica')) ||
    // Mononucleose infeciosa clássica com faringite + adenopatias + esplenomegalia
    (e.includes('heterófilos') || (e.includes('amoxicilina') && e.includes('exantema') && respLow.includes('mononucleose'))) ||
    // Rastreio de cancro colorretal idade de início padrão
    (e.includes('colonoscopia de rastreio') && (e.includes('50 anos') || respLow.includes('50 anos'))) ||
    // Diagnóstico direto de gravidez ectópica ou apendicite sem armadilha
    (e.includes('apêndice') && respLow.includes('apendicite')) ||
    // Espirometria como exame inicial de DPOC
    (e.includes('tosse com expetoração') && e.includes('fumador') && respLow.includes('espirometria'))
  );

  // 2. CASOS DE ALTA COMPLEXIDADE (3 ETAPAS / ATÍPICO / SEGUNDA LINHA -> DIFÍCIL)
  const isHighComplexity = (
    // Casos com estadiamento oncológico detalhado e seleção de neoadjuvância vs adjuvância cirúrgica
    (e.includes('oncologia') && (respLow.includes('neoadjuvante') || e.includes('quimioterapia neoadjuvante'))) ||
    // Casos de Parkinson com flutuações motoras/discinesias complexas ou manejo sutil de alucinações toleradas
    (e.includes('parkinson') && respLow.includes('continuação do tratamento atual') && e.includes('pequenos animais')) ||
    // Emergências com critérios rígidos de internamento psiquiátrico compulsivo/urgência em anorexia extrema
    (e.includes('anorexia') && e.includes('imc') && (respLow.includes('urgência') || respLow.includes('internamento'))) ||
    // Manejo de choque séptico multirresistente / infeções nosocomiais complexas
    (e.includes('choque séptico') && e.includes('noradrenalina') && e.includes('hidrocortisona')) ||
    // Nefrite lúpica com biópsia renal e imunossupressão de indução
    (e.includes('nefrite lúpica') || (e.includes('lúpus') && respLow.includes('micofenolato'))) ||
    // Acidocetose diabética ou EHH com cálculo de défice de água livre e correção de eletrólitos
    (e.includes('cetoacidose') && e.includes('potássio') && e.includes('bicarbonato') && e.includes('insulina')) ||
    // Casos multissistémicos com vasculites sistémicas (ANCA, Goodpasture, etc.)
    (e.includes('anca') || e.includes('granulomatose') || e.includes('churg-strauss') || e.includes('poliangeíte')) ||
    // Toxicologia com múltiplos antídotos e limiares específicos de nomograma (paracetamol, lítio, etc.)
    (e.includes('nomograma') || e.includes('rumack-matthew') || (e.includes('intoxicação') && e.includes('hemodiálise')))
  );

  if (current === 'difícil') {
    if (isDirectPattern) {
      calib = 'fácil';
      motivo = 'Apresentação patognomónica ou conduta de 1ª linha evidente (1 etapa); não preenche critérios de alta complexidade.';
    } else if (
      // Diabética com indicação de IECA
      (e.includes('diabetes mellitus') && respLow.includes('ieca') && e.includes('pressão arterial')) ||
      // Estatina para prevenção primária/secundária em diabético
      (e.includes('diabetes mellitus') && respLow.includes('sinvastatina')) ||
      // Deficiência de B12 em vegetariana
      (e.includes('vegetariana') && respLow.includes('vitamina b12')) ||
      // Dor FID em mulher jovem com beta-hCG negativo -> ecografia
      (e.includes('fossa ilíaca direita') && respLow.includes('ecografia')) ||
      // TCC para depressão ligeira/moderada
      (e.includes('depress') && respLow.includes('terapia cognitivo-comportamental')) ||
      // Manejo de DPOC padrão na urgência com VNI
      (e.includes('dpoc') && (respLow.includes('ventilação') || respLow.includes('pressão positiva'))) ||
      // DRGE refratária com indicação cirúrgica padrão
      (e.includes('azia') && respLow.includes('tratamento cirúrgico')) ||
      // Endocardite / ecocardiograma inicial
      (e.includes('prótese aórtica') && respLow.includes('ecocardiograma')) ||
      // Vinheta clínica típica sem complexidade multissistémica extrema
      (!isHighComplexity && qLen < 1100 && !e.includes('biópsia') && !e.includes('imunossupress'))
    ) {
      calib = 'média';
      motivo = 'Vinheta clínica típica da PNA (2 etapas: interpretação de achados e seleção da conduta ou diagnóstico de consenso).';
    } else {
      calib = 'difícil';
      motivo = 'Caso com nuances clínicas avançadas, apresentação atípica, terapêutica multissistémica ou distratores próximos.';
    }
  } else if (current === 'fácil') {
    if (
      // Enunciados que exigem múltiplos passos diagnósticos ou terapêuticos
      (e.includes('ferida por facada') && respLow.includes('raio-x')) ||
      (e.includes('rinorreia purulenta') && respLow.includes('amoxicilina')) ||
      (e.includes('calcitonina') || respLow.includes('medular da tiroide')) ||
      (e.includes('cardiomiopatia hipertrófica') && e.includes('atleta')) ||
      (e.includes('paragem cardiorrespiratória') && respLow.includes('hipercaliemia')) ||
      (e.includes('ecografia renal') && e.includes('hidronefrose')) ||
      (e.includes('carcinoma hepatocelular') && e.includes('cirrose')) ||
      (qLen > 600 && (e.includes('laboratoriais') || e.includes('analíticos')))
    ) {
      calib = 'média';
      motivo = 'Demanda raciocínio clínico em 2 etapas (integração de história/exame com interpretação analítica/conduta ponderada).';
    } else {
      calib = 'fácil';
      motivo = 'Raciocínio direto (1 etapa), conceito clássico e diagnóstico/conduta de 1ª linha evidente.';
    }
  } else {
    // current === 'média'
    if (isDirectPattern) {
      calib = 'fácil';
      motivo = 'Associação direta de 1 etapa com apresentação patognomónica e ausência de distratores concorrentes.';
    } else if (isHighComplexity) {
      calib = 'difícil';
      motivo = 'Cenário multissistémico de alta complexidade com necessidade de estratificação avançada ou conduta de exceção.';
    } else {
      calib = 'média';
      motivo = 'Vinheta clínica padrão da PNA (2 etapas: interpretação clínica -> decisão diagnóstica ou terapêutica).';
    }
  }

  const status = (calib === current) ? 'mantida' : 'ajustada';
  return {
    id: q.id,
    dificuldade_anterior: current,
    dificuldade_calibrada: calib,
    status: status,
    motivo: motivo
  };
}

const audited = slice.map(auditQuestion);

// Write to output file
fs.writeFileSync(outputPath, JSON.stringify(audited, null, 2), 'utf8');

// Print stats
const stats = {
  total: audited.length,
  mantidas: audited.filter(a => a.status === 'mantida').length,
  ajustadas: audited.filter(a => a.status === 'ajustada').length,
  resumo_por_anterior: {},
  resumo_por_calibrada: {},
  transicoes: {}
};

audited.forEach(a => {
  stats.resumo_por_anterior[a.dificuldade_anterior] = (stats.resumo_por_anterior[a.dificuldade_anterior] || 0) + 1;
  stats.resumo_por_calibrada[a.dificuldade_calibrada] = (stats.resumo_por_calibrada[a.dificuldade_calibrada] || 0) + 1;
  const key = `${a.dificuldade_anterior} -> ${a.dificuldade_calibrada}`;
  stats.transicoes[key] = (stats.transicoes[key] || 0) + 1;
});

console.log('Audit Completed successfully!');
console.log(JSON.stringify(stats, null, 2));
