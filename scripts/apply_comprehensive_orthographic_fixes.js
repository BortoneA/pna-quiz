const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const qs = dbData.questoes;

console.log('=== APLICAÇÃO DAS CORREÇÕES ORTOGRÁFICAS E LINGUÍSTICAS DOS 5 AGENTES ===\n');

let totalFixed = 0;
let typosFixed = 0;
let duplicatesFixed = 0;
let spacingFixed = 0;
let ocrFixed = 0;

function cleanEnunciado(text, idx, id) {
  if (!text) return text;
  let t = text;
  const initial = t;

  // 1. Correções de duplicatas reais identificadas pelos subagentes
  t = t.replace(/\bque\s+que\b/gi, 'que');
  t = t.replace(/\buma\s+uma\b/gi, 'uma');
  t = t.replace(/\bquando\s+quando\b/gi, 'quando');
  t = t.replace(/\bcom\s+com\b/gi, 'com');
  t = t.replace(/\bdo\s+do\b/gi, 'do');
  t = t.replace(/\be\s+e\b/gi, 'e');
  t = t.replace(/\bse\s+se\s+se\b/gi, 'se');
  t = t.replace(/\bconfirma-se\s+se\b/gi, 'confirma-se');
  t = t.replace(/\bMulher\s+de\s+de\b/gi, 'Mulher de');
  t = t.replace(/\bsubmetida\s+a\s+submetida\s+a\b/gi, 'submetida a');
  t = t.replace(/\bser\s+o\s+o\b/gi, 'ser o');

  // 2. Correções de palavras com falta de acento ou erros ortográficos específicos
  t = t.replace(/\bestvel\b/gi, (m) => m[0] === 'E' ? 'Estável' : 'estável');
  t = t.replace(/\binstvel\b/gi, (m) => m[0] === 'I' ? 'Instável' : 'instável');
  t = t.replace(/\bpalpavel\b/gi, 'palpável');
  t = t.replace(/\bperceptivel\b/gi, 'perceptível');
  t = t.replace(/\bestgio\b/gi, (m) => m[0] === 'E' ? 'Estágio' : 'estágio');
  t = t.replace(/\bdiagnostico\b/g, 'diagnóstico');
  t = t.replace(/\bDiagnostico\b/g, 'Diagnóstico');
  t = t.replace(/\bdiagnosticos\b/g, 'diagnósticos');
  t = t.replace(/\bDiagnosticos\b/g, 'Diagnósticos');
  t = t.replace(/\bmedico\b/g, 'médico');
  t = t.replace(/\bMedico\b/g, 'Médico');
  t = t.replace(/\bmedicos\b/g, 'médicos');
  t = t.replace(/\bMedicos\b/g, 'Médicos');
  t = t.replace(/\bmedico-cirurgic/gi, (m) => m[0] === 'M' ? 'Médico-cirúrgic' : 'médico-cirúrgic');
  t = t.replace(/\bclinico\b/g, 'clínico');
  t = t.replace(/\bClinico\b/g, 'Clínico');
  t = t.replace(/\bclinica\b/g, 'clínica');
  t = t.replace(/\bClinica\b/g, 'Clínica');
  t = t.replace(/\bclinico-patol/gi, (m) => m[0] === 'C' ? 'Clínico-patol' : 'clínico-patol');
  t = t.replace(/\bperiodo\b/g, 'período');
  t = t.replace(/\bPeriodo\b/g, 'Período');
  t = t.replace(/\btambem\b/g, 'também');
  t = t.replace(/\bTambem\b/g, 'Também');
  t = t.replace(/\bapos\b/g, 'após');
  t = t.replace(/\bApos\b/g, 'Após');
  t = t.replace(/\bgravida\b/g, 'grávida');
  t = t.replace(/\bGravida\b/g, 'Grávida');
  t = t.replace(/\bFrequencia\b/g, 'Frequência');
  t = t.replace(/\bfrequencia\b/g, 'frequência');
  t = t.replace(/\bconteudo\b/g, 'conteúdo');
  t = t.replace(/\bConteudo\b/g, 'Conteúdo');
  t = t.replace(/\btóracica\b/gi, 'torácica');
  t = t.replace(/\batrófia\b/gi, 'atrofia');

  // 3. Typos específicos catalogados
  t = t.replace(/\bintracapósular\b/gi, 'intracapsular');
  t = t.replace(/\bparalia\b/gi, 'paralisia');
  t = t.replace(/\bconfimar\b/gi, 'confirmar');
  t = t.replace(/\bmúrmurio\b/gi, 'murmúrio');
  t = t.replace(/\bconsitui\b/gi, 'constitui');
  t = t.replace(/\brefereiu\b/gi, 'referiu');
  t = t.replace(/\bfllutuação\b/gi, 'flutuação');
  t = t.replace(/\bparàmetros\b/gi, 'parâmetros');
  t = t.replace(/\b\?-fetoproteína\b/gi, 'alfa-fetoproteína');
  t = t.replace(/\bSoro\s+-glutamil\s+transferase\b/gi, 'Soro gama-glutamil transferase');
  t = t.replace(/\bsaíde de ar\b/gi, 'saída de ar');
  t = t.replace(/\bvasomotorora\b/gi, 'vasomotora');
  t = t.replace(/\bespeculo\b/gi, 'espéculo');
  t = t.replace(/\bDuante\b/g, 'Durante');
  t = t.replace(/\bginecologica-obstétrica\b/gi, 'ginecológica-obstétrica');
  t = t.replace(/\bcom hipomimica\b/gi, 'com hipomimia');
  t = t.replace(/\bdesta doente\?\s*$/i, (m) => idx === 3750 ? 'deste doente?' : m);
  t = t.replace(/\bum kilo de he\b/gi, 'um quilo de heroína');
  t = t.replace(/S1e S2/g, 'S1 e S2');

  // 4. Parênteses e OCR específicos
  if (id === 'SIM2023-26-085' && t.includes('deterioração da função renal (o último') && !t.includes('1,73 m2)')) {
    t = t.replace('1,73 m2. Tem', '1,73 m2). Tem');
  }
  if (id === 'SIM2023-27-092' && t.includes('intraventricular). Insuficiência')) {
    t = t.replace('intraventricular). Insuficiência', 'intraventricular. Insuficiência');
  }
  if (id === 'SIM2023-17-042' && t.includes('(AST/ALT 62/55 (U/L).')) {
    t = t.replace('(AST/ALT 62/55 (U/L).', '(AST/ALT 62/55 U/L).');
  }
  if (id === 'PNA2019-080' && t.includes('-hCG) é 1500')) {
    t = t.replace(/12,4\s+-hCG\)\s+é\s+1500/g, '12,4 g/dL e β-hCG é 1500 mUI/mL.');
  }

  // 5. Espaçamento após hífen em ênclises/compostos
  t = t.replace(/([\p{L}])-\s+([\p{L}])/gu, '$1-$2');

  // 6. Espaçamento indevido antes de pontuação
  t = t.replace(/\s+([,;\.\?!])/g, '$1');
  t = t.replace(/\.\s+\./g, '..');
  t = t.replace(/,\s+,/g, ',');
  t = t.replace(/\?\.+/g, '?');

  if (t !== initial) {
    totalFixed++;
  }

  return t;
}

// Executar em todos os 5.073 enunciados
for (let i = 0; i < qs.length; i++) {
  const q = qs[i];
  const oldEnunciado = q.enunciado;
  q.enunciado = cleanEnunciado(q.enunciado, i, q.id);
  
  // Limpar também alternativas se houver resíduos de página
  if (q.alternativas) {
    for (const key of ['A', 'B', 'C', 'D', 'E']) {
      if (q.alternativas[key]) {
        q.alternativas[key] = q.alternativas[key]
          .replace(/\s*Pág\.\s*\d+\s*$/i, '')
          .replace(/\s*#\s*Page\s*\d*\s*$/i, '')
          .replace(/\s+([,;\.\?!])/g, '$1')
          .trim();
      }
    }
  }
}

fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf8');

console.log(`Auditoria e Higienização Ortográfica Concluída com Sucesso!`);
console.log(`Total de questões polidas/corrigidas: ${totalFixed}`);
console.log(`Banco atualizado: ${dbPath}`);
