const fs = require('fs');

const BATCH_FILE = 'banco_questoes_pna_recategorizado_4a_edicao.json';
const CHECKPOINT_FILE = 'checkpoint_explicacoes_novas.json';

const explicacoes = {
  3734: `Resposta correta: A — Esclerose lateral amiotrófica.

1. Identificação da questão
• Grande área: Medicina Interna / Neurologia
• Especialidade: Neurologia
• Subtema: Doenças do Neurónio Motor / Esclerose Lateral Amiotrófica (ELA)

2. Raciocínio clínico
• Homem de 66 anos com queixas subagudas progressivas de fraqueza nos membros inferiores associada a perda de força distal focal no membro superior direito (incapacidade de estender a mão/dedos - parésia dos extensores com "mão pendente").
• Exame neurológico objetivo crucial:
  - Sinais de lesão do Neurónio Motor Inferior (NMI): atrofia muscular marcada nos membros inferiores e fasciculações visíveis (desnervação ativa);
  - Sinais de lesão do Neurónio Motor Superior (NMS): hiperreflexia miotática patológica e rigidez/espasticidade à mobilização passiva dos membros;
  - Ausência total de alterações da sensibilidade (sensibilidade termoálgica e proprioceptiva intactas) e ausência de envolvimento esfincteriano.
• Princípio neurosemiológico clássico:
  - A coexistência de sinais de Neurónio Motor Superior (hiperreflexia, espasticidade, sinal de Babinski) e Neurónio Motor Inferior (atrofia muscular, fasciculações, fraqueza flácida) distribuídos por múltiplos segmentos corporais (membros superiores, inferiores ou bulbar), sem qualquer compromisso sensitivo, é patognomónica da Esclerose Lateral Amiotrófica (ELA / Doença de Lou Gehrig).
• O diagnóstico de ELA baseia-se nos critérios internacionais revisados de El Escorial, confirmando-se pela Eletromiografia (EMG), que demonstra sinais de desnervação ativa e reinervação crónica em múltiplos miótomos espinhais e bulbares.

| Estrutura Lesada | Sinais no Exame Físico | Presente no Doente |
| :--- | :--- | :--- |
| Neurónio Motor Superior (Trato corticoespinhal) | Hiperreflexia, espasticidade, clónus, Babinski | SIM (hiperreflexia e rigidez espástica) |
| Neurónio Motor Inferior (Corno anterior da medula) | Atrofia muscular, fasciculações, fraqueza | SIM (atrofia e fasciculações) |
| Vias Sensitivas | Parestesias, perda da sensibilidade | NÃO (sensibilidade preservada) |
| Diagnóstico Unificador | ELA (Esclerose Lateral Amiotrófica) | Confirmação por EMG |

3. Porque estão erradas as outras alternativas?
• B: Errada. Uma compressão medular cervical ou torácica causa nível sensitivo evidente (anestesia/hipoestesia a partir de um dermátomo), disfunção precoce de esfíncteres (incontinência ou retenção urinária) e não provocaria fasciculações e atrofia em múltiplos níveis espinhais sem perda de sensibilidade.
• C: Errada. A neuroborreliose (Lyme) cursa com meningorradiculite dolorosa (síndrome de Bannwarth) com eritema migratório e paralisia facial periférica frequente.
• D: Errada. A tirotoxicose pode causar miopatia proximal simétrica reversível e tremores finos, mas não causa fasciculações e amiotrofia focal com hiperreflexia piramidal de neurónio motor superior.
• E: Errada. O saturnismo (intoxicação por chumbo) pode originar neuropatia motora periférica pura (clássica mão caída por lesão do nervo radial), mas compromete exclusivamente o neurónio motor inferior, sem sinais piramidais de primeiro neurónio motor.

4. O que estudar para a PNA?
| Parâmetro da ELA | Características Clínicas |
| :--- | :--- |
| Sobrevida média | 3 a 5 anos desde o início dos sintomas; morte habitualmente por falência respiratória |
| Formas de início | Espinhal (70%: fraqueza assimétrica nos membros) ou Bulbar (25-30%: disfagia, disartria, atrofia da língua) |
| Tratamento farmacológico modificador | Riluzol (antagonista glutamatérgico oral, prolonga a sobrevida em 2 a 3 meses); Edaravona (antioxidante) |
| Cuidados de suporte determinantes | Ventilação Não Invasiva (VNI domiciliária) quando FVC < 50% ou sintomas ortopneicos; gastrostomia endoscópica percutânea (PEG) precoce antes da FVC cair < 50% |

5. Insight para a prova
• Doente com atrofia e fasciculações (2º neurónio) JUNTO com reflexos exaltados e rigidez (1º neurónio) sem perder a sensibilidade = Esclerose Lateral Amiotrófica (ELA).
• Dica PNA: Fármaco aprovado para prolongar a vida na ELA = Riluzol. A causa de morte mais comum é a falência da musculatura respiratória.`,

  3738: `Resposta correta: D — Síndrome de Löfgren, devendo ser iniciada corticoterapia.

1. Identificação da questão
• Grande área: Medicina Interna / Pneumologia / Reumatologia
• Especialidade: Pneumologia / Reumatologia
• Subtema: Sarcoidose / Formas Agudas / Síndrome de Löfgren

2. Raciocínio clínico
• Mulher jovem de 35 anos que apresenta um quadro respiratório subagudo com 2 meses de evolução (tosse seca e dispneia progressiva), com instalação aguda há 5 dias de febre, astenia e artralgias/artrites periféricas (punhos e coluna lombar).
• Ao exame dermatológico e objetivo:
  - Presença de nódulos eritematosos dolorosos e quentes na região pré-tibial dos membros inferiores: Eritema Nodoso clássico;
  - Auscultação com crepitações pulmonares basais.
• Achados nos exames complementares de diagnóstico:
  - Radiografia de tórax e TC: Adenopatias Hilares Bilaterais e Simétricas volumosas, associadas a inflamação intersticial parenquimatosa;
  - Lavado Broncoalveolar (LBA): Linfocitose > 20% com Quociente CD4/CD8 acentuadamente elevado > 2,5 (normalmente > 3,5, traduzindo predomínio de linfócitos T auxiliares TH1).
• Esta tríade clássica e patognomónica — 1) Adenopatias hilares bilaterais, 2) Eritema nodoso e 3) Artrite/artralgias periarticulares (frequentemente com febre) — define a Síndrome de Löfgren, a apresentação aguda e clinicamente diagnóstica da Sarcoidose.
• Quando a tríade da Síndrome de Löfgren está plenamente presente associada à citologia típica do LBA (relação CD4/CD8 > 2,5-3,5), o valor preditivo positivo é de quase 100%, dispensando biópsia invasiva confirmatória.
• Abordagem terapêutica: Em doentes com envolvimento sintomático parenquimatoso pulmonar demonstrado (crepitações, dispneia e alterações inflamatórias na TC) associado a sintomas constitucionais floridos, o tratamento farmacológico de 1ª linha recomendado é a Corticoterapia sistémica oral (prednisolona oral) para suprimir a formação dos granulomas não caseosos e acelerar a remissão clínica.

| Componente da Síndrome de Löfgren | Expressão no Caso Clínico | Significado Clínico |
| :--- | :--- | :--- |
| Eritema nodoso | Nódulos eritematosos pré-tibiais dolorosos | Marcador inflamatório de sarcoidose aguda |
| Adenopatias hilares bilaterais | Visíveis no Raio-X e TC de tórax | Estádio I / II de Scadding na Sarcoidose |
| Artralgias / Febre | Dor nos punhos, dorso e febrícula | Componente articular da tríade |
| LBA com relação CD4/CD8 > 2,5 | Linfocitose com predomínio T CD4+ | Padrão imunológico patognomónico |

3. Porque estão erradas as outras alternativas?
• A: Errada. A doença pulmonar associada a AR manifesta-se em doentes com artrite erosiva crónica deformante de longa data com fator reumatoide e anti-CCP fortemente positivos; não se apresenta com a tríade de Löfgren com adenopatias hilares bilaterais isoladas e eritema nodoso.
• B: Errada. A síndrome de Hamman-Rich é a pneumonia intersticial aguda (AIP), um quadro fulminante idiopático de insuficiência respiratória hiperaguda com padrão de ARDS e opacidades alveolares bilaterais difusas em doentes previamente sadios, sem eritema nodoso.
• C: Errada. A alveolite alérgica extrínseca (pneumonite de hipersensibilidade) decorre de exposição ambiental/ocupacional a antígenos orgânicos (pássaros, mofo) e o LBA caracteriza-se patognomonicamente por uma relação CD4/CD8 BAIXA / INVERTIDA (< 1,0, com predomínio de linfócitos CD8+).
• E: Errada. A linfangioleiomiomatose (LAM) é uma doença rara de mulheres jovens em idade fértil caracterizada por quistos pulmonares de paredes finas difusos, pneumotórax de repetição e angiomiolipomas renais, sem adenopatias hilares nem eritema nodoso.

4. O que estudar para a PNA?
| Síndrome Aguda da Sarcoidose | Manifestações Clínicas | Prognóstico |
| :--- | :--- | :--- |
| Síndrome de Löfgren (caso clínico) | Tríade: Eritema Nodoso + Adenopatias Hilares Bilaterais + Artrite/Artralgias (geralmente tornozelos) | EXCELENTE: remissão espontânea em > 80-90% dos casos em 1 a 2 anos |
| Síndrome de Heerfordt-Waldenström | Paralisia facial periférica (VII par) + Febre + Uveíte anterior + Tumefação da parótida | Forma aguda extrapulmonar de sarcoidose |
| Histologia da Sarcoidose | Granulomas NÃO CASEOSOS (sem necrose caseosa central), compostos por células epitelioides, células gigantes de Langhans e corpos de Schaumann |

5. Insight para a prova
• Manchas vermelhas dolorosas nas canelas (eritema nodoso) + gânglios aumentados nos dois lados do pulmão + LBA com CD4/CD8 alto = Síndrome de Löfgren (Sarcoidose).
• Dica PNA: Na sarcoidose o quociente CD4/CD8 no lavado é ALTO (> 2,5-3,5). Na pneumonite de hipersensibilidade o CD4/CD8 é BAIXO (< 1).`
};

