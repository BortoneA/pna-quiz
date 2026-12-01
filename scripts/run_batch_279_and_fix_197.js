const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const CHECKPOINT_PATH = path.join(__dirname, '..', 'checkpoint_explicacoes_novas.json');

const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
const checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf8'));

const batchUpdates = {
  // PNA2019-048 (idx 197)
  "PNA2019-048": `Resposta correta: C — Determinar o estado vascular do membro inferior.

1. Identificação da questão
- Grande área: Ortopedia e Traumatologia / Cirurgia Geral
- Especialidade: Traumatologia / Cirurgia Vascular / Medicina de Urgência
- Subtema: Luxação Fémoro-Tibial do Joelho / Avaliação Vascular da Artéria Poplítea

2. Raciocínio clínico
- Homem de 19 anos, vítima de acidente de viação de desaceleração frontal com impacto direto dos joelhos contra o tablier da viatura ("dashboard injury").
- Refere deformidade articular transitória com redução espontânea imediata («ficou deslocado, mas voltou ao normal»), apresentando tumefação exuberante e dor intensa no joelho direito.
- **Risco Iminente de Isquemia e Amputação:**
  * O mecanismo de alta energia associado ao relato de deslocamento fémoro-tibial com redução espontânea é o cenário clássico de **Luxação Traumática do Joelho (fémoro-tibial)**.
  * Mais de **50% das luxações fémoro-tibiais reduzem espontaneamente** antes da chegada ao hospital, mascarando a gravidade extrema da lesão anatómica.
  * A **artéria poplítea** encontra-se anatomicamente fixada no hiato dos adutores (proximamente) e na arcada do músculo solear (distalmente). Qualquer deslocamento anteroposterior da tíbia em relação ao fémur submete a artéria poplítea a forças de tração e cisalhamento extremas, originando **laceração, transecção, dissecção da íntima ou trombose arterial aguda em 20% a 40% dos doentes**.
  * A isquemia miotendinosa irreversível instala-se após **6 a 8 horas**. Se a revascularização for atrasada além desta janela, a taxa de amputação major do membro ultrapassa os 80%.
  * Por conseguinte, no exame físico inicial de um doente com suspeita de luxação do joelho, o passo prioritário e inegociável é a **avaliação vascular imediata do membro inferior** (palpação comparativa de pulsos distais pedioso e tibial posterior, coloração, temperatura, tempo de recarga capilar e cálculo do Índice Tornozelo-Braço / ITB).

| Avaliação Vascular no Trauma do Joelho | Achado Semiológico | Conduta Imediata Obrigatória |
| :--- | :--- | :--- |
| **Sinais Duros de Isquemia Arterial** | Ausência de pulsos distais, palidez fria, parestesias, hematoma expansivo | **Bloco Operatório Imediato para Revascularização** (+/- angiografia intraoperatória) |
| **Pulsos Palpáveis mas ITB < 0,9** | Índice Tornozelo-Braço alterado (< 0,9) ou pulsos assimétricos | **Angio-TC arterial urgente** para excluir dissecção da íntima |
| **Pulsos Simétricos e Normais com ITB $\ge$ 0,9** | Sem assimetria ou sinais isquémicos | Vigilância vascular seriada rigorosa durante 24 horas |

3. Porque estão erradas as outras alternativas?
- **A) Avaliar a presença de instabilidade ligamentar do joelho:** A avaliação da estabilidade ligamentar (testes de gaveta, Lachman, stress em varo/valgo) é uma etapa secundária tardia. Realizar manobras provocatórias de stress ligamentar numa fase aguda antes de avaliar a integridade vascular e antes de obter radiografias prévias pode deslocar uma artéria parcialmente rota ou trombozada e agravar a lesão intimal.
- **B) Avaliar a pressão intracompartimental do membro inferior:** A síndrome compartimental pode surgir como complicação tardia ou pós-revascularização (lesão de isquemia-reperfusão), mas a medição direta da pressão intracompartimental não é o primeiro passo semiológico na admissão.
- **D) Excluir lesão associada da articulação coxofemoral:** Embora o impacto tipo *dashboard injury* possa provocar luxação posterior da anca, o joelho doente teve luxação comprovada com redução espontânea e risco imediato de isquemia periférica, devendo a integridade vascular ser garantida antes de exames ortopédicos adicionais.
- **E) Realizar exame neurológico do membro inferior:** O exame do nervo ciático poplíteo externo (fibular comum) é indispensável (risco de lesão em 20-30% com pé caído), contudo, a preservação vascular é uma emergência absoluta de sobrevida do membro, suplantando a avaliação neurológica na hierarquia imediata do exame físico.

4. O que estudar para a PNA?
- **Manejo da Luxação do Joelho:**
  * Redução imediata se luxado no momento da observação; imobilização em tala extensora posterior a 15-20º.
  * Avaliação do Índice Tornozelo-Braço (ITB): Pressão sistólica no tornozelo / Pressão sistólica no braço.
  * Regra de ouro da Angio-TC: Se ITB < 0,9 ou pulsos diminuídos $\rightarrow$ Angio-TC urgente. Se sinais claros de isquemia aguda $\rightarrow$ Cirurgia vascular direta sem perder tempo com TC.

5. Insight para a prova
- **Regra inegociável de traumatologia:** "Joelho que 'saiu do sítio e voltou ao normal' após embate no tablier = LUXAÇÃO DO JOELHO! O primeiro passo é sempre DETERMINAR O ESTADO VASCULAR (pulsos e ITB) pelo altíssimo risco de lesão da artéria poplítea!"
- **Dica PNA:** Lembre-se: ligamentos reparam-se em semanas/meses; a artéria poplítea necrosa a perna em 6 horas. Prioridade absoluta é sempre o estado vascular.`,

  // SIM2023-16-031 (idx 2950)
  "SIM2023-16-031": `Resposta correta: C — Realizar intradermoreação: se for positiva, realizar baciloscopia e um Raio-X do tórax. Se ambos as provas forem negativas, iniciar profilaxia com Isoniazida durante 9 meses.

1. Identificação da questão
- Grande área: Medicina Interna / Doenças Infeciosas
- Especialidade: Infeciologia / Pneumologia
- Subtema: Infeção por VIH e Rastreio de Tuberculose / Infeção Tuberculosa Latente (ITBL)

2. Raciocínio clínico
- Mulher de 27 anos com infeção por VIH sob controlo imunovirológico (CD4 350 células/µL, carga viral 30 cópias/mL), completamente assintomática, que relata **contacto domiciliário estreito com parceiro UDVP em tratamento para tuberculose ativa há 10 dias**.
- **Princípios do rastreio de contacto de Tuberculose na pessoa a viver com VIH:**
  1) **Avaliação Imunológica de Infeção:** Realização de prova de sensibilidade tuberculínica (intradermorreação de Mantoux / PPD) ou teste de libertação de interferão gama (IGRA). Na pessoa com VIH, o ponto de corte para positividade do Mantoux é de **$\ge$ 5 mm de induração** (em vez dos 10 mm da população geral).
  2) **Exclusão Formal de Doença Tuberculosa Ativa:** Se a prova for positiva (ou mesmo perante forte suspeita epidemiológica), é **mandatório excluir doença ativa antes de iniciar qualquer profilaxia**. A exclusão exige **radiografia de tórax** e, havendo sintomas ou alterações radiológicas/suspeita, **pesquisa de bacilos ácido-álcool resistentes (baciloscopia / TAAN) na expetoração**. Administrar monoterapia a um doente com tuberculose ativa subclínica induz resistência bacteriana catastrófica à isoniazida.
  3) **Tratamento da Infeção Tuberculosa Latente (ITBL):** Excluída a doença ativa (clínica, radiografia e baciloscopia normais), está formalmente indicado o tratamento de ITBL com **Isoniazida em monoterapia (300 mg/dia) associada a piridoxina (vitamina B6) durante 9 meses** (ou regimes alternativos com rifampicina/rifapentina).

| Estado Clínico do Contacto VIH+ | Abordagem Diagnóstica | Conduta Terapêutica |
| :--- | :--- | :--- |
| **Mantoux $\ge$ 5 mm + Rx Tórax Normal + Sem sintomas** | Doença ativa formalmente excluída | **Tratamento de ITBL (Isoniazida 9 meses)** |
| **Mantoux $\ge$ 5 mm + Rx Tórax Alterado ou Tosse/Febre** | Baciloscopia / TAAN / Cultura | **Tratamento de TB Ativa com 4 fármacos (RIPE)** |
| **Mantoux < 5 mm assintomático recente** | Repetir Mantoux/IGRA às 8-12 semanas | Janela imunológica de viragem tuberculínica |

3. Porque estão erradas as outras alternativas?
- **A) Iniciar imediatamente tratamento anti-retroviral com três fármacos, um dos quais a Zidovudina (AZT):** A doente já tem carga viral suprimida (30 cópias/mL) e CD4 350, estando já sob TARV eficaz; além disso, a zidovudina (AZT) é um fármaco obsoleto de linhas antigas com toxicidade medular considerável, substituído por esquemas baseados em inibidores da integrase (ex.: tenofovir + emtricitabina + dolutegravir/bictegravir).
- **B) Realizar intradermoreação (Mantoux): se for positiva, iniciar tratamento com Isoniazida + Rifampicina + Etambutol durante, pelo menos, 9 meses:** O regime com múltiplos fármacos destina-se a tuberculose ativa comprovada. Para infeção latente sem doença ativa utiliza-se monoterapia com isoniazida.
- **D) Realizar intradermoreação: se for negativa, repetir aos 3 meses e, se persistir negativa, não há mais nada a oferecer ao doente:** Em doentes com VIH gravemente imunodeprimidos com exposição recente comprovada a caso bacilífero, a anergia cutânea pode justificar profilaxia primária empírica mesmo com teste negativo.
- **E) Realizar intradermoreação: se for positiva, e o Raio-X do tórax não mostrar alterações sugestivas de doença, iniciar profilaxia com isoniazida durante 12 meses:** O regime preconizado internacionalmente e pelas normas portuguesas é de **9 meses** (ou 6 meses em esquemas aceites pela OMS, ou 3 meses de isoniazida+rifapentina), não 12 meses.

4. O que estudar para a PNA?
- **Ponto de Corte do Mantoux (PPD) na PNA:**
  * $\ge$ 5 mm: Positivo em doentes infectados pelo **VIH**, contactos recentes de TB ativa, alterações fibróticas no Rx sugestivas de TB curada, transplantados e imunodeprimidos (corticoterapia $\ge$ 15 mg/dia ou anti-TNF).
  * $\ge$ 10 mm: Positivo em profissionais de saúde, imigrantes recentes de zonas endémicas, utilizadores de drogas injetáveis, residentes de prisões/lares, diabéticos, insuficiência renal crónica.
  * $\ge$ 15 mm: Positivo na população geral sem quaisquer fatores de risco.

5. Insight para a prova
- **Passo a passo inegociável:** "Contacto de TB? $\rightarrow$ 1º Rastrear com Mantoux/IGRA; 2º Se positivo, PEDIR RX E EXCLUIR DOENÇA ATIVA; 3º Se tudo limpo, dar ISONIAZIDA 9 MESES para tratar a infeção latente!"
- **Dica PNA:** Lembre-se: na pessoa com VIH, Mantoux $\ge$ 5 mm já é considerado positivo!`,

  // SIM2023-16-032 (idx 2951)
  "SIM2023-16-032": `Resposta correta: D — Aortografia.

1. Identificação da questão
- Grande área: Medicina Interna / Reumatologia
- Especialidade: Reumatologia / Angiologia e Cirurgia Vascular
- Subtema: Vasculites de Grandes Vasos / Arterite de Takayasu ("Doença sem Pulsos")

2. Raciocínio clínico
- Mulher jovem de 19 anos com síndrome inflamatória crónica com cerca de 2 meses de evolução: sintomas constitucionais (febre, suores noturnos, anorexia, perda ponderal, artralgias), elevação dos reagentes de fase aguda (VS elevada, leucocitose, hipergamaglobulinemia policlonal) e desenvolvimento recente de hipertensão arterial.
- **Achados Físicos Cardiovasculares Patognomónicos:**
  * **Sopro audível ao nível das artérias subclávias**.
  * **Ausência ou assimetria marcada de pulsos nos membros superiores** associada a claudicação e discrepância de pressão arterial entre os dois braços (> 10 mmHg).
- **Diagnóstico Clínico:** A apresentação de mulher com < 40 anos com inflamação sistémica, claudicação de extremidades, abolição de pulsos periféricos e sopro vascular nos troncos supra-aórticos preenche com precisão os critérios de classificação do ACR para **Arterite de Takayasu (ou Arterite Oclusiva de Grandes Vasos / "Doença sem Pulsos")**.
- A hipertensão arterial nesta entidade resulta frequentemente de estenose da artéria renal ou de diminuição da complacência da aorta tóraco-abdominal.
- **Próximo passo de eleição para confirmação diagnóstica:**
  * O diagnóstico definitivo e o estadiamento da extensão vascular exigem o estudo imagiológico da luz e da parede da aorta e dos seus ramos principais.
  * O exame clássico padrão-ouro para mapear o lúmen vascular, estenoses segmentares, oclusões, dilatações pós-estenóticas e formação de aneurismas é a **Aortografia** (ou nas modalidades não invasivas modernas, a **Angio-TC da aorta total / Angio-RMN / Angiografia por RM**).

| Doença Vascular | População Afetada | Território Vascular Típico | Características Cardinais |
| :--- | :--- | :--- | :--- |
| **Arterite de Takayasu** | **Mulheres jovens (< 40 anos)** | **Aorta e seus ramos principais (subclávias, carótidas, renais)** | **Ausência de pulsos em MMSS, sopros, claudicação braquial, HTA renovascular** |
| **Arterite de Células Gigantes** | Idosos (> 50 anos, média 70 anos) | Ramos cranianos da carótida externa (artéria temporal) | Cefaleia temporal, claudicação da mandíbula, risco de amaurose |
| **Displasia Fibromuscular** | Mulheres jovens (15 a 50 anos) | Artérias renais e carótidas internas | Aspeto em "colar de contas", sem inflamação sistémica (VS normal) |

3. Porque estão erradas as outras alternativas?
- **A) Cariótipo:** Utilizado no rastreio de aneuploidias cromossómicas como Síndrome de Turner (que cursa com coartação da aorta em recém-nascidas/crianças com baixa estatura e disgenesia gonadal), não se justificando numa mulher de 19 anos previamente hígida com síndrome inflamatória adquirida de 2 meses.
- **B) Determinação da renina, BUN, creatinina, ionograma e sedimento urinário:** São exames analíticos adjuvantes úteis para avaliar o eixo renina-angiotensina e repercussão renal, mas não definem o diagnóstico anatómico da vasculite nem confirmam as lesões estenóticas da aorta e troncos supra-aórticos.
- **C) Radiografia abdominal em bipedestação:** Útil no abdómen agudo (excluir pneumoperitoneu ou níveis hidroaéreos na oclusão mecânica), mas completamente cega para patologia arterial inflamatória.
- **E) Laparotomia exploradora:** Procedimento cirúrgico invasivo desprovido de qualquer indicação numa vasculite sistémica de grandes vasos.

4. O que estudar para a PNA?
- **Critérios do American College of Rheumatology (ACR) para Arterite de Takayasu ($\ge$ 3 de 6 critérios):**
  * 1) Idade de início $\le$ 40 anos.
  * 2) Claudicação de extremidades (especialmente membros superiores).
  * 3) Diminuição da pulsação de uma ou ambas as artérias braquiais.
  * 4) Diferença de pressão arterial sistólica > 10 mmHg entre os membros superiores.
  * 5) Sopro audível sobre as artérias subclávias ou aorta abdominal.
  * 6) Alterações angiográficas características (estenose/oclusão da aorta ou ramos proximais) não atribuíveis a aterosclerose ou displasia fibromuscular.
- **Tratamento:** Corticoterapia sistémica em alta dose (Prednisolona 1 mg/kg/dia) associada a agentes poupadores de corticoides (Metotrexato, Tocilizumab ou Azatioprina).

5. Insight para a prova
- **Padrão clássico do exame:** "Mulher jovem (< 40 anos) + Pulsos desaparecidos nos braços + Sopros nas subclávias + VS alta = **ARTERITE DE TAKAYASU** $\rightarrow$ Pedir **AORTOGRAFIA / ANGIO-TC**!"
- **Dica PNA:** Se a vasculite de grandes vasos for numa mulher de 70 anos com dor de cabeça e VS de 100, é Arterite Temporal; se for numa rapariga de 20 anos sem pulsos nos braços, é Takayasu.`,

  // SIM2023-16-033 (idx 2952)
  "SIM2023-16-033": `Resposta correta: C — Prova de Rosa Bengala.

1. Identificação da questão
- Grande área: Medicina Interna / Doenças Infeciosas
- Especialidade: Infeciologia / Microbiologia Clínica
- Subtema: Zoonoses / Brucelose Aguda (*Brucella* spp.) / Diagnóstico Serológico Rápido

2. Raciocínio clínico
- Homem de 27 anos que recorre ao SU com febre ondulante/intermitente (pico 38,6ºC), arrepios, sudorese noturna profusa com odor a palha molhada, cefaleias e astenia com 4 dias de evolução.
- **Dado epidemiológico determinante:** Viagem recente (há 3 semanas) com ingestão de produtos lácteos não pasteurizados (**leite de camelo cru**), um veículo de transmissão bem reconhecido no Médio Oriente e Ásia Central.
- **Suspeita Diagnóstica Primária:** A constelação de febre de origem indeterminada, diaforese noturna, astenia e consumo de laticínios crus em viajante aponta diretamente para **Brucelose (Febre de Malta / Febre Ondulante)**, habitualmente provocada por *Brucella melitensis* ou *Brucella abortus*.
- **Método de Diagnóstico Mais Rápido:**
  * Embora o padrão-ouro definitivo seja o isolamento em hemocultura (que exige meios especiais bifásicos de Ruiz-Castañeda e incubação prolongada durante pelo menos 2 a 4 semanas, dada a natureza intracelular de crescimento lento da bactéria), o **método de diagnóstico mais rápido, sensível e amplamente utilizado no Serviço de Urgência é a Prova de Rosa de Bengala**.
  * A **Prova de Rosa de Bengala** é um teste de aglutinação rápida em placa de vidro que utiliza uma suspensão bacteriana de *Brucella* inativada e corada com o corante Rosa de Bengala a pH ácido (3,65).
  * O teste fornece um resultado positivo (aglutinação visível) em **menos de 4 minutos**, com sensibilidade próxima dos 99% na brucelose aguda. Um teste positivo na presença de clínica compatível permite estabelecer o diagnóstico presuntivo imediato e instituir antibioterapia precocemente.

| Teste Diagnóstico para Brucelose | Tempo de Obtenção | Papel Clínico |
| :--- | :--- | :--- |
| **Prova de Rosa de Bengala** | **< 4 a 5 minutos** | **Triagem rápida no SU com altíssima sensibilidade** |
| **Seroaglutinação de Wright (SAT)** | 24 horas | Confirmação quantitativa de títulos ($\ge$ 1:160) |
| **Teste de Coombs para Brucela** | 24-48 horas | Deteta anticorpos incompletos/bloqueadores na forma crónica |
| **Hemocultura (Meio Ruiz-Castañeda)** | 14 a 30 dias | Padrão-ouro confirmatório (lento e com risco para o laboratório) |

3. Porque estão erradas as outras alternativas?
- **A) Prova de Mantoux:** Avalia a imunidade celular à tuberculose; a tuberculose é uma hipótese a considerar no doente febril com sudorese, mas a prova de Mantoux demora 48 a 72 horas para ser lida e o antecedente de leite cru aponta especificamente para brucelose.
- **B) Pesquisa de micobactérias na expetoração e/ou na urina:** O doente não apresenta sintomas respiratórios ou queixas urinárias orientadoras de tuberculose ativa e a cultura micobacteriológica demora semanas.
- **D) Gram direto do líquido cefalorraquidiano:** A punção lombar é um procedimento invasivo reservado para suspeita de neurobrucelose ou meningite bacteriana aguda, quadro ausente no doente que se encontra lúcido e sem sinais meníngeos.
- **E) Teste para deteção de anticorpos heterófilos (Paul-Bunnell):** Diagnostica a mononucleose infeciosa por vírus Epstein-Barr (EBV); cursa tipicamente com faringite exsudativa, adenopatias cervicais posteriores marcadas e esplenomegalia em adolescentes, não estando associada a leite de camelo.

4. O que estudar para a PNA?
- **Tratamento Clássico da Brucelose Aguda (Regimes recomendados pela OMS):**
  * 1ª Linha: **Doxiciclina oral (100 mg 2x/dia por 6 semanas)** associada a **Estreptomicina IM (1 g/dia durante as primeiras 2 a 3 semanas)** ou associada a **Gentamicina EV (5 mg/kg/dia por 7 a 14 dias)**.
  * Regime Oral Alternativo: **Doxiciclina (6 semanas) + Rifampicina (600-900 mg/dia por 6 semanas)** (maior taxa de recidiva que com aminoglicosídeo).
  * Crianças < 8 anos e grávidas: Rifampicina + Cotrimoxazol (TMP-SMX).

5. Insight para a prova
- **Mnemónica imediata:** "Leite cru ou queijo fresco de cabra/ovelha/camelo + Febre ondulante com suor com cheiro a palha molhada = BRUCELOSE! $\rightarrow$ O teste de triagem mais rápido é o **ROSA DE BENGALA** e o tratamento é **DOXICICLINA + ESTREPTOMICINA/GENTAMICINA** por 6 semanas!"
- **Dica PNA:** O teste de Rosa de Bengala é a resposta certa clássica para triagem rápida de brucelose na PNA. Decore este nome.`,

  // SIM2023-16-034 (idx 2953)
  "SIM2023-16-034": `Resposta correta: B — Prova da hemólise ácida ou teste de Ham.

1. Identificação da questão
- Grande área: Medicina Interna / Hematologia
- Especialidade: Hematologia Clínica
- Subtema: Anemias Hemolíticas Adquiridas / Hemoglobinúria Paroxística Noturna (HPN)

2. Raciocínio clínico
- Homem de 40 anos admitido por **trombose venosa profunda (TVP)** no membro inferior direito associada a dor abdominal e cefaleias (que sugerem tromboses venosas associadas, nomeadamente do sistema porta/esplâncnico ou seios venosos cerebrais).
- Pistas clínicas e analíticas cruciais:
  1) História de **episódios recorrentes de urina escura**, tipicamente matinal (hemoglobinúria decorrente de hemólise intravascular desencadeada pela acidificação fisiológica noturna).
  2) **Anemia hemolítica com reticulocitose marcada** (Hb 10,5 g/dL).
  3) **Citopenias periféricas concomitantes**: ligeira granulocitopenia e trombocitopenia (pancitopenia associada a aplasia medular ou disfunção do clone hematopoietico clonal).
  4) **Diminuição acentuada da fosfatase alcalina leucocitária**.
- **Diagnóstico Unificador:** Trata-se da tríade clássica patognomónica de **Hemoglobinúria Paroxística Noturna (HPN)**:
  * 1. Anemia hemolítica intravascular crónica Coombs-negativa.
  * 2. Trombofilia adquirida grave com tromboses recorrentes em locais atípicos (veias hepáticas no síndrome de Budd-Chiari, veia mesentérica, seios durais).
  * 3. Citopenias associadas a falência medular.
- **Fisiopatologia e Diagnóstico Laboratorial:**
  * A HPN resulta de uma mutação somática adquirida no gene *PIGA* em células estaminais hematopoiéticas, condicionando uma deficiência na síntese da âncora de glicosilfosfatidilinositol (GPI).
  * A ausência da âncora GPI impede a fixação à membrana eritrocitária das proteínas reguladoras do sistema complemento, nomeadamente o **CD55** (*Decay Accelerating Factor* - DAF) e o **CD59** (*Membrane Attack Complex Inhibitory Factor* - MACIF), deixando os eritrócitos indefesos contra a lise mediada pelo complexo de ataque à membrana (C5b-9).
  * **Teste Histórico de Diagnóstico (Opção B):** O **Teste de Ham (ou Prova da Hemólise Ácida)** consiste na incubação dos glóbulos vermelhos do doente em soro humano normal acidificado (pH 6,5 a 6,8); a acidificação ativa a via alternativa do complemento, desencadeando a lise massiva dos eritrócitos doentes deficientes em GPI. (Nota: na prática médica contemporânea, o teste de Ham foi substituído pela citometria de fluxo para pesquisa de CD55/CD59, mas continua a ser cobrado nos exames teóricos como teste clássico de referência).

| Doença Hemolítica | Mecanismo Fisiopatológico | Teste Diagnóstico de Eleição |
| :--- | :--- | :--- |
| **Hemoglobinúria Paroxística Noturna (HPN)** | Mutação *PIGA*; ausência de CD55/CD59 ligados a GPI | **Teste de Ham (Hemólise Ácida)** / Citometria de fluxo |
| **Esferocitose Hereditária** | Anomalia no citoesqueleto da membrana (antigénio de banda 3/espectrina) | Teste da fragilidade osmótica eritrocitária / EMA |
| **Anemia Hemolítica Autoimune (AHAI)** | Autoanticorpos dirigidos contra antigénios eritrocitários | Teste de Coombs Direto (antiglobulina direta) |

3. Porque estão erradas as outras alternativas?
- **A) Estudo da medula óssea por biópsia:** A biópsia de medula pode evidenciar hipoplasia/aplasia associada à HPN, mas não é o exame confirmatório da etiologia da lise eritrocitária mediada por complemento.
- **C) Prova de lise com maltose:** Procedimento laboratorial inexistente na propedêutica hematológica para despiste de anemias hemolíticas.
- **D) Avaliação do VGM e da CHGM e determinação da fragilidade osmótica eritrocitária:** O aumento da fragilidade osmótica e elevação da CHGM são característicos da **Esferocitose Hereditária**, uma anemia hemolítica extravascular congénita associada a esplenomegalia e litíase biliar de bilirubinato de cálcio, sem hemoglobinúria nem trombofilia sistémica.
- **E) Teste da esterase específica leucocitária:** Utilizado na caracterização citomorfológica e citoquímica das leucemias mieloides agudas (LMA), não tendo aplicabilidade no diagnóstico de HPN.

4. O que estudar para a PNA?
- **Terapêutica Dirigida na Hemoglobinúria Paroxística Noturna:**
  * O tratamento farmacológico revolucionou-se com a introdução de anticorpos monoclonais inibidores da fração terminal do complemento C5: **Eculizumab** e **Ravulizumab**.
  * Bloqueiam a clivagem de C5 em C5a e C5b, impedindo a montagem do complexo de ataque à membrana (MAC / C5b-9), cessando imediatamente a hemólise intravascular e reduzindo dramaticamente o risco de eventos trombóticos fatais.
  * *Requisito prévio mandatório:* Vacinação contra o meningococo (*Neisseria meningitidis* dos serogrupos A, C, W, Y e B) pelo menos 2 semanas antes do início do inibidor de C5.
  * Única terapêutica curativa definitiva: Transplante alogénico de progenitores hematopoiéticos (TAPH).

5. Insight para a prova
- **Tríade de ouro da HPN:** "Urina escura matinal (hemoglobinúria) + Tromboses em locais invulgares (veias esplâncnicas/cerebrais) + Pancitopenia = HEMOGLOBINÚRIA PAROXÍSTICA NOTURNA! $\rightarrow$ Diagnosticada historicamente pelo **TESTE DE HAM (HEMÓLISE ÁCIDA)** e modernamente pela citometria de fluxo para **CD55 e CD59**!"
- **Dica PNA:** Ao ver "trombose venosa inexplicada + anemia hemolítica com fosfatase alcalina leucocitária baixa", pense de imediato em HPN e no Teste de Ham.`,

  // SIM2023-16-035 (idx 2954)
  "SIM2023-16-035": `Resposta correta: E — Histiocitose X.

1. Identificação da questão
- Grande área: Medicina Interna / Pneumologia
- Especialidade: Pneumologia / Radiologia Torácica
- Subtema: Doenças Pulmonares Quísticas / Histiocitose de Células de Langerhans Pulmonar (Histiocitose X)

2. Raciocínio clínico
- Homem jovem de 18 anos com antecedentes de **tabagismo ativo importante** (1 maço de cigarros/dia), admitido no SU por dor torácica ipsilateral súbita e dispneia secundárias a um **pneumotórax espontâneo direito**.
- **Padrão Imagiológico no Raio-X de Tórax:**
  * O exame radiológico revela, além do pneumotórax, a presença de **infiltrados reticulonodulares bilaterais associados a múltiplas imagens quísticas de predomínio evidente nos campos pulmonares médios e superiores**, poupando as bases e os ângulos costofrénicos.
- **Correlação Clínico-Radiológica Patognomónica:**
  * O perfil de homem jovem fumador que se apresenta com pneumotórax e alterações intersticiais quísticas/nodulares com gradiente ápico-basal (predomínio nos lobos superiores) é a imagem de marca da **Histiocitose de Células de Langerhans Pulmonar (antigamente designada Histiocitose X ou Granuloma Eosinofílico Pulmonar)**.
  * Mais de 90% a 95% dos doentes com Histiocitose X pulmonar são **jovens fumadores** (a exposição ao fumo do tabaco é o gatilho antigénico primário que desencadeia a proliferação clonal anómala de histiócitos/células dendríticas CD1a+ e CD207/Langerina+ nos bronquíolos respiratórios).
  * A evolução das lesões decorre da formação de granulomas peribronquiolares que escavam progressivamente, formando nódulos estrelados e quistos de paredes espessas que coalescem e adelgaçam, rompendo para o espaço pleural e originando pneumotórax espontâneo em 15% a 25% dos casos.

| Doença Pulmonar Quística | Epidemiologia Típica | Padrão Radiológico (TC / Raio-X) | Relação com Tabagismo |
| :--- | :--- | :--- | :--- |
| **Histiocitose de Células de Langerhans (Histiocitose X)** | **Homens e mulheres jovens (20-40 anos)** | **Nódulos e quistos bizarros de predomínio nos campos superiores (poupa bases)** | **Quase exclusiva de FUMADORES (> 90%)** |
| **Linfangioleiomiomatose (LAM)** | Mulheres em idade fértil (associação com esclerose tuberosa) | Quistos arredondados, uniformes e de paredes finas difusos por todo o parênquima | Sem relação com o tabagismo |
| **Fibrose Pulmonar Idiopática (FPI)** | Idosos (> 65 anos) | Favo de mel subpleural e bronquiectasias de tração com predomínio BASAL | História de tabagismo frequente, mas sem quistos em campos superiores |
| **Proteinose Alveolar Pulmonar** | Adultos jovens/médios | Padrão em "pavimentação em mosaico" (*crazy paving*) sem pneumotórax | Não quística; acúmulo de surfactante |

3. Porque estão erradas as outras alternativas?
- **A) Linfangioleiomiomatose (LAM):** Doença quística que também causa pneumotórax recorrente e quiloses, mas ocorre de forma praticamente exclusiva em **mulheres em idade fértil** (estimulada por estrogénios), apresentando quistos homogéneos distribuídos simetricamente por todo o pulmão (incluindo as bases), sem nódulos e sem associação patogénica com o tabagismo.
- **B) Fibrose pulmonar idiopática:** Acomete indivíduos idosos (> 60-65 anos), manifesta-se por estertores crepitantes "em velcro" e hipocratismo digital, com padrão UIP (favo de mel e reticulação) de predomínio estritamente **periférico e bibasal**, sem imagens quísticas isoladas nos lobos superiores em jovens.
- **C) Proteinose alveolar:** Caracteriza-se por acumulação alveolar de material fosfolipídico rico em surfactante, cursando na TC com padrão de pavimentação em mosaico (*crazy paving*) e consolidações, sem destruição quística focal nem propensão típica a pneumotórax.
- **D) Linfoma mediastínico:** Cursaria com alargamento hilar ou massa mediastínica anterior na radiografia, adenopatias periféricas e sintomas B marcados, sem múltiplos pequenos quistos com infiltrados reticulonodulares em lobos superiores.

4. O que estudar para a PNA?
- **Abordagem da Histiocitose de Células de Langerhans Pulmonar:**
  * 1ª Medida Terapêutica Mandatória e mais eficaz: **CESSAÇÃO TABÁGICA COMPLETA** (induz regressão ou estabilização radiológica espontânea das lesões numa percentagem substancial de doentes).
  * Diagnóstico definitivo: TC de alta resolução de tórax; em casos duvidosos, biópsia pulmonar ou lavado broncoalveolar com deteção de **células de Langerhans CD1a+ / proteína S100+ (> 5% de células)** e corpos de Birbeck em microscopia eletrónica ("grânulos em raqueta de ténis").

5. Insight para a prova
- **Associação radiológica clássica:** "Jovem FUMADOR + Pneumotórax espontâneo + Quistos e nódulos que predominam nos TOXOS/LOBOS SUPERIORES e poupam as bases = HISTIOCITOSE X (Células de Langerhans)!"
- **Dica PNA:** Contraste fundamental: Se for mulher jovem com quistos regulares = Linfangioleiomiomatose (LAM); se for homem jovem fumador com nódulos e quistos nos ápices = Histiocitose X.`,

  // SIM2023-16-036 (idx 2955)
  "SIM2023-16-036": `Resposta correta: C — Propor para eletroconvulsivoterapia (ECT).

1. Identificação da questão
- Grande área: Psiquiatria / Ginecologia e Obstetrícia
- Especialidade: Psiquiatria Clínica / Perinatologia
- Subtema: Perturbação Bipolar na Gravidez / Depressão Grave Psicótica com Risco Suicida / Eletroconvulsivoterapia (ECT)

2. Raciocínio clínico
- Mulher grávida de 15 semanas com diagnóstico prévio de Doença Bipolar, a quem o lítio foi descontinuado abruptamente no início da gestação.
- Apresenta descompensação depressiva pós-suspensão com extrema gravidade:
  1) Sintomas motores graves e catatoniformes: **inibição psicomotora marcada, tendência para o mutismo e recusa alimentar progressiva** (risco iminente de desnutrição materna, desidratação e sofrimento/morte fetal).
  2) Sintomas afetivos e cognitivos de altíssimo risco: **ideação suicida ativa**.
  3) Sintomas psicóticos congruentes e incongruentes com o humor: delírios persecutórios/disfóricos em relação ao feto (considera-o "um monstro"), o que prenuncia alto risco de infanticídio ou feticídio.
- **Indicação da Eletroconvulsivoterapia (ECT) na Grávida:**
  * Perante um quadro depressivo major grave com características psicóticas, inanição/rejeição alimentar e ideação suicida ativa numa grávida, a intervenção de eleição inegociável é a **Eletroconvulsivoterapia (ECT)**.
  * A ECT é o tratamento **mais rápido, seguro e altamente eficaz** para remissão imediata de episódios depressivos graves refratários ou com risco de morte materna por suicídio ou desnutrição.
  * *Segurança na gravidez:* Contrariamente aos mitos populares, a ECT é extraordinariamente segura em todos os trimestres da gestação. Com os cuidados anestésicos adequados (hiperoxigenação, proteção gástrica com citrato de sódio, atropina para evitar bradicardia vagal materna e monitorização cardiotocográfica fetal contínua), a ECT poupa o feto à exposição a polifarmácia teratogénica em doses massivas e tem uma taxa de resposta clínica superior a 80-90% em poucos dias.

| Modalidade Terapêutica | Tempo de Resposta | Eficácia / Segurança no Caso Apresentado |
| :--- | :--- | :--- |
| **Eletroconvulsivoterapia (ECT)** | **Dias (3 a 5 sessões)** | **Tratamento de eleição; aborta ideação suicida e inanição materna com segurança fetal** |
| **Antipsicóticos isolados** | Semanas | Ação antipsicótica útil, mas resposta lenta e insuficiente para reverter a recusa alimentar aguda |
| **Psicoterapia Cognitivo-Comportamental** | Meses | Inútil na fase aguda de uma depressão psicótica com mutismo e inibição psicomotora severa |
| **Antidepressivos em monoterapia** | 3 a 6 semanas | **Contraindicados** em monoterapia na doença bipolar pelo risco de viragem maníaca rápida |

3. Porque estão erradas as outras alternativas?
- **A) Iniciar antipsicóticos:** Os antipsicóticos atípicos (como quetiapina, olanzapina ou haloperidol) podem ser coadjuvantes, mas como estratégia isolada demoram semanas a induzir remissão completa, não garantindo a segurança imediata de uma mulher com ideação suicida ativa e recusa alimentar que coloca em risco a viabilidade gestacional.
- **B) Solicitar uma consulta de Psicologia Clínica para iniciar um programa de psicoterapia cognitivo-comportamental:** A psicoterapia exige capacidade cognitiva preservada, aliança terapêutica e discurso fluente; num doente em mutismo catatónico com delírios de que o feto é um monstro, a psicoterapia é absolutamente inviável e ineficaz.
- **D) O quadro é compatível com uma fase depressiva da sua doença. Deve ser iniciado tratamento com antidepressivos:** Erro clínico perigoso. O uso de antidepressivos em monoterapia na perturbação bipolar induz **viragem maníaca ("switch"), aceleração de ciclos rápidos e agravamento do risco suicida**. Além disso, o início de ação demora 3 a 4 semanas.
- **E) Tendo em conta a fraca evolução clínica, recomeçar o tratamento com lítio e realizar controlos mais frequentes da litemia:** Embora o lítio possa ser reiniciado no segundo trimestre com monitorização estrita da litemia e ecocardiograma fetal detalhado (baixo risco de anomalia de Ebstein), a sua titulação e latência terapêutica demoram 10 a 14 dias para atingir níveis terapêuticos (0,8-1,0 mEq/L), sendo insuficiente para a emergência médica aguda apresentada.

4. O que estudar para a PNA?
- **Indicações Formais de ECT de Primeira Linha:**
  * 1) Depressão grave psicótica com risco iminente de suicídio.
  * 2) Depressão com recusa alimentar e desidratação/inanição com risco de vida.
  * 3) Catatonia maligna / Síndrome neuroléptica maligna.
  * 4) Mania delirante grave refratária.
  * 5) Gravidez quando os fármacos estão contraindicados ou são ineficazes perante risco vital materno-fetal.
- **Contraindicações da ECT:** Não existem contraindicações absolutas; contraindicações relativas major incluem hipertensão intracraniana e enfarte agudo do miocárdio recente (< 3 meses).

5. Insight para a prova
- **Regra de ouro em psiquiatria:** "Grávida ou idoso com depressão grave + ideação suicida + delírios psicóticos + NÃO COME/NÃO FALA = **ELETROCONVULSIVOTERAPIA (ECT)** sem hesitar!"
- **Dica PNA:** A ECT é sempre a resposta correta quando o enunciado coloca em perigo imediato a vida do doente (suicídio ou recusa alimentar severa) e necessita de uma resposta terapêutica ultrarrápida.`,

  // SIM2023-16-037 (idx 2956)
  "SIM2023-16-037": `Resposta correta: E — Remover o CVC e iniciar tratamento com cloxacilina +/- gentamicina, durante 4-6 semanas.

1. Identificação da questão
- Grande área: Medicina Interna / Doenças Infeciosas e Cardiologia
- Especialidade: Infeciologia / Cardiologia Clínica / Medicina Intensiva
- Subtema: Endocardite Infecciosa de Câmaras Direitas Associada a Cateter Venoso Central / *Staphylococcus aureus* Sensível à Meticilina (MSSA)

2. Raciocínio clínico
- Doente oncológico de 57 anos com adenocarcinoma do cólon metastizado sob quimioterapia por Cateter Venoso Central (CVC).
- Admitido por febre e arrepios com bacteriemia comprovada em hemoculturas periféricas e do cateter por ***Staphylococcus aureus* sensível à meticilina (MSSA)**.
- O ecocardiograma transtorácico e transesofágico documentam **vegetação na válvula tricúspide** $\rightarrow$ Diagnóstico definitivo de **Endocardite Infecciosa (EI) da Válvula Tricúspide (câmaras direitas) associada a cateter venoso central**.
- **Gestão Terapêutica Integrada:**
  1) **Remoção Imediata do Dispositivo Intravascular (CVC):** O cateter colonizado é a fonte primária da bacteriemia por *S. aureus* e atua como corpo estranho com biofilme bacteriano. A manutenção do cateter venoso central perpetua a bacteriemia, conduz à falência terapêutica e duplica a mortalidade da endocardite estafilocócica. A sua **remoção precoce é obrigatória**.
  2) **Antibioterapia Dirigida Padrão para MSSA:**
     - Uma vez confirmado que o isolamento é de **MSSA** (sensível à meticilina/oxacilina), as penicilinas antiestafilocócicas endovenosas (**Cloxacilina** ou Oxacilina) são o tratamento de eleição absoluto. Vários estudos demonstram que as penicilinas isoxazolilicas (cloxacilina) são francamente **superiores à vancomicina** em eficácia bactericida e sobrevivência na bacteriemia e endocardite por MSSA.
     - A associação com **Gentamicina** nas fases iniciais pode ser utilizada pelo seu efeito sinérgico bactericida rápido.
     - A duração preconizada para endocardite tricúspide por *S. aureus* em válvula nativa associada a material estranho/bacteriemia complicada é de **4 a 6 semanas de antibioterapia endovenosa**.

| Intervenção Terapêutica | Recomendação das Diretrizes (ESC / AHA) | Racional Clínico |
| :--- | :--- | :--- |
| **Remoção do Cateter Venoso Central** | **Obrigatória de imediato** | Eliminar o foco persistente de biofilme estafilocócico |
| **Fármaco de Eleição para MSSA** | **Cloxacilina EV (2 g de 4/4h)** (+/- gentamicina) | Muito mais bactericida que vancomicina contra estirpes sensíveis |
| **Duração do Tratamento da EI** | **4 a 6 semanas por via endovenosa** | Erradicação profunda de vegetações valvulares |
| **Cirurgia Valvular Cardíaca** | Reservada para falência hemodinâmica grave ou vegetações > 20 mm | Válvula tricúspide tolera bem regurgitação; raramente cirúrgica |

3. Porque estão erradas as outras alternativas?
- **A) Manter o cateter venoso central (CVC) e iniciar o tratamento com vancomicina +/- gentamicina, durante 4-6 semanas:** Manter o cateter colonizado impede a cura da endocardite; além disso, a vancomicina é inferior à cloxacilina no tratamento de infeções por MSSA, associando-se a maior taxa de falência terapêutica e recidiva.
- **B) Remover o CVC e completar o tratamento com cloxacilina, durante 15 dias:** A duração de 14 dias (2 semanas) é apenas aceitável em casos muito selecionados de endocardite isolada de válvula tricúspide não complicada sem material protésico e com resposta defervescente rápida em doentes não imunocomprometidos. Num doente oncológico com adenocarcinoma estadio IV sob quimioterapia e bacteriemia com vegetação, o tratamento exige 4 a 6 semanas.
- **C) Realizar cirurgia valvular urgente:** A endocardite de câmaras direitas (tricúspide) responde favoravelmente à terapêutica médica em mais de 80-90% dos casos. A cirurgia está reservada para casos raros refratários de insuficiência cardíaca direita intratável por falência valvular, vegetações gigantes (> 20 mm) com embolização pulmonar séptica recorrente ou microrganismos multirresistentes/fúngicos.
- **D) Manter o CVC e iniciar tratamento com cloxacilina +/- gentamicina, durante 4-6 semanas:** A manutenção do CVC na vigência de bacteriemia e endocardite por *S. aureus* é um erro imperdoável de conduta médica.

4. O que estudar para a PNA?
- **Tratamento da Endocardite Infecciosa por *Staphylococcus aureus*:**
  * Se **MSSA:** Cloxacilina 12 g/dia EV (2 g de 4/4h) durante 4-6 semanas.
  * Se **MRSA:** Vancomicina (15-20 mg/kg EV de 12/12h com monitorização de vale / AUC) ou Daptomicina em dose alta (8-10 mg/kg/dia EV).
  * Se envolver **Válvula Protésica:** Adicionar **Rifampicina** (penetra no biofilme) + Gentamicina (nas primeiras 2 semanas) ao regime base durante pelo menos 6 semanas.

5. Insight para a prova
- **Algoritmo de exame infalível:** "Cateter venoso central + Febre + *S. aureus* com vegetação cardíaca? $\rightarrow$ 1º **TIRAR O CATETER FORA**; 2º Se for sensível (MSSA), prescrever **CLOXACILINA** (não dê vancomicina se for sensível!) por **4-6 semanas**!"
- **Dica PNA:** Regra de ouro: NUNCA mantenha um cateter intravascular que deu endocardite ou sépsis por *Staphylococcus aureus*. A remoção é mandatória.`,

  // SIM2023-16-038 (idx 2957)
  "SIM2023-16-038": `Resposta correta: E — Explicar à família os sintomas e a evolução habitual da doença.

1. Identificação da questão
- Grande área: Medicina Geral e Familiar / Psiquiatria / Geriatria
- Especialidade: Geriatria / Psiquiatria da Idade Avançada / Medicina Geral e Familiar
- Subtema: Demência de Alzheimer / Sintomas Comportamentais e Psicológicos da Demência (SCPD) / Intervenção Não Farmacológica

2. Raciocínio clínico
- Homem idoso de 83 anos com diagnóstico estabelecido de **Demência de Alzheimer**.
- Apresenta um padrão de comportamento dicotómico muito esclarecedor:
  * Durante a semana: frequenta o Centro de Dia, onde é descrito pelos técnicos e outros utentes como **uma pessoa afável, tranquila e com excelentes relações sociais**.
  * Ao fim-de-semana: quando o filho regressa a casa, o doente fica marcadamente mais agitado e ocorrem discussões frequentes com **episódios de agressividade verbal e heteroagressividade mútua entre pai e filho**.
- **Análise da Dinâmica Familiar e Etiologia da Agitação:**
  * O facto de o doente se comportar de forma calma e afável durante a semana no Centro de Dia exclui uma deterioração neurobiológica intrínseca irreversível e aponta claramente para um **fator desencadeante ambiental/relacional no domicílio**.
  * A interação com o filho (que está ausente toda a semana e confronta o doente com as suas limitações cognitivas, esquecimentos ou exigências) gera frustração, ansiedade e reações catastróficas no idoso desorientado.
- **Abordagem de Primeira Linha:**
  * O pilar inegociável de primeira linha na abordagem dos Sintomas Comportamentais e Psicológicos da Demência (SCPD) é sempre a **Intervenção Não Farmacológica**.
  * É fundamental **explicar à família (especialmente ao filho) os sintomas, as alterações cognitivas da doença de Alzheimer e a forma correta de comunicar com o doente** (técnicas de validação afetiva, evitar o confronto direto, não desmentir memórias falsas, desviar a atenção para estímulos positivos e simplificar as rotinas de fim-de-semana).
  * A psicoeducação familiar é altamente eficaz para desarmar a tensão relacional e eliminar a agressividade sem recorrer a medicação sedativa.

| Estratégia Terapêutica nos SCPD | Papel Clínico | Risco / Benefício |
| :--- | :--- | :--- |
| **Psicoeducação e Abordagem Não Farmacológica** | **Primeira Linha Obrigatória** | Alta eficácia, melhora a dinâmica familiar, sem efeitos adversos |
| **Antipsicóticos Típicos (ex.: Haloperidol)** | Reservados para psicose/agressividade extrema refratária com risco vital | **Aumento da mortalidade**, sedação grave, quedas e extrapiramidalismo |
| **Institucionalização Imediata em Lar** | Reservada para falência do suporte informal após esgotar recursos | Precipita desorientação aguda e perda de autonomia desnecessária |

3. Porque estão erradas as outras alternativas?
- **A, B e C) Prescrever haloperidol (SOS, ao fim-de-semana ou diariamente):** O uso de haloperidol (um antipsicótico de primeira geração com potente efeito de bloqueio dopaminérgico D2) está **formalmente desaconselhado** como primeira abordagem na demência. Os antipsicóticos em idosos dementes aumentam comprovadamente o risco de **acidente vascular cerebral (AVC), eventos cardiovasculares adversos e mortalidade global** (*black-box warning* da FDA/EMA), para além de induzirem parkinsonismo farmacológico incapacitante, rigidez e quedas.
- **D) Internar o doente num lar, dado que quando está no Centro de Dia está bem:** Conduta precipitada e desproporcionada. A permanência do idoso no seu ambiente comunitário mantendo a frequência do Centro de Dia (onde está perfeitamente integrado) é o modelo preferencial, bastando corrigir a dinâmica disfuncional com o filho aos fins-de-semana.

4. O que estudar para a PNA?
- **Manejo dos Sintomas Comportamentais e Psicológicos da Demência (SCPD):**
  * 1º Passo: Excluir causas médicas intercorrentes subjacentes (infeção urinária, obstipação, dor oculta, desidratação, efeitos adversos farmacológicos).
  * 2º Passo: Modificação ambiental e psicoeducação do cuidador (não confrontar, manter rotinas calmas, validação).
  * 3º Passo: Se agressividade severa com perigo físico iminente não controlável com medidas não farmacológicas $\rightarrow$ ponderar antipsicótico atípico em dose mínima pelo menor tempo possível (ex.: **Risperidona** 0,25-0,5 mg/dia, o único formalmente aprovado na UE para agitação de curto prazo na demência de Alzheimer).

5. Insight para a prova
- **Princípio basilar de geriatria e MGF:** "Doente com demência agitado em casa mas calmo no Centro de Dia? $\rightarrow$ O problema é o ambiente ou o cuidador! **PRIMEIRO EXPLICAR À FAMÍLIA A DOENÇA E ORIENTAR A COMUNICAÇÃO** antes de passar qualquer antipsicótico!"
- **Dica PNA:** Se uma opção propõe "prescrever haloperidol para acalmar o doente com demência" em contexto ambulatorial não emergente, elimine-a prontamente.`,

  // SIM2023-16-039 (idx 2958)
  "SIM2023-16-039": `Resposta correta: E — Idiopática.

1. Identificação da questão
- Grande área: Medicina Interna / Cardiologia
- Especialidade: Cardiologia Clínica
- Subtema: Cardiomiopatias / Cardiomiopatia Dilatada (CMD) / Epidemiologia e Etiologia

2. Raciocínio clínico
- Mulher de 46 anos, sem antecedentes prévios conhecidos, que se apresenta com síndrome de insuficiência cardíaca congestiva biventricular progressiva (dispneia para mínimos esforços, hipotensão arterial, ingurgitamento venoso jugular, crepitações pulmonares bibasais e sopro sistólico mitral de regurgitação funcional).
- Radiografia com cardiomegalia acentuada; ecocardiograma comprova dilatação biventricular das câmaras cardíacas com disfunção sistólica grave (fração de ejeção diminuída) e insuficiência mitral secundária por dilatação do anel $\rightarrow$ Quadro típico e consolidado de **Cardiomiopatia Dilatada (CMD)**.
- **Etiologia da Cardiomiopatia Dilatada a Nível Global:**
  * Do ponto de vista nosológico e epidemiológico clássico, após a exclusão de causas isquémicas coronárias (doença arterial coronária aterosclerótica), valvulares primárias e hipertensivas descompensadas, a **causa mais comum de Cardiomiopatia Dilatada primária é a IDIOPÁTICA (cerca de 50% de todos os casos)**.
  * *Conhecimento contemporâneo:* Hoje sabe-se que entre 30% a 50% das cardiopatias outrora classificadas como idiopáticas possuem uma **base genética/familiar subjacente**, com mutações hereditárias autossómicas dominantes (sendo a mutação no gene da **Titina - *TTN*** a causa genética mais prevalente, seguida por mutações na lamina A/C - *LMNA* e cadeia pesada da miosina - *MYH7*).
  * Contudo, quando não existe uma história familiar evidente previamente catalogada nem um agente exógeno identificável, a classificação diagnóstica padrão da doença permanece **Cardiomiopatia Dilatada Idiopática**.

| Categoria Etiológica da CMD | Prevalência Estimada | Exemplos / Mecanismos |
| :--- | :--- | :--- |
| **Idiopática** | **~50% dos casos** | Diagnóstico de exclusão; inclui casos genéticos não diagnosticados |
| **Genética / Familiar** | 30% a 50% dos casos idiopáticos | Mutações na Titina (*TTN*), Lamina A/C (*LMNA*), Desmina |
| **Tóxica (Álcool, Fármacos)** | 10% a 15% | Alcoolismo crónico, antraciclinas (Doxorrubicina), cocaína |
| **Infeciosa / Pós-Miocardite** | 5% a 10% | Coxsackie B, Parvovírus B19, Doença de Chagas (*T. cruzi*) |
| **Periparto** | Rara (< 1%) | No último mês de gravidez até 5 meses pós-parto |

3. Porque estão erradas as outras alternativas?
- **A) Abuso de álcool:** O consumo crónico excessivo de etanol é a causa tóxica mais frequente de cardiomiopatia dilatada (cardiomiopatia alcoólica), sendo potencialmente reversível com a abstinência total precoce, mas representa menos de 10-15% do volume global de doentes com CMD.
- **B) Doxorrubicina:** As antraciclinas são fármacos quimioterápicos cardiotóxicos (induzem dano mitocondrial e apoptose de miócitos dose-dependente irreversível), mas constituem uma causa iatrogénica restrita a doentes oncológicos tratados previamente.
- **C) Pós-parto (Cardiomiopatia Periparto):** Entidade clínica rara que se desenvolve exclusivamente no final da gestação ou nos primeiros meses após o parto em mulheres puérperas, não correspondendo ao padrão etiológico mais frequente da população global.
- **D) Familiar:** Embora as causas genéticas/familiares representem uma percentagem substancial dos casos antes rotulados de idiopáticos, nos manuais de referência de Medicina Interna (Harrison / Cecil) e nas provas da especialidade médica, a resposta clássica para a causa global mais comum de CMD é **Idiopática**.

4. O que estudar para a PNA?
- **Etiologias Reversíveis de Cardiomiopatia Dilatada:**
  * Alcoólica (cessação tabágica e alcoólica).
  * Taquimiocardiopatia (induzida por taquiarritmias crónicas rápidas como FA persistente; revertida com controlo de frequência/ritmo).
  * Hipocalcemia, hipofosfatemia, hipotiroidismo/tirotoxicose graves.
  * Miocardiopatia de Takotsubo (discinesia apical induzida por stress emocional/catecolaminas).
- **Tratamento Médico da Insuficiência Cardíaca com Fração de Ejeção Reduzida (ICFEr):**
  * Os 4 pilares modificadores de prognóstico: 1) Inibidor de SGLT2 (Dapagliflozina/Empagliflozina); 2) ARNI (Sacubitril/Valsartan) ou IECA; 3) Betabloqueador (Bisoprolol, Carvedilol, Metoprolol succinato); 4) Antagonista dos recetores de mineralocorticoides (Espironolactona/Eplerenona).

5. Insight para a prova
- **Fórmula de exame:** "Qual é a etiologia mais comum da cardiomiopatia dilatada? $\rightarrow$ **IDIOPÁTICA** (com forte componente genético subjacente)!"
- **Dica PNA:** Se a questão perguntar a causa mais comum de miocardiopatia em geral, é a doença coronária isquémica; se perguntar a causa de miocardiopatia dilatada primária, é idiopática.`,

  // SIM2023-16-040 (idx 2959)
  "SIM2023-16-040": `Resposta correta: C — Polipose adenomatosa familiar.

1. Identificação da questão
- Grande área: Cirurgia Geral / Gastrenterologia / Genética Médica
- Especialidade: Gastrenterologia / Cirurgia Colorretal / Oncologia Médica
- Subtema: Síndromes Hereditárias de Cancro Colorretal / Polipose Adenomatosa Familiar (PAF) / Manifestações Extraintestinais

2. Raciocínio clínico
- Paciente muito jovem de 18 anos com hemorragia digestiva baixa (**retorragia**) e diagnóstico endoscópico de **múltiplos pólipos adenomatosos no cólon**, associado a história familiar de polipose em parentes de primeiro grau.
- **Achado Oftalmológico Patognomónico:**
  * A observação em consulta de Oftalmologia identifica lesões de **Hipertrofia Congénita do Epitélio Pigmentar da Retina (CHRPE - *Congenital Hypertrophy of Retinal Pigment Epithelium*)**.
- **Correlação Genético-Clínica:**
  * A presença de pólipos cólicos adenomatosos múltiplos associados a CHRPE na fundoscopia é a imagem de marca clássica da **Polipose Adenomatosa Familiar (PAF)** (incluindo a variante anteriormente denominada Síndrome de Gardner).
  * A PAF é uma doença hereditária autossómica dominante causada por mutações germinativas no gene supressor de tumor **APC** (*Adenomatous Polyposis Coli*), localizado no braço longo do cromossoma 5 (5q21).
  * As lesões de CHRPE surgem em mais de **75% a 80% dos indivíduos portadores da mutação no gene APC** (especialmente com mutações situadas entre os codões 463 e 1444).
  * Apresentam-se como manchas hiperpigmentadas ovais ou arredondadas na retina, tipicamente bilaterais e múltiplas. Não causam qualquer perturbação visual, mas constituem um **marcador fenotípico precoce extremamente valioso**, presente desde o nascimento, permitindo identificar precocemente os membros familiares portadores da mutação antes do aparecimento dos pólipos cólicos.
  * Sem intervenção cirúrgica profilática (colectomia total com anastomose ileorretal ou proctocolectomia restauradora com bolsa ileoanal), o risco cumulativo de desenvolvimento de adenocarcinoma colorretal na PAF atinge **100% por volta dos 40 anos de idade**.

| Síndrome Hereditária de Cancro | Gene / Herança | Manifestações Intestinais | Manifestações Extraintestinais Características |
| :--- | :--- | :--- | :--- |
| **Polipose Adenomatosa Familiar (PAF)** | **APC (5q21)** / Autossómica dominante | Centenas a milhares de pólipos adenomatosos (> 100) | **CHRPE na retina, osteomas da mandíbula, tumores desmoides, quistos sebáceos** |
| **Síndrome de Lynch (HNPCC)** | Genes de reparação MMR (*MLH1, MSH2, MSH6, PMS2*) | Poucos adenomas com progressão acelerada para cancro | Cancro do endométrio, ovário, estômago, urotélio; sem CHRPE |
| **Síndrome de Peutz-Jeghers** | *STK11/LKB1* | Pólipos hamartomatosos gastrointestinais | **Hiperpigmentação melânica mucocutânea (lábios e mucosa jugal)** |
| **Síndrome de Cowden** | *PTEN* | Pólipos hamartomatosos colorretais | Triquilemomas faciais, cancro da mama e tiróide (folicular) |

3. Porque estão erradas as outras alternativas?
- **A) Síndrome de Muir-Torre:** Variante fenotípica da Síndrome de Lynch associada a adenomas e carcinomas sebáceos cutâneos e queratoacantomas, sem CHRPE na retina e sem polipose adenomatosa profusa.
- **B) Polipose juvenil:** Síndrome hamartomatosa hereditária associada a mutações nos genes *SMAD4* ou *BMPR1A*, com pólipos hamartomatosos característicos com dilatações quísticas glandulares, sem relação com CHRPE nem mutações do APC.
- **D) Síndrome de Lynch:** Caracteriza-se pelo desenvolvimento precoce de cancro colorretal sem polipose profusa prévia (habitualmente < 10 adenomas) e por neoplasias extracolónicas ginecológicas (cancro do endométrio e ovário); não cursa com CHRPE.
- **E) Síndrome de Cowden:** Síndrome de tumores múltiplos hamartomatosos (doença associada ao gene *PTEN*), caracterizada por papilas orais em calçada, triquilemomas e macrocefalia, com risco aumentado de neoplasias da mama e tiróide, sem CHRPE na retina.

4. O que estudar para a PNA?
- **Vigilância e Manejo da Polipose Adenomatosa Familiar:**
  * Início da vigilância: Sigmoidoscopia ou colonoscopia anual a partir dos **10-12 anos de idade** nos doentes com mutação documentada no gene APC.
  * Tratamento definitivo: **Cirurgia profilática** (Proctocolectomia total com bolsa ileoanal ou Colectomia total com anastomose ileorretal) quando surgem adenomas com displasia de alto grau ou múltiplos adenomas de grandes dimensões (habitualmente no final da adolescência / início dos 20 anos).
  * Vigilância pós-colectomia: Endoscopia digestiva alta com visualização da ampola de Vater (ecoendoscopia/duodenoscopia) a cada 1 a 3 anos a partir dos 25-30 anos pelo risco de **adenocarcinoma duodenal / periampolar**.

5. Insight para a prova
- **Pista semiológica patognomónica:** "Pólipos no cólon num jovem + **HIPERTROFIA DO EPITÉLIO PIGMENTAR DA RETINA (CHRPE)** ou osteomas na mandíbula = POLIPOSE ADENOMATOSA FAMILIAR (PAF) / Gene APC!"
- **Dica PNA:** O oftalmologista que vê manchas hiperpigmentadas escuras na retina de uma criança com história familiar de pólipos diagnostica a PAF antes de o doente ter o primeiro pólipo intestinal.`,
};

// Executar as atualizações
let updatedCount = 0;
for (const [id, explicacao] of Object.entries(batchUpdates)) {
  const index = data.questoes.findIndex(q => q.id === id);
  if (index !== -1) {
    data.questoes[index].explicacao = explicacao;
    if (!checkpoint.doneIds.includes(id)) {
      checkpoint.doneIds.push(id);
    }
    checkpoint.totalUpdated++;
    checkpoint.lastUpdated = id;
    checkpoint.lastIndex = index;
    updatedCount++;
  } else {
    console.error('ERRO: Questão não encontrada: ' + id);
  }
}

checkpoint.lastTimestamp = new Date().toISOString();

fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(checkpoint, null, 2), 'utf8');

console.log('Batch 279 e fix PNA2019-048 concluídos com sucesso: ' + updatedCount + ' questões atualizadas.');
console.log('Total acumulado no checkpoint: ' + checkpoint.doneIds.length + ' / 5073 (' + ((checkpoint.doneIds.length / 5073) * 100).toFixed(1) + '%)');
