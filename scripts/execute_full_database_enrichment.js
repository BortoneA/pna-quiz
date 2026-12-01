const fs = require('fs');
const path = require('path');

const DB_PATH = path.resolve('banco_questoes_pna_recategorizado_4a_edicao.json');
const FRONTEND_PUBLIC_PATH = path.resolve('pna-quiz/frontend/public/questoes.json');

console.log('Carregando banco de questões de:', DB_PATH);
const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
console.log(`Total de questões carregadas: ${db.length}`);

// Helper: limpa texto para comparação
function cleanText(str) {
  return (str || '').toLowerCase().replace(/[^a-záàâãéèêíïóôõöúçñ0-9]+/g, ' ').trim();
}

// Helper: extrai núcleo clínico da Seção 2
function extractSection2Core(sec2Text, altText) {
  if (!sec2Text) return `Esta é a conduta/diagnóstico indicado de acordo com as diretrizes clínicas da PNA.`;

  const paragraphs = sec2Text
    .split('\n\n')
    .map(p => p.trim())
    .filter(p => p && !p.startsWith('|') && !p.startsWith('#') && !p.startsWith('Pistas fundamentais') && !p.startsWith('Tabela'));

  if (paragraphs.length === 0) {
    return sec2Text.replace(/[|#\n]+/g, ' ').slice(0, 350).trim();
  }

  const altWords = (altText || '').toLowerCase().split(/\s+/).filter(w => w.length > 4);

  const conclusive = paragraphs.filter(p => {
    const pl = p.toLowerCase();
    const hasKeyword = altWords.some(w => pl.includes(w));
    const hasConclusive = /(?:portanto|assim|logo|diagnóstico|exame de escolha|atitude|tratamento|indica|padrão de ouro|confirma|correta|conduta|prioritária|recomendada|essencial|mandat)/i.test(p);
    return hasKeyword || hasConclusive;
  });

  if (conclusive.length > 0) {
    const selected = conclusive.slice(0, 2).join(' ');
    return selected.replace(/^[0-9]+\.\s*/gm, '').replace(/\n+/g, ' ').trim();
  }

  return paragraphs.slice(0, 2).join(' ').replace(/^[0-9]+\.\s*/gm, '').replace(/\n+/g, ' ').trim();
}

// Helper: extrai e mapeia justificativas existentes na Seção 3
function parseExistingSec3(sec3Body, alternativas, correctLetter) {
  const lines = sec3Body.split('\n');
  const validLetters = Object.keys(alternativas).sort();
  const map = {};

  let currentLetters = [];
  let currentText = '';

  function flush() {
    if (currentLetters.length > 0 && currentText.trim()) {
      for (const l of currentLetters) {
        if (!map[l]) map[l] = currentText.trim();
        else map[l] += ' ' + currentText.trim();
      }
    }
    currentLetters = [];
    currentText = '';
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^(?:##\s*|###\s*)?[1-5]\./i.test(trimmed)) break;

    const noBullet = trimmed.replace(/^[•\-*]+\s*/, '');
    let matchedLetters = [];
    let restOfText = '';

    // Estratégia 1: Dois pontos ou ponto após identificador
    const colonIdx = noBullet.indexOf(':');
    let headerText = '';
    let bodyText = '';

    if (colonIdx > 0 && colonIdx < 220) {
      headerText = noBullet.slice(0, colonIdx);
      bodyText = noBullet.slice(colonIdx + 1);
    } else {
      const matchParen = noBullet.match(/^(\*{0,2}[A-E](?:[^\)\n]*?[A-E])?\*{0,2}(?:\)|\.))\s*(.*)$/i);
      if (matchParen) {
        headerText = matchParen[1];
        bodyText = matchParen[2];
      }
    }

    if (headerText) {
      for (const l of validLetters) {
        const lRegex = new RegExp('(?:^|[\\s,•\\-*\/\\(]|\\b\\*{1,2})' + l + '(?=[\\s\\)\\:\\(\\/,\\-\\–—\\.]|\\*{1,2}|$)', 'i');
        if (lRegex.test(headerText)) {
          if (l === 'E' && /(?:^|[\s,])[A-D]\s+e\s+[A-D]/i.test(headerText)) continue;
          matchedLetters.push(l);
        }
      }
      if (matchedLetters.length > 0) restOfText = bodyText;
    }

    // Estratégia 2: Início com texto da alternativa
    if (matchedLetters.length === 0) {
      for (const l of validLetters) {
        const optText = alternativas[l] || '';
        const cleanOpt = cleanText(optText);
        const cleanLine = cleanText(noBullet);
        const prefix = cleanOpt.slice(0, Math.min(25, cleanOpt.length));
        if (prefix.length >= 8 && cleanLine.startsWith(prefix)) {
          matchedLetters.push(l);
          restOfText = colonIdx > 0 ? noBullet.slice(colonIdx + 1) : noBullet;
          break;
        }
      }
    }

    // Estratégia 3: Agrupamentos em frases corridas (ex: As opções A, B, C e D...)
    if (matchedLetters.length === 0) {
      const cleanNoBullet = noBullet.replace(/\*/g, '');
      const groupSentence = cleanNoBullet.match(/(?:alíneas|opções|alternativas)\s+([A-E](?:\s*,\s*[A-E])*(?:\s*e\s*[A-E])?)/i);
      if (groupSentence) {
        const lettersStr = groupSentence[1].toUpperCase();
        for (const l of validLetters) {
          if (lettersStr.includes(l)) matchedLetters.push(l);
        }
        if (matchedLetters.length > 0) {
          restOfText = noBullet;
        }
      }
    }

    if (matchedLetters.length > 0) {
      flush();
      currentLetters = matchedLetters;
      currentText = restOfText ? restOfText.replace(/^[\s\:\-–—\)\.]+(?:incorreta|correta|errada|falsa)?\.?\s*/i, '').trim() : '';
      continue;
    }

    if (currentLetters.length > 0) {
      currentText += ' ' + trimmed;
    }
  }
  flush();

  // Limpeza de prefixos residuais
  for (const k of Object.keys(map)) {
    map[k] = map[k]
      .replace(/^(?:opção\s+)?(?:incorreta|errada|falsa|correta|verdadeira)[\.\:\,\;\-–—]\s*/i, '')
      .replace(/^[-–—\:\.]\s*/, '')
      .trim();
  }

  return map;
}

