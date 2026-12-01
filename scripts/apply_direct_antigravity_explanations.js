const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const CHECKPOINT_FILE = path.join(__dirname, '..', 'checkpoint_explicacoes_novas.json');

const explicacoes = {
  "PNA2018-005": `Resposta correta: B — A toma de antibiótico.

1. Identificação da questão

Grande área: Ginecologia e Obstetrícia

Especialidade: Ginecologia

Subtema: Vulvovaginites Infeciosas — Candidíase Vulvovaginal Pós-Antibioterapia

2. Raciocínio clínico

A candidíase vulvovaginal é uma infeção fúngica oportunista comum, causada na grande maioria dos casos por Candida albicans, que faz parte da flora comensal vaginal em cerca de 20 a 50% das mulheres assintomáticas.

O equilíbrio da microbiota vaginal saudável é mantido primordialmente pelos Lactobacillus spp. (bacilos de Döderlein), que produzem ácido lático e peróxido de hidrogénio, mantendo o pH vaginal ácido (3,8–4,5) e inibindo a proliferação excessiva de fungos e bactérias anaeróbias.

A toma recente de antibióticos de largo espetro (como a amoxicilina) para o tratamento de uma infeção urinária elimina transitoriamente os lactobacilos da microbiota vaginal. Essa disbiose permite a proliferação desregulada e a transição da Candida para a sua forma filamentosa patogénica (hifas/pseudohifas), desencadeando o quadro exuberante de prurido intenso, eritema vulvovaginal e o típico corrimento esbranquiçado e grumoso ("tipo leite coalhado" ou queijo cottage).

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Prurido vulvar intenso e eritema | Manifestação clássica de hipersensibilidade e inflamação por candidíase |
| Corrimento branco grumoso com colo são | Aspeto patognomónico de candidíase (sem cervicite) |
| Toma recente de amoxicilina | Fator precipitante primário (disbiose da flora vaginal de lactobacilos) |
| Ausência de dor à mobilização cervical | Exclui Doença Inflamatória Pélvica (DIP) |

3. Porque estão erradas as outras alternativas?

A) A fase do ciclo menstrual.: Embora as alterações hormonais do ciclo possam influenciar modestamente a secreção vaginal (ex: muco cervical filante periovulatório), não causam prurido intenso, eritema vulvar nem corrimento grumoso espesso.
B) A toma de antibiótico.: correta. A amoxicilina destrói os lactobacilos protetores da flora vaginal, rompendo o equilíbrio ecológico e permitindo a proliferação excessiva de Candida albicans.
C) A idade de início da atividade sexual.: A idade de coitarca não tem correlação fisiopatológica com episódios agudos de candidíase vulvovaginal.
D) O uso diário de penso higiénico.: Pode criar calor e humidade local facilitadores, mas por si só não explica o início agudo e exuberante despoletado de forma temporalmente direta pela antibioticoterapia recente.
E) O uso inconsistente de preservativo masculino.: É fator de risco para Infeções Sexualmente Transmissíveis (como tricomoníase, gonorreia ou clamídia), contudo a candidíase não é considerada classicamente uma IST e as características clínicas descritas (prurido intenso, corrimento grumoso) são típicas de candidíase e não de tricomoníase.

4. O que estudar para a PNA?
Alta relevância para revisão

Candidíase Vulvovaginal — pontos essenciais

| Característica | Candidíase Vulvovaginal |
| :--- | :--- |
| Fator etiológico | Candida albicans (85–90%), Candida glabrata (não-albicans) |
| Fatores de risco clássicos | Antibioticoterapia prévia, diabetes mellitus não controlada, gravidez, imunossupressão |
| Manifestações clínicas | Prurido vulvar intenso, ardor, disúria externa, eritema, corrimento branco grumoso aderente |
| Diagnóstico | pH vaginal normal (< 4,5); Exame a fresco com KOH 10%: hifas e esporos |
| Abordagem terapêutica | Fluconazol oral (150 mg dose única) ou clotrimazol tópico vaginal |

Diagnóstico diferencial de corrimento vaginal que vale a pena memorizar:

| Patologia | pH Vaginal | Aspeto do Corrimento | Teste das Aminas (KOH) / Microscopia |
| :--- | :--- | :--- | :--- |
| Candidíase | < 4,5 (Normal) | Branco grumoso aderente | Negativo; Hifas e pseudohifas |
| Vaginose Bacteriana | > 4,5 (Elevado) | Branco-acinzentado, fino e fluido | Positivo (odor a peixe); Clue cells (células-alvo) |
| Tricomoníase | > 4,5 (Elevado) | Amarelo-esverdeado bolhoso, espumoso | Frequente positivo; Protozoários móveis flagelados |

5. Insight para a prova

Associação que deves memorizar:

Antibiótico recente (ex: amoxicilina) + Prurido vulvar severo + Corrimento branco grumoso + pH vaginal normal = CANDIDÍASE VULVOVAGINAL.

A grande pista distintiva nas provas é o pH vaginal: a candidíase é a ÚNICA das três grandes vulvovaginites que cursa tipicamente com pH vaginal normal (< 4,5), enquanto a vaginose bacteriana e a tricomoníase apresentam pH > 4,5.

Dica PNA: Sempre que o enunciado mencionar que a doente tomou recentemente um antibiótico (para ITU, amigdalite ou sinusite) e desenvolveu corrimento com comichão intensa, a resposta é quase invariavelmente candidíase vaginal.`,

  "PNA2018-006": `Resposta correta: C — Ecografia abdomino-pélvica.

1. Identificação da questão

Grande área: Cirurgia Geral e Ginecologia

Especialidade: Urgência e Cuidados Agudos

Subtema: Abdómen Agudo na Mulher Jovem — Diagnóstico Diferencial de Dor na Fossa Ilíaca Direita

2. Raciocínio clínico

Perante uma mulher em idade fértil com dor na fossa ilíaca direita (FID), febrícula (37,5°C) e leucocitose (14.000/mm³), o raciocínio diagnóstico divide-se primariamente entre patologia cirúrgica digestiva (especialmente apendicite aguda) e patologia ginecológica (gravidez ectópica, doença inflamatória pélvica, rutura/torção de quisto anexial).

O primeiro passo obrigatório numa mulher em idade fértil com atraso menstrual é descartar gravidez, o que já foi realizado pelo teste imunológico de gravidez negativo na urina, afastando gravidez ectópica.

Persistindo a dor na FID associada a leucocitose e defesa à palpação profunda, e tendo em conta que o exame ginecológico revelou dor à palpação e mobilização, impõe-se avaliar tanto os órgãos pélvicos ginecológicos como a região cecal/apendicular.

A ecografia abdomino-pélvica é o exame imagiológico de primeira linha em mulheres jovens e em idade reprodutiva, pois é não invasiva, isenta de radiação ionizante e permite a visualização simultânea do útero e anexos (excluindo abcesso tubo-ovárico, quisto complicado ou hidrossalpinge) e da fossa ilíaca direita (identificando ou excluindo apendicite aguda ou adenite mesentérica).

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Mulher 29 anos com dor contínua na FID e leucocitose 14.000 | Quadro compatível com abdómen agudo inflamatório (apendicite vs patologia anexial) |
| Teste de gravidez na urina negativo | Afasta gravidez tópica e gravidez ectópica |
| Dor à palpação profunda na FID e mobilização cervical dolorosa | Justifica avaliação combinada abdominal e ginecológica |
| Idade fértil / doente jovem | Prioridade para exames sem radiação ionizante (ecografia de 1ª linha) |

3. Porque estão erradas as outras alternativas?

A) Análise sumária de urina.: É um exame complementar útil para despistar infeção urinária ou litíase ureteral, mas não é o exame decisivo nem suficiente perante um quadro suspeito de abdómen agudo inflamatório com leucocitose e dor na FID.
B) Doseamento serológico de beta-HCG.: Como o teste de gravidez urinário com 7 semanas de atraso menstrual foi inequivocamente negativo, a probabilidade de gravidez ectópica é mínima e este exame atrasaria a avaliação da suspeita cirúrgica principal.
C) Ecografia abdomino-pélvica.: correta. Permite uma exploração completa e rápida do abdómen e da pelve sem radiação, visualizando tanto o apêndice cecal e ansa ileal quanto o útero e os ovários.
D) Ecografia pélvica por via vaginal.: A ecografia transvaginal avalia com excelência o útero e os ovários, mas tem alcance muito limitado para avaliar o apêndice cecal, cego e mesentério na fossa ilíaca média/superior.
E) Raio-X do abdómen em pé.: Tem baixa sensibilidade e especificidade para patologias inflamatórias da FID (como apendicite ou patologia anexial), sendo reservado principalmente para suspeita de oclusão intestinal ou perfuração de víscera oca (pneumoperitoneu).

4. O que estudar para a PNA?
Alta relevância para revisão

Dor na Fossa Ilíaca Direita em Mulher Jovem — pontos essenciais

| Característica | Abordagem da Dor na Fossa Ilíaca Direita |
| :--- | :--- |
| Exame inicial obrigatório | Teste de gravidez (excluir de imediato gravidez ectópica) |
| Principais diagnósticos diferenciais | Apendicite aguda, Doença Inflamatória Pélvica, Quisto hemorrágico/torção de ovário, Adenite mesentérica |
| Imagiologia de 1ª linha | Ecografia abdomino-pélvica (preferida em jovens pelo perfil de segurança) |
| Imagiologia de 2ª linha | Tomografia Computorizada (TC) abdomino-pélvica se a ecografia for inconclusiva ou dúvida diagnóstica |

Diagnóstico diferencial de dor aguda na FID na mulher:

| Patologia | Teste de Gravidez | Ecografia | Marcadores Inflamatórios |
| :--- | :--- | :--- | :--- |
| Gravidez Ectópica | Positivo (β-hCG +) | Massa anexial, útero vazio, líquido livre | Normais |
| Apendicite Aguda | Negativo | Apêndice espessado (> 6 mm), não compressível, hiperémia | Leucocitose com desvio esquerdo, PCR elevada |
| Doença Inflamatória Pélvica | Negativo | Espessamento tubar, abcesso tubo-ovárico, líquido pélvico | Leucocitose, PCR elevada, febre |
| Torção Anexial | Negativo | Ovário aumentado de volume, fluxo Doppler diminuído/ausente | Variáveis (leucocitose se necrose) |

5. Insight para a prova

Associação que deves memorizar:

Mulher jovem + Dor na FID + β-hCG negativo + Leucocitose = ECOGRAFIA ABDOMINO-PÉLVICA (investigar Apendicite e Anexos).

A armadilha frequente na PNA é escolher ecografia puramente transvaginal quando a dor é na FID. A ecografia pélvica transvaginal não alcança adequadamente o apêndice cecal; por isso, a ecografia abdomino-pélvica é a escolha correta para abranger diagnósticos digestivos e ginecológicos.

Dica PNA: Em mulheres jovens com dor abdominal inferior, o primeiro passo analítico é sempre o teste de gravidez; se este for negativo e houver dor localizada, a ecografia é o exame imagiológico inicial de escolha.`,

  "PNA2018-007": `Resposta correta: E — Referenciar a neurocirurgia.

1. Identificação da questão

Grande área: Neurologia e Neurocirurgia

Especialidade: Neurocirurgia / Patologia da Coluna Vertebral

Subtema: Radiculopatia Cervical Aguda com Défice Motor / Hérnia Discal Cervical

2. Raciocínio clínico

O doente apresenta um quadro clínico agudo de perda de força muscular e alterações sensitivas no membro superior direito, sobreposto a uma história prévia de cervicalgia crónica refratária a analgesia habitual.

O exame neurológico objetivo demonstra um défice motor franco e significativo (força muscular grau 3/5 na elevação do braço contra resistência), défice sensitivo no território látero-superior do braço e abolição/diminuição do reflexo bicipital. Este conjunto de achados localiza a lesão com precisão na raiz nervosa C5 (e C6), afetando o músculo deltoide e o bicípite braquial.

A instalação de um défice motor agudo ou progressivo (força ≤ 3/5) numa radiculopatia cervical é um sinal de alarme major ("red flag"). Indica compressão neural mecânica grave (mais frequentemente por hérnia discal cervical aguda ou estenose foraminal crítica com extrusão discal).

Trata-se de uma urgência neurocirúrgica: a persistência da compressão sem descompressão atempada acarreta elevado risco de lesão axonal irreversível, atrofia e perda permanente da função motora do membro superior. Por essa razão, medidas conservadoras não são apropriadas neste momento sem a avaliação e orientação imediata da Neurocirurgia.

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Fraqueza muscular grau 3/5 na elevação do braço | Défice motor significativo (raiz C5 / músculo deltoide) |
| Hipoestesia na face látero-superior do braço | Dermátomo C5 envolvido |
| Diminuição do reflexo bicipital | Arco reflexo C5/C6 comprometido |
| Instalação aguda (12 horas de evolução) | Sinal de alarme ("red flag") que exige descompressão urgente |

3. Porque estão erradas as outras alternativas?

A) Administrar diclofenac.: Os anti-inflamatórios não esteroides (AINEs) são úteis no controlo álgico das cervicalgias mecânicas sem défice neurológico, mas são completamente insuficientes e atrasam a conduta perante um défice motor agudo grau 3/5.
B) Fisioterapia.: A cinesiterapia e a fisioterapia estão contraindicadas na fase aguda de radiculopatia com défice motor progressivo, sob risco de agravamento da compressão radicular.
C) Imobilização com colar cervical.: Pode oferecer alívio álgico transitório, mas não resolve a compressão mecânica radicular com perda motora e não substitui a referenciação urgente.
D) Injeção de metilprednisolona.: O uso de corticoides sistémicos ou infiltrações não tem indicação prioritária isolada quando há défice motor agudo estabelecido (grau 3/5).
E) Referenciar a neurocirurgia.: correta. A presença de défice neurológico motor agudo e objetivo (força muscular 3/5) constitui indicação formal para referenciação e avaliação neurocirúrgica de emergência.

4. O que estudar para a PNA?
Alta relevância para revisão

Radiculopatia Cervical e Sinais de Alarme — pontos essenciais

| Característica | Radiculopatia Cervical |
| :--- | :--- |
| Etiologia mais comum | Hérnia discal cervical (jovens) ou Espondilose/osteófitos (idosos) |
| Raiz C5 (reflexo bicipital) | Fraqueza no deltoide/abdução do braço; hipoestesia na face lateral do braço |
| Raiz C6 (reflexo braquiorradial) | Fraqueza no bicípite/flexão do cotovelo e extensão do punho; polegar |
| Raiz C7 (reflexo tricipital) | Fraqueza no tricípite/extensão do cotovelo e flexão do punho; dedos médios |
| Sinais de Alarme (Cirúrgicos) | Défice motor agudo/progressivo (força ≤ 3/5), síndrome de compressão medular (mielopatia) |

Critérios de abordagem na patologia da coluna:

| Situação Clínica | Conduta Indicada |
| :--- | :--- |
| Dor radicular pura sem défice motor | Tratamento conservador (AINEs, repouso relativo, reavaliação em 4–6 semanas) |
| Défice motor ligeiro e estável (força 4/5) | RM eletiva, corticoterapia curta, vigilância apertada |
| Défice motor grave/agudo (força ≤ 3/5) | Avaliação Neurocirúrgica de Emergência + RM urgente |
| Sinais de Mielopatia (hiperreflexia, clónus, Babinski) | Descompressão cirúrgica urgente |

5. Insight para a prova

Associação que deves memorizar:

Radiculopatia cervical + Défice motor agudo (Força ≤ 3/5) = REFERENCIAÇÃO À NEUROCIRURGIA.

Regra de ouro para a PNA: Dor isolada trata-se com analgesia e conservadorismo; mas apareceu fraqueza muscular objetiva (défice motor agudo), o doente necessita de intervenção neurocirúrgica para não ficar com sequela motora definitiva.

Dica PNA: memorize as raízes cervicais chave: C5 (Deltoide), C6 (Bicípite/Punho), C7 (Tricípite). Havendo défice motor grave em qualquer uma delas, a resposta certa é referenciação neurocirúrgica.`,

  "PNA2018-008": `Resposta correta: A — Demência avançada.

1. Identificação da questão

Grande área: Medicina Interna / Geriatria e Cuidados Paliativos

Especialidade: Neurologia / Geriatria

Subtema: História Natural e Fases Terminais da Doença de Alzheimer — Demência Avançada

2. Raciocínio clínico

O doente em causa tem 93 anos de idade e um diagnóstico conhecido de Doença de Alzheimer há oito anos.

A evolução descrita é a manifestação prototípica do estádio terminal (estádio 7 da escala FAST / demência grave e avançada):
1. Perda de autonomia motora completa: confinado ao leito a maior parte do tempo, necessitando de ajuda de duas pessoas para transferências.
2. Afasia grave / perda da capacidade de comunicação verbal: não fala, apenas sorri.
3. Disfagia orofaríngea progressiva e dependência alimentar: incapacidade de mastigar e alimentar-se autonomamente, com perda ponderal e emagrecimento intercostal visível.
4. Dupla incontinência: incontinência urinária e fecal estabelecidas.
5. Complicações secundárias da imobilidade: desenvolvimento de úlcera de pressão sagrada (decúbito) e deterioração da higiene oral.

A esposa, cuidadora única e idosa (70 anos), recusa ajuda externa pela necessidade de preservar a privacidade do casal, encontrando-se claramente em situação de sobrecarga de cuidador (burnout), mas o quadro físico do doente reflete de forma fidedigna a progressão biológica inevitável da demência em fase avançada e não abuso ou agressão deliberada.

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| Diagnóstico de Alzheimer há 8 anos | Cronologia clássica de progressão para fase terminal |
| Acamado, afasia (não fala), dependente para comer | Estádio final da doença (FAST 7) |
| Incontinência dupla (urinária e fecal) | Perda do controlo esfincteriano cortical avançada |
| Úlcera de pressão no sacro e perda de peso | Complicações frequentes da imobilidade e disfagia na demência terminal |

3. Porque estão erradas as outras alternativas?

A) Demência avançada.: correta. Todos os achados (afasia, acamado, disfagia, dependência total, úlceras de pressão e caquexia) correspondem ao declínio funcional esperado na fase terminal da Doença de Alzheimer.
B) Hematoma subdural.: Causa habitualmente flutuação aguda ou subaguda do nível de consciência, défices motores focais ou cefaleias, não explicando um quadro progressivo indolente de 8 anos de evolução.
C) Infeção do trato urinário.: Pode despoletar delirium (síndrome confusional agudo) sobreposto à demência, mas o enunciado descreve a perda progressiva e permanente das funções vegetativas e motoras características da demência avançada.
D) Maus tratos.: Embora haja negligência potencial decorrente do esgotamento da cuidadora, o quadro clínico central decorre da progressão natural da doença neurodegenerativa e não de lesões traumáticas, hematomas ou abuso intencional.
E) Neoplasia metastizada.: A perda de peso é comum na fase avançada da demência devido à disfagia e ingestão calórica reduzida ("anorexia da demência"), não sendo necessária a hipótese de neoplasia oculta sem outros sinais específicos.

4. O que estudar para a PNA?
Alta relevância para revisão

Demência Avançada e Cuidados Paliativos — pontos essenciais

| Característica | Demência Avançada (Estádio FAST 7) |
| :--- | :--- |
| Comunicação | Vocabulário limitado a poucas palavras ou afasia completa |
| Locomoção | Perda da marcha autónoma, imobilidade e confinamento à cama |
| Alimentação | Disfagia progressiva, perda de peso involuntária, recusa alimentar |
| Esfíncteres | Incontinência urinária e fecal completa |
| Abordagem recomendada | Cuidados de conforto, prevenção de úlceras, suporte e alívio do cuidador |

Estádios evolutivos da Doença de Alzheimer (Escala FAST):

| Estádio | Características Clínicas |
| :--- | :--- |
| FAST 4 (Ligeira) | Dificuldade em tarefas complexas (finanças, compras) |
| FAST 5 (Moderada) | Necessita de ajuda para escolher roupa apropriada |
| FAST 6 (Moderadamente Grave) | Necessita de ajuda para vestir-se, tomar banho; incontinência incipiente |
| FAST 7 (Grave / Avançada) | Fala limitada, incapacidade de andar, incapacidade de sentar-se sem apoio, incontinência total, disfagia |

5. Insight para a prova

Associação que deves memorizar:

Alzheimer crónico + Acamado + Afásico + Incontinência dupla + Disfagia/Caquexia + Úlcera de decúbito = DEMÊNCIA AVANÇADA (ESTÁDIO TERMINAL).

Na PNA, as questões de geriatria e paliativos focam-se no reconhecimento da história natural da demência terminal. O aparecimento de úlceras de pressão, emagrecimento e engasgamento faz parte do estádio final e não exige investigações invasivas fúteis, mas sim medidas de conforto e apoio à exaustão do cuidador.

Dica PNA: Não confunda perda de peso e dependência terminal por demência avançada com negligência ou neoplasia oculta quando o curso for insidioso ao longo de anos.`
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
  if (explicacoes[q.id]) {
    q.explicacao = explicacoes[q.id];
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
