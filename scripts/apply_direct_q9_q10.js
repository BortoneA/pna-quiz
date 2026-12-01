const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const CHECKPOINT_FILE = path.join(__dirname, '..', 'checkpoint_explicacoes_novas.json');

const novasExplicacoes = {
  "PNA2018-009": `Resposta correta: A — Acidente vascular cerebral.

1. Identificação da questão

Grande área: Medicina Interna / Neurologia

Especialidade: Neurologia e Doenças Vasculares Cerebrais

Subtema: Acidente Vascular Cerebral (AVC) Agudo no Idoso

2. Raciocínio clínico

O doente apresenta um quadro de instalação súbita de défices neurológicos focais múltiplos congruentes: monoparesia grave do membro superior esquerdo (força muscular 2/5), hipoestesia do mesmo membro e hemianópsia homónima esquerda, associados a cefaleia e hipertensão arterial grave (180/98 mm Hg).

A semiologia localiza a lesão com precisão no hemisfério cerebral direito (artéria cerebral média direita e/ou radiações óticas). Em medicina clínica e de urgência, o axioma fundamental dita que qualquer défice neurológico focal de início súbito ou agudo é um Acidente Vascular Cerebral (isquémico ou hemorrágico) até prova em contrário por neuroimagem urgente (TC de crânio sem contraste).

O perfil do doente conjuga os principais fatores de risco modificáveis para doença cerebrovascular: idade avançada (67 anos), hipertensão arterial de longa data, tabagismo crónico (30 anos-maço) e obesidade (IMC 31 kg/m²). A presença de cefaleia prévia e náuseas reforça a necessidade de exclusão imediata de AVC hemorrágico intraparenquimatoso ou isquemia de grande território.

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Início súbito de fraqueza e dormência no MSE (força 2/5) | Défice motor e sensitivo focal agudo (território corticoespinhal direito) |
| Hemianópsia homónima esquerda | Envolvimento do trato ótico / radiações óticas no hemisfério direito |
| Hipertensão severa (PA 180/98 mm Hg) e tabagismo | Fatores de risco cardiovasculares maiores para etiologia vascular |
| Início nos 30 min seguintes a cefaleias e náuseas | Sintomas de alarme comuns no AVC agudo (isquémico ou hemorrágico) |

3. Porque estão erradas as outras alternativas?

A) Acidente vascular cerebral.: correta. A instalação súbita de défice neurológico focal motor, sensitivo e visual num doente vascular é patognomónica de AVC.
B) Arterite de células gigantes.: Afeta tipicamente ramos da carótida externa (artéria temporal), cursando com cefaleia temporal, claudicação da mandíbula, polimialgia reumática e perda de visão monocular súbita (amaurose / neurite ótica isquémica anterior), e não com hemianópsia homónima e monoparesia braquial súbita.
C) Enxaqueca atípica.: A aura enxaquecosa caracteriza-se por uma marcha progressiva dos sintomas ("marcha enxaquecosa" ao longo de 5 a 60 minutos), tipicamente com sintomas visuais cintilantes (escotomas), e não com início súbito de monoparesia densa (força 2/5) num idoso de 67 anos.
D) Neoplasia do SNC.: Apresenta uma história insidiosa e subaguda/crónica ao longo de semanas ou meses, com défice progressivo ou hipertensão intracraniana lenta, não um início hiperagudo ("começou subitamente enquanto trabalhava").
E) Perturbação conversiva.: O achado de hemianópsia homónima objetiva e estruturada ao exame físico não é simulável nem explicável por uma perturbação funcional/psicogénica, a qual não segue trajetos neuroanatómicos vasculares precisos.

4. O que estudar para a PNA?
Alta relevância para revisão

Acidente Vascular Cerebral (AVC) na Urgência — pontos essenciais

| Característica | AVC Agudo |
| :--- | :--- |
| Apresentação cardeal | Défice neurológico focal súbito (Escala FAST / Cincinnati) |
| Exame inicial imediato | TC de crânio sem contraste (diferenciar isquémico de hemorrágico) |
| Janela terapêutica IV | Trombólise endovenosa com alteplase/tenecteplase até 4,5 horas |
| Janela endovascular | Trombectomia mecânica na oclusão de grande vaso até 6-24 horas |
| Controlo tensional inicial | Não baixar abruptamente a PA na isquemia aguda a menos que > 220/120 mm Hg (ou > 185/110 mm Hg se for trombolisar) |

Diagnóstico diferencial de défices focais agudos:

| Patologia | Modo de Início | Características Distintivas |
| :--- | :--- | :--- |
| AVC Isquémico / Hemorrágico | Hiperagudo / Súbito | Território vascular definido, fatores de risco presentes |
| Crise Epiléptica com Paralisia de Todd | Pós-ictal súbito | História de convulsão prévia, reversibilidade em < 24h |
| Hipoglicemia | Rápido / Flutuante | Diaforese, confusão; reverte com glicose hipertónica |
| Enxaqueca com Aura | Marcha lenta (5–60 min) | Sintomas positivos visuais (espectros de fortificação) |

5. Insight para a prova

Associação que deves memorizar:

Início súbito + Défice motor focal + Hemianópsia homónima + Hipertensão arterial = ACIDENTE VASCULAR CEREBRAL (AVC).

Na PNA, perante qualquer défice motor súbito associado a perda visual campimétrica homónima, a primeira e prioritária hipótese é sempre AVC hemisférico. O primeiro exame a pedir no serviço de urgência é sempre a TC de crânio sem contraste para excluir hemorragia.

Dica PNA: Lembre-se da regra: "Défice neurológico focal de início súbito em doente vascular é AVC até prova em contrário por TC de crânio".`,

  "PNA2018-010": `Resposta correta: B — Quimioterapia neoadjuvante.

1. Identificação da questão

Grande área: Gastroenterologia e Cirurgia Geral / Oncologia Médica

Especialidade: Oncologia Médica / Cirurgia Geral

Subtema: Cancro Colorretal Metastático Sincrónico Inoperável de Início

2. Raciocínio clínico

O doente apresenta um adenocarcinoma do cólon transverso assintomático e não obstrutivo, associado a metastização hepática sincrónica extensa e bilobar (oito metástases bilobares), evidenciada na TC de estadiamento e confirmada pela elevação maciça dos marcadores tumorais (CEA 1422 ng/mL e CA19.9 2983 U/mL).

Perante um cancro colorretal estadio IV com metástases hepáticas sincrónicas, a estratégia terapêutica é ditada por dois fatores cardinais:
1. Sintomatologia do tumor primário: O doente está assintomático, o tumor primário não é estenosante/obstrutivo nem sangra ativamente.
2. Ressecabilidade das metástases: O envolvimento hepático bilobar extenso (8 metástases) é considerado de início irressecável ou potencialmente ressecável apenas após resposta ("downstaging").

Segundo as normas europeias (ESMO) e a prática oncológica padrão, em doentes assintomáticos com metástases sincrónicas não ressecáveis de imediato, a resseção cirúrgica prévia do tumor primário (colectomia) não traz ganho de sobrevida global e atrasa o início do tratamento sistémico essencial. O primeiro passo terapêutico mais adequado é a quimioterapia neoadjuvante / quimioterapia sistémica de conversão (associada ou não a biológico anti-EGFR ou anti-VEGF conforme o estatuto RAS/BRAF). O objetivo é travar a progressão sistémica e potencialmente converter as metástases hepáticas em ressecáveis.

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Neoplasia do cólon transverso não obstrutiva e assintomática | Não há indicação de cirurgia urgente ou paliativa no primário |
| Oito metástases hepáticas bilobares | Doença metastática sincrónica irressecável à partida |
| CEA 1422 ng/mL e CA19.9 2983 U/mL | Carga tumoral sistémica maciça, exigindo controlo farmacológico sistémico |
| Bom estado geral (ECOG 0 / IMC normal) | Excelente candidato a quimioterapia de combinação eficaz |

3. Porque estão erradas as outras alternativas?

A) Quimioembolização das metástases.: A quimioembolização transarterial (TACE) é uma terapêutica locorregional usada de forma paliativa de resgate em linhas avançadas de metástases hepáticas refratárias (ou no hepatocarcinoma), nunca como primeiro passo de 1ª linha no cancro colorretal metastático virgem de tratamento.
B) Quimioterapia neoadjuvante.: correta. É o tratamento sistémico inicial de escolha para controlo da doença sistémica e eventual conversão para ressecabilidade das metástases hepáticas em doentes sem sintomas obstrutivos no cólon.
C) Radiofrequência das metástases e ressecção segmentar do cólon.: A ablação por radiofrequência destina-se a lesões escassas (habitualmente ≤ 3 lesões de pequeno calibre < 3 cm) e não é viável nem curativa perante 8 metástases bilobares extensas.
D) Ressecção segmentar do cólon com hepatectomia parcial.: A hepatectomia de início está contraindicada na presença de 8 metástases bilobares disseminadas, por impossibilidade técnica de manter uma margem R0 com parênquima hepático remanescente funcional adequado sem neoadjuvância prévia.
E) Transversectomia.: A resseção primária do cólon em doentes assintomáticos com doença metastática extensa e irressecável não melhora a sobrevida e atrasa em 1 a 2 meses o início da quimioterapia indispensável.

4. O que estudar para a PNA?
Alta relevância para revisão

Abordagem do Cancro Colorretal Estadio IV com Metástases Hepáticas — pontos essenciais

| Cenário Clínico | Estratégia de 1ª Linha |
| :--- | :--- |
| Tumor primário obstrutivo ou hemorrágico grave | Resseção primária, derivação (estoma) ou colocação de stent colónico |
| Primário assintomático + Metástases ressecáveis de imediato | Cirurgia sincronizada (cólon + fígado) ou quimioterapia perioperatória |
| Primário assintomático + Metástases irressecáveis de início | Quimioterapia de conversão/neoadjuvante de 1ª linha (FOLFOX/FOLFIRI + biológico) |
| Metástases hepáticas irressecáveis permanentes (doença paliativa) | Quimioterapia sistémica paliativa contínua |

Critérios de Ressecabilidade Hepática:
| Parâmetro | Requisito para Cirurgia Hepática R0 |
| :--- | :--- |
| Margem cirúrgica | Obtenção de margens microscopicamente livres (R0) |
| Remanescente hepático futuro (FLR) | Pelo menos 20–25% em fígado saudável (≥ 30–40% se pós-quimioterapia) |
| Estruturas vasculares/biliares | Preservação de pedículos vasculares de entrada e saída venosa adequados |

5. Insight para a prova

Associação que deves memorizar:

Cancro do cólon assintomático + Metástases hepáticas bilobares extensas (irressecáveis) = QUIMIOTERAPIA SISTÉMICA DE 1ª LINHA (NEOADJUVANTE/CONVERSÃO).

A pegadinha clássica em provas é a tentação de mandar o doente operar o cólon logo de início. Lembre-se sempre: se o tumor no cólon não estiver a sangrar nem a tapar o trânsito intestinal (não obstrutivo), o que ameaça a vida do doente são as metástases no fígado. Portanto, a quimioterapia sistémica deve começar imediatamente.

Dica PNA: Em cancro colorretal estadio IV assintomático, NÃO opere o cólon primeiro. Inicie quimioterapia neoadjuvante/conversão para controlar o fígado e reavaliar resposta em 2–3 meses.`
};

const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const questoes = data.questoes || data;

let checkpoint = { doneIds: [] };
if (fs.existsSync(CHECKPOINT_FILE)) {
  checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
}
const doneSet = new Set(checkpoint.doneIds || []);

let updatedCount = 0;
for (const q of questoes) {
  if (novasExplicacoes[q.id]) {
    q.explicacao = novasExplicacoes[q.id];
    doneSet.add(q.id);
    updatedCount++;
    console.log(`Questão ${q.id} atualizada com sucesso no banco de dados!`);
  }
}

checkpoint.doneIds = Array.from(doneSet);
checkpoint.totalUpdated = doneSet.size;
checkpoint.lastUpdated = {
  timestamp: new Date().toISOString(),
  count: doneSet.size
};

fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2), 'utf8');

console.log(`\nGravação concluída! ${updatedCount} questões atualizadas. Total geral no checkpoint: ${doneSet.size}`);