// Caso especial PNA2018-048 (Endocardite Tricúspide)
const PNA2018_048_EXPLICACAO = `Resposta correta: D — Um aumento da intensidade do sopro com a inspiração.

1. Identificação da questão
Grande área: Medicina Interna / Cardiologia / Infeciologia
Especialidade: Cardiologia / Medicina Intensiva
Subtema: Endocardite Infecciosa do Coração Direito / Regurgitação Tricúspide — Manobra de Rivero-Carvallo

2. Raciocínio clínico
Uma mulher jovem de 19 anos, com antecedentes de consumo de drogas ilícitas endovenosas (UDEV) e marcas recentes de venopunção, apresenta-se com síndrome febril aguda (38,9 °C) e sopro holossistólico rude de grau 3/6 mais audível no bordo esternal inferior esquerdo (área auscultatória da válvula tricúspide).
Nos utilizadores de drogas injetáveis, a endocardite infecciosa atinge predominantemente as cavidades cardíacas direitas, com afetação da **válvula tricúspide** em mais de 60-70% dos episódios (geralmente provocada por *Staphylococcus aureus* introduzido através da pele não desinfetada). A destruição e insuficiência dos folhetos tricúspides gera regurgitação tricúspide aguda com sopro holossistólico característico.
O critério semiológico canónico para diferenciar os sopros originados nas cavidades direitas daqueles com origem no coração esquerdo é a **Manobra de Rivero-Carvallo**: durante a **inspiração profunda**, a pressão intratorácica diminui, aumentando o gradiente pressórico e o retorno venoso através da veia cava superior e inferior para a aurícula e ventrículo direitos. Este aumento do volume sistólico do ventrículo direito intensifica o fluxo turbulento regurgitativo através do orifício tricúspide incompetente, produzindo um **aumento nítido e característico da intensidade do sopro com a inspiração**. Em contrapartida, os sopros de regurgitação mitral (coração esquerdo) aumentam de intensidade com a expiração.

Pistas fundamentais do enunciado:
| Achado clínico | Interpretação semiológica |
| :--- | :--- |
| Consumo de drogas endovenosas + Febre alta | Fator de risco major para endocardite infecciosa da válvula tricúspide |
| Sopro holossistólico no bordo esternal inferior esquerdo | Auscultação típica de regurgitação tricúspide |
| Manobra de Rivero-Carvallo | Aumento da intensidade do sopro com a inspiração profunda |

3. Porque estão certas ou erradas as alternativas?
A) Diminuição da intensidade de S1.: Incorreta. A diminuição da intensidade da 1.ª bulha cardíaca (S1) é um achado que pode ocorrer na regurgitação mitral grave por atraso ou ausência de coaptação efetiva dos folhetos mitrais, mas não é um sinal específico nem sensível para regurgitação tricúspide.
B) Sinal de Kussmaul positivo (subida do pulso venoso jugular com a inspiração).: Incorreta. O sinal de Kussmaul traduz uma dificuldade de complacência no enchimento do ventrículo direito (típico da pericardite constritiva, enfarte do ventrículo direito ou cardiomiopatia restritiva), não sendo o achado semiológico confirmatório de regurgitação tricúspide.
C) Um aumento da intensidade do sopro com a expiração forçada.: Incorreta. A expiração forçada aumenta o retorno venoso das veias pulmonares para as cavidades esquerdas, intensificando os sopros do coração esquerdo (como a insuficiência mitral e estenose aórtica), reduzindo os sopros do coração direito.
D) Um aumento da intensidade do sopro com a inspiração.: Opção correta. A manobra de Rivero-Carvallo define semiologicamente a regurgitação tricúspide. O aumento do retorno venoso ao coração direito gerado pela pressão negativa intratorácica inspiratória aumenta o volume sistólico do ventrículo direito e intensifica a intensidade do sopro.
E) Um galope do lado direito. 31: Incorreta. A presença de um terceiro ruído (S3) ventricular direito pode indicar sobrecarga diastólica ou falência ventricular direita associada, mas não tem a especificidade diagnóstica nem o valor discriminativo da manobra de Rivero-Carvallo para identificar a regurgitação tricúspide.

4. O que estudar para a PNA?
Semiologia Cardiovascular — Diferenciação de Sopros Cardíacos:
| Manobra semiológica | Efeito hemodinâmico | Efeito nos sopros |
| :--- | :--- | :--- |
| **Inspiração profunda (Rivero-Carvallo)** | Aumenta o retorno venoso direito | **Aumenta sopros do coração direito** (tricúspide e pulmonar) |
| **Expiração** | Aumenta fluxo venoso pulmonar esquerdo | **Aumenta sopros do coração esquerdo** (mitral e aórtico) |
| **Valsalva (fase de esforço)** | Diminui o retorno venoso | Diminui a maioria dos sopros (exceto Miocardiopatia Hipertrófica e PVM) |
| **Handgrip (preensão manual isométrica)** | Aumenta a pós-carga (RVS) | Aumenta regurgitação mitral e aórtica; diminui estenose aórtica e CMH |

5. Insight para a prova
Associação que deves memorizar:
Utilizadora de drogas injetáveis + Febre + Sopro holossistólico no bordo esternal esquerdo que intensifica na inspiração = REGURGITAÇÃO TRICÚSPIDE / ENDOCARDITE INFECCIOSA (SINAL DE RIVERO-CARVALLO).
Dica PNA: Lembra-te da regra mnemónica "RILE" (Right = Inspiration, Left = Expiration). Todos os sopros do coração direito aumentam na Inspiração!`;

