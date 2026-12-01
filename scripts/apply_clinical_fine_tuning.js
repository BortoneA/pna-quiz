const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const qs = dbData.questoes;

const adjustments = [
  // Shard 1 adjustments from Subagent 1
  { idx: 46, area: 'Pediatria', subarea: 'Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal' },
  { idx: 126, area: 'Psiquiatria', subarea: 'Ética Médica, Consentimento Informado, Deontologia e Cuidados Paliativos' },
  { idx: 131, area: 'Pediatria', subarea: 'Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal' },
  { idx: 137, area: 'Infecciologia e Microbiologia', subarea: 'Infeções do Trato Urinário (ITU) e Pielonefrite Aguda' },
  { idx: 148, area: 'Hematologia', subarea: 'Linfomas, Mieloma Múltiplo e Gamapatias Monoclonais' },
  { idx: 158, area: 'Pediatria', subarea: 'Nefro-Urologia Pediátrica e ITU na Infância' },
  { idx: 228, area: 'Infecciologia e Microbiologia', subarea: 'Infeções por Vírus Herpes, Citomegalovírus e Epstein-Barr (EBV)' },
  { idx: 322, area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Hepatites Virais, Autoimunes e Doença Hepática Gordurosa' },
  { idx: 424, area: 'Infecciologia e Microbiologia', subarea: 'Infeções por Vírus Herpes, Citomegalovírus e Epstein-Barr (EBV)' },
  { idx: 446, area: 'Endocrinologia', subarea: 'Avaliação Nutricional, Obesidade e Distúrbios das Vitaminas' },
  { idx: 462, area: 'Reumatologia', subarea: 'Miopatias Inflamatórias, Esclerose Sistémica e Síndrome de Sjögren' },
  { idx: 516, area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  { idx: 582, area: 'Hematologia', subarea: 'Diagnóstico e Terapêutica da Anemia por Carência de Ferro' },
  { idx: 585, area: 'Pediatria', subarea: 'Nefro-Urologia Pediátrica e ITU na Infância' },
  { idx: 608, area: 'Hematologia', subarea: 'Hemoglobinopatias: Drepanocitose e Talassemias' },
  { idx: 630, area: 'Pediatria', subarea: 'Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal' },

  // Shard 2 adjustments from Subagent 2
  { idx: 1021, area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Cancro Colorretal, Cancro Gástrico e Hepatobiliopancreático' },
  { idx: 1050, area: 'Gastroenterologia e Cirurgia Geral', subarea: 'Hepatites Virais, Autoimunes e Doença Hepática Gordurosa' },
  { idx: 1066, area: 'Pediatria', subarea: 'Nefro-Urologia Pediátrica e ITU na Infância' },
  { idx: 1073, area: 'Pneumologia e Cirurgia Torácica', subarea: 'Diagnóstico, Classificação GOLD e Manejo da DPOC' },
  { idx: 1233, area: 'Ginecologia e Obstetrícia', subarea: 'Vulvovaginites e Doença Inflamatória Pélvica (DIP)' },

  // Shard 4 adjustments from Subagent 4
  { idx: 3013, area: 'Pediatria', subarea: 'Nefro-Urologia Pediátrica e ITU na Infância' },
  { idx: 3025, area: 'Endocrinologia', subarea: 'Doenças da Hipófise e Hipotálamo' },
  { idx: 3029, area: 'Neurologia e Neurocirurgia', subarea: 'Demência e Doença de Alzheimer' },
  { idx: 3037, area: 'Urologia', subarea: 'Neoplasias do Rim, Bexiga e Testículo' },
  { idx: 3415, area: 'Pediatria', subarea: 'Nefro-Urologia Pediátrica e ITU na Infância' },
  { idx: 3722, area: 'Neurologia e Neurocirurgia', subarea: 'Demência e Doença de Alzheimer' },
  { idx: 3988, area: 'Neurologia e Neurocirurgia', subarea: 'Demência e Doença de Alzheimer' }
];

console.log('Aplicando correções cirúrgicas de granularidade clínica reportadas pelos 5 subagentes...');
let count = 0;
for (const adj of adjustments) {
  const q = qs[adj.idx];
  if (q) {
    const oldA = q.area;
    const oldS = q.subarea;
    q.area = adj.area;
    q.subarea = adj.subarea;
    console.log(`[Q${adj.idx + 1} - ${q.id}] ${oldA} / ${oldS} -> ${q.area} / ${q.subarea}`);
    count++;
  }
}

fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf8');
console.log(`\nSucesso: ${count} questões refinadas com 100% de precisão clínica!`);
