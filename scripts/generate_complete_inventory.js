const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const qs = Array.isArray(dbData) ? dbData : dbData.questoes;

const inventory = {};
let totalQuestions = qs.length;

for (const q of qs) {
  const area = q.area || 'Sem Área';
  const subarea = q.subarea || 'Sem Subárea';

  if (!inventory[area]) {
    inventory[area] = {
      total: 0,
      subareas: {}
    };
  }

  inventory[area].total++;
  inventory[area].subareas[subarea] = (inventory[area].subareas[subarea] || 0) + 1;
}

// Ordenar áreas por total descrescente
const sortedAreas = Object.keys(inventory).sort((a, b) => inventory[b].total - inventory[a].total);

const output = {
  totalQuestoes: totalQuestions,
  totalAreas: sortedAreas.length,
  areas: {}
};

for (const area of sortedAreas) {
  const areaData = inventory[area];
  const sortedSubareas = Object.entries(areaData.subareas).sort((a, b) => b[1] - a[1]);
  
  output.areas[area] = {
    total: areaData.total,
    porcentagem: ((areaData.total / totalQuestions) * 100).toFixed(2) + '%',
    totalSubareas: sortedSubareas.length,
    subareas: Object.fromEntries(sortedSubareas)
  };
}

const outJsonPath = path.join(__dirname, 'levantamento_completo_questoes.json');
fs.writeFileSync(outJsonPath, JSON.stringify(output, null, 2), 'utf8');

console.log(`Levantamento completo gerado com sucesso em: ${outJsonPath}`);
console.log(`Total de Questões: ${totalQuestions} distribuídas em ${sortedAreas.length} grandes áreas.`);
for (const area of sortedAreas) {
  console.log(`- ${area}: ${inventory[area].total} questões (${output.areas[area].porcentagem}) em ${output.areas[area].totalSubareas} subáreas`);
}