console.log('A ler banco de questões...');
const data = JSON.parse(fs.readFileSync(BATCH_FILE, 'utf8'));

let updated = 0;
for (const [idxStr, exp] of Object.entries(explicacoes)) {
  const idx = parseInt(idxStr, 10);
  if (data.questoes[idx]) {
    data.questoes[idx].explicacao = exp;
    updated++;
  } else {
    console.error('Índice inválido:', idx);
  }
}

fs.writeFileSync(BATCH_FILE, JSON.stringify(data, null, 2), 'utf8');
console.log('Banco de questões atualizado com sucesso (' + updated + ' questões corrigidas).');

let checkpoint = { doneIds: [], totalUpdated: 0, lastUpdated: new Date().toISOString() };
if (fs.existsSync(CHECKPOINT_FILE)) {
  checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
}

for (const [idxStr] of Object.entries(explicacoes)) {
  const idx = parseInt(idxStr, 10);
  const qId = data.questoes[idx].id;
  if (!checkpoint.doneIds.includes(qId)) {
    checkpoint.doneIds.push(qId);
  }
}

checkpoint.totalUpdated = checkpoint.doneIds.length;
checkpoint.lastUpdated = new Date().toISOString();
fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2), 'utf8');

console.log('Total acumulado no checkpoint: ' + checkpoint.totalUpdated + ' / 5073 (' + (checkpoint.totalUpdated / 5073 * 100).toFixed(1) + '%)');