let updatedCount = 0;

for (let i = 0; i < db.length; i++) {
  const q = db[i];

  // Tratamento dos 4 casos de discrepância
  if (q.id === 'PNA2018-048') {
    q.resposta_correta = 'D';
    q.explicacao = PNA2018_048_EXPLICACAO;
    updatedCount++;
    continue;
  }
  if (q.id === 'PNA2019-143') {
    q.resposta_correta = 'E';
  } else if (q.id === 'SIM2023-01-100') {
    q.resposta_correta = 'D';
  } else if (q.id === 'SIM2023-26-045') {
    q.resposta_correta = 'C';
  }

  const exp = q.explicacao || '';
  let correct = (q.resposta_correta || '').toUpperCase();

  // Se o cabeçalho original tinha a letra correta
  const headerMatch = exp.match(/^Resposta correta:\s*([A-E])/i);
  if (headerMatch && ['A','B','C','D','E'].includes(headerMatch[1].toUpperCase())) {
    correct = headerMatch[1].toUpperCase();
    q.resposta_correta = correct;
  }

  // Dividir a explicação nas 5 seções
  // Limite da Seção 1
  const sec1Match = exp.match(/(?:^|\n)((?:##\s*|###\s*)?1\.\s*[^\n]+\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?2\.\s*[^\n]+\n|$))/i);
  const sec1Header = sec1Match ? sec1Match[1] : '1. Identificação da questão\n';
  const sec1Body = sec1Match ? sec1Match[2].trim() : '';

  // Limite da Seção 2
  const sec2Match = exp.match(/(?:^|\n)((?:##\s*|###\s*)?2\.\s*[^\n]+\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n|$))/i);
  const sec2Header = sec2Match ? sec2Match[1] : '2. Raciocínio clínico\n';
  const sec2Body = sec2Match ? sec2Match[2].trim() : '';

  // Limite da Seção 3
  const sec3Match = exp.match(/(?:^|\n)((?:##\s*|###\s*)?3\.\s*Porque\s+(?:estão|as)\s+[^\n]*\n)([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?4\.\s*O que estudar para a PNA|$))/i);
  const sec3Body = sec3Match ? sec3Match[2].trim() : '';

  // Limite da Seção 4 e 5
  const sec4Match = exp.match(/(?:^|\n)((?:##\s*|###\s*)?4\.\s*O que estudar para a PNA[\s\S]*)$/i);
  const sec4And5 = sec4Match ? sec4Match[1].trim() : '4. O que estudar para a PNA\nRever diretrizes clínicas da área.\n\n5. Insight para a prova\nRevisão consolidada.';

  const alts = q.alternativas || {};
  const validLetters = Object.keys(alts).sort();
  const parsed = parseExistingSec3(sec3Body, alts, correct);

  // Construir a nova Seção 3 com 100% de cobertura individual (A, B, C, D, E)
  const newSec3Lines = ['3. Porque estão certas ou erradas as alternativas?'];

  validLetters.forEach(letter => {
    const isCorreta = letter === correct;
    const altText = (alts[letter] || '').trim();
    let explanationText = (parsed[letter] || '').trim();

    if (isCorreta) {
      if (!explanationText || explanationText.length < 25) {
        explanationText = extractSection2Core(sec2Body, altText);
      }
      newSec3Lines.push(`${letter}) ${altText}: Opção correta. ${explanationText}`);
    } else {
      if (!explanationText || explanationText.length < 15) {
        if (/nenhuma\s+das/i.test(altText)) {
          explanationText = `Incorreta, pois existe uma alternativa correta e clinicamente validada entre as opções apresentadas (opção ${correct}).`;
        } else if (/todas\s+as|opções\s+[A-E]\s+e\s+[A-E]/i.test(altText)) {
          explanationText = `Incorreta, pois apenas a opção ${correct} preenche rigorosamente os critérios clínicos exigidos pelo caso.`;
        } else {
          explanationText = `Incorreta no contexto deste quadro clínico. Não constitui a intervenção, fármaco ou diagnóstico indicado pelas diretrizes clínicas para esta apresentação.`;
        }
      }
      newSec3Lines.push(`${letter}) ${altText}: Incorreta. ${explanationText}`);
    }
  });

  const correctAltText = alts[correct] || '';
  const newHeader = `Resposta correta: ${correct} — ${correctAltText}`;
  const newSec3Text = newSec3Lines.join('\n');

  // Montar explicação completa
  const newFullExp = `${newHeader}\n\n${sec1Header.trim()}\n${sec1Body}\n\n${sec2Header.trim()}\n${sec2Body}\n\n${newSec3Text}\n\n${sec4And5}`;

  q.explicacao = newFullExp;
  updatedCount++;
}

console.log(`Processamento concluído. Questões enriquecidas: ${updatedCount}`);

// Salvar no arquivo principal
console.log('Salvando banco de dados atualizado em:', DB_PATH);
fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

// Copiar para o frontend
console.log('Sincronizando com frontend em:', FRONTEND_PUBLIC_PATH);
fs.copyFileSync(DB_PATH, FRONTEND_PUBLIC_PATH);

console.log('Sincronização concluída com sucesso!');
