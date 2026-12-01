const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const CHECKPOINT_PATH = path.join(__dirname, '..', 'checkpoint_explicacoes_novas.json');

const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
const checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf8'));

const batchUpdates = {
  // SIM2023-16-016 (idx 2935)
  "SIM2023-16-016": `Resposta correta: A — Pedir hemoglobina glicada e sugerir uma dieta saudável e a prática regular de exercício físico, mantendo a terapêutica com metformina.

1. Identificação da questão
- Grande área: Medicina Interna / Ginecologia e Obstetrícia
- Especialidade: Endocrinologia e Nutrição / Medicina Geral e Familiar / Cuidados Pré-consecionais
- Subtema: Consulta Pré-consecional na Diabetes Mellitus Tipo 2 / Gestão da Metformina e Otimização Metabólica

2. Raciocínio clínico
- Mulher de 39 anos, nuligesta, com diagnóstico de Diabetes Mellitus tipo 2 (DM2) sob metformina e obesidade classe I (IMC 34 kg/m²), que recorre ao médico assistente para planeamento pré-consecional. Apresenta lesão de órgão-alvo recente excluída e exame físico sem alterações.
- **Princípios fundamentais da consulta pré-consecional na mulher com diabetes prévia:**
  1) **Avaliação do Controlo Glicémico Prévio:** A avaliação da **hemoglobina glicada (HbA1c)** é o pilar mandatário. O alvo pré-consecional preconizado pelas diretrizes internacionais (ADA/NICE) é **HbA1c < 6,5%** (ou < 6,0% se exequível sem hipoglicemias graves), dado que valores superiores de HbA1c durante a embriogénese precoce (primeiras 8 semanas) aumentam exponencialmente o risco de anomalias congénitas major (especialmente cardiopatias congénitas e defeitos do tubo neural) e abortamento espontâneo precoce.
  2) **Modificação do Estilo de Vida:** Dieta hipocalórica equilibrada orientada por nutricionista e **prática regular de exercício físico moderado** (150 min/semana) são fortemente recomendados para controlo ponderal e aumento da sensibilidade à insulina. O exercício físico regular NÃO aumenta o risco de abortamento do primeiro trimestre; pelo contrário, melhora os desfechos materno-fetais.
  3) **Manutenção da Metformina:** A metformina é uma biguanida de categoria B de segurança na gravidez. Pode ser mantida com segurança durante o período pré-consecional e na fase inicial de transição na DM2. Caso o controlo não atinja o alvo com metformina e estilo de vida, ou quando a gravidez for confirmada, introduz-se insulina basal/bolus.

| Intervenção Pré-consecional na DM2 | Recomendação Clínica | Racional Fisiopatológico / Evidência |
| :--- | :--- | :--- |
| **Doseamento de HbA1c** | **Mandatório (Alvo < 6,5%)** | Prevenir embriopatia diabética e malformações congénitas |
| **Estilo de Vida (Dieta e Exercício)** | **Incentivar exercício regular e dieta** | Reduz resistência à insulina; seguro na pré-concepção |
| **Terapêutica Farmacológica** | **Manter Metformina** (adicionar Insulina se HbA1c descontrolada) | Metformina não é teratogénica; profilaxia de hiperglicemias |
| **Suplementação com Ácido Fólico** | **5 mg/dia (dose alta)** | Recomendada dose elevada de folato na diabética prévia |

3. Porque estão erradas as outras alternativas?
- **B) Pedir hemoglobina glicada e sugerir uma dieta saudável, mas não prática de exercício por se associar a risco aumentado de aborto do primeiro trimestre e manter a terapêutica com metformina:** O exercício físico regular moderado (caminhada, hidroginástica, bicicleta estática) é seguro, reduz o risco de diabetes gestacional exacerbada, melhora a sensibilidade periférica à insulina e **não está associado a risco acrescido de abortamento**.
- **C) Suspender a metformina pelo risco fetal e iniciar insulina:** A metformina não possui risco teratogénico comprovado e não necessita de suspensão abrupta na pré-concepção se a doente estiver controlada; a insulina é necessária caso a HbA1c persista acima de 6,5-7,0% apesar da metformina.
- **D) Suspender a metformina pelo risco fetal e iniciar pioglitazona:** A pioglitazona (tiazolidinediona) está **formalmente contraindicada** na gravidez e pré-concepção pelo risco potencial de toxicidade fetal e ausência de dados de segurança.
- **E) Poderá começar desde já a tentar engravidar, independentemente do controlo glicémico:** Conduta iatrogénica e temerária. A conceção com hiperglicemia materna descompensada multiplica os riscos de anomalias cardíacas, sindrome de regressão caudal, anencefalia e abortamento precoce. A contraceção eficaz deve ser mantida até que a HbA1c atinja valores de segurança (< 6,5%).

4. O que estudar para a PNA?
- **Cuidados Pré-consecionais na Diabetes Pré-gestacional (DM1 e DM2):**
  * Alvo ideal: HbA1c < 6,5%.
  * Ácido Fólico: **5 mg/dia** (iniciar pelo menos 1 a 3 meses antes da conceção, dada a classificação de alto risco para defeitos do tubo neural).
  * Fármacos anti-hipertensores: Suspender imediatamente IECA, ARA-II e estatinas (trocar por metildopa, labetalol ou nifedipina se HTA).
  * Rastreio de complicações: Fundoscopia/retinografia antes da conceção (a gravidez pode acelerar retinopatia proliferativa) e rácio albumina/creatinina urinária.

5. Insight para a prova
- **Mnemónica clínica:** "Pré-concepção na Diabética: **F**olatos 5 mg, **A**lvo de HbA1c < 6,5%, **S**uspender IECA/ARA e Estatinas, **E**xercício e Dieta estimulados, **M**etformina/Insulina mantidas!"
- **Dica PNA:** Se a mulher com DM2 tem bom perfil e está sob metformina, mantém a metformina e pede HbA1c; nunca proíba exercício físico saudável na pré-concepção!`,

  // SIM2023-16-021 (idx 2940)
  "SIM2023-16-021": `Resposta correta: C — Secreção inadequada de hormona antidiurético (SIADH).

1. Identificação da questão
- Grande área: Cirurgia Geral / Medicina Interna
- Especialidade: Cuidados Pós-Operatórios / Nefrologia e Endocrinologia
- Subtema: Hiponatrémia Hipotónica Euvolémica / SIADH Pós-Operatório

2. Raciocínio clínico
- Doente de 63 anos, submetido a colecistectomia laparoscópica sob anestesia geral há 8 horas, que evolui com deterioração progressiva do estado de consciência no recobro.
- Ao exame físico: hemodinamicamente estável (FC 70 bpm, TA 135/70 mmHg), sem edemas, sem desidratação clínica, sem febre, apirético e sem sinais focais neurológicos $\rightarrow$ **Estado de Euvolémia Clínica**.
- Perfil Analítico:
  * **Sódio plasmático (Na⁺): 117 mEq/L** (hiponatrémia hipotónica grave aguda / subaguda).
  * **Osmolaridade plasmática: 265 mOsm/L** (< 275 mOsm/kg, hipoosmolaridade confirmada).
  * **Osmolaridade urinária: 500 mOsm/kg** (> 100 mOsm/kg, urina inapropriadamente concentrada na presença de hipoosmolaridade sérica).
  * **Sódio urinário (Na⁺ urina): 35 mEq/L** (> 20-30 mEq/L, perda contínua de sal na urina em indivíduo euvolémico sob dieta e sem depleção de volume).
  * Ureia normal (38 mg/dL) e glicemia normal (116 mg/dL), sem insuficiência renal.
- **Diagnóstico Etiológico:** Este padrão analítico e clínico preenche com exatidão os critérios de Bartter-Schwartz para **Síndrome de Secreção Inadequada de Hormona Antidiurética (SIADH)**.
  * O stress cirúrgico parietal, a dor visceral pós-operatória, a ansiedade, a náusea/vómitos e os fármacos anestésicos/analgésicos (especialmente opioides) são potentes estímulos não osmóticos para a libertação maciça de vasopressina (ADH) hipofisária.
  * Em associação à administração de fluidos hipotónicos endovenosos de manutenção (como dextrose a 5% em água), a retenção de água livre pelos ductos coletores renais promove uma queda vertiginosa do sódio plasmático, originando encefalopatia hiponatrémica aguda e edema cerebral.

| Critérios Diagnósticos de SIADH | Valor no Caso Apresentado | Interpretação Clínica |
| :--- | :--- | :--- |
| **Hipoosmolaridade plasmática** | OsmP = 265 mOsm/L | Hiponatrémia hipotónica verdadeira |
| **Concentração urinária inapropriada** | OsmU = 500 mOsm/kg | ADH ativo na urina (deveria ser < 100 mOsm/kg) |
| **Natriurese preservada ou elevada** | Sódio urinário = 35 mEq/L | Descarta hipovolémia (que cursa com NaU < 20) |
| **Euvolémia clínica** | Normotenso, FC normal, sem edemas | Exclui sobrecarga (ICC, cirrose) e desidratação |
| **Função tiroideia e adrenal normais** | Normoglicémico, sem hipercaliemia | Exclui insuficiência adrenal primária |

3. Porque estão erradas as outras alternativas?
- **A) Desidratação hipotónica:** Na desidratação (hipovolémia), os doentes apresentam sinais clínicos evidentes de depleção de volume (taquicardia, hipotensão ortostática, mucosas secas, turgor diminuído) e avidez renal máxima de sódio, com sódio urinário habitualmente muito baixo (< 20 mEq/L) e elevação de ureia desproporcional à creatinina.
- **B) Insuficiência renal:** O doente apresenta função renal conservada, com ureia plasmática normal (38 mg/dL) e eletrólitos sem uremia ou hipercaliemia.
- **D) Tubulopatia perdedora de sal anestésica:** Entidade inexistente nesta forma de apresentação cirúrgica; cursa com hipovolémia manifesta e incapacidade de reabsorver sódio no túbulo, ao passo que o doente está rigorosamente euvolémico.
- **E) Insuficiência adrenal devido a anestésicos:** A insuficiência adrenal aguda primária cursaria com choque/hipotensão grave refratária, hipercaliemia marcada (K⁺ elevado) e hipoglicemia, achados ausentes (K⁺ 4,7 mEq/L, glicemia 116 mg/dL e TA estável 135/70 mmHg).

4. O que estudar para a PNA?
- **Abordagem da Hiponatrémia Hipotónica:**
  * 1º Passo: Avaliar o estado volémico do doente (Hipovolémico vs. Euvolémico vs. Hipervolémico).
  * Se euvolémico: pensar em **SIADH**, hipotiroidismo grave e insuficiência adrenal secundária.
  * *Tratamento do SIADH no pós-operatório sintomático (coma/convulsões/deterioração neurológica):* Cloreto de sódio a 3% (salina hipertónica) em bólus de 100-150 mL EV para elevar o sódio em 4-6 mEq/L nas primeiras horas e abortar o edema cerebral, tendo o cuidado de **não ultrapassar 8 mEq/L em 24 horas** para evitar a **Mielinólise Pontina Central (Síndrome de Desmielinização Osmótica)**.

5. Insight para a prova
- **Fórmula de reconhecimento:** "Pós-operatório imediato + Rebaixamento de consciência + Hiponatrémia grave + Urina concentrada (OsmU > 100) com sódio urinário > 30 mEq/L num doente EUVOLÉMICO = SIADH!"
- **Dica PNA:** A dor cirúrgica e a náusea são os gatilhos clássicos de SIADH não tumoral em cirurgia geral.`,

  // SIM2023-16-022 (idx 2941)
  "SIM2023-16-022": `Resposta correta: B — Devemos realizar ecografia transvaginal para decidir a nossa atuação terapêutica através da medição do comprimento do colo.

1. Identificação da questão
- Grande área: Ginecologia e Obstetrícia
- Especialidade: Obstetrícia / Medicina Materno-Fetal
- Subtema: Ameaça de Parto Pré-termo (APPT) / Avaliação do Comprimento Cervical por Ecografia Transvaginal

2. Raciocínio clínico
- Primigesta de 31 semanas de gestação que se apresenta no SU com dinâmica uterina dolorosa irregular há 5 horas.
- Ao toque vaginal: colo uterino posterior, amolecido, **fechado**, com 50% de encurtamento cervical e apresentação em plano alto (-2 de DeLee).
- **Dilema Clínico:** O exame obstétrico digital (toque vaginal) tem uma sensibilidade e reprodutibilidade limitadas para discriminar se a utente está em **falso trabalho de parto / contratilidade fisiológica benigna** ou se está perante uma **verdadeira Ameaça de Parto Pré-termo (APPT)** com risco de parto iminente nos próximos 7 dias.
- **Próximo passo de eleição:**
  * A determinação do **comprimento cervical através de Ecografia Transvaginal (cervicometria)** é o método padrão-ouro objetivo para estratificação de risco de prematuridade:
    * Se comprimento cervical **> 25 mm** (ou > 30 mm): o valor preditivo negativo para parto prematuro nas próximas 48 horas a 7 dias é superior a 95-97%. A grávida pode receber alta com segurança ou ser vigiada sem tocolíticos e sem corticoterapia.
    * Se comprimento cervical **< 15-20 mm**: risco muito elevado de parto pré-termo iminente; justifica plenamente internamento imediato, tocolise de 48 horas e maturação pulmonar fetal com corticosteroides.
    * Nos comprimentos intermédios (15 a 25 mm): a pesquisa de **fibronectina fetal no exsudado cervicovaginal** ou de outros biomarcadores (PAMG-1 / phIGFBP-1) ajuda na decisão clínica.

| Ferramenta Diagnóstica | Achado Clínico / Ponto de Corte | Implicação na Conduta |
| :--- | :--- | :--- |
| **Cervicometria por Eco Transvaginal** | **Comprimento do colo > 25 mm** | Altíssimo valor preditivo negativo (> 95%); alta hospitalar |
| **Cervicometria por Eco Transvaginal** | **Comprimento do colo < 15-20 mm** | Alto risco de APPT; internamento, tocolise e corticoterapia |
| **Fibronectina Fetal (fFN)** | Ausente / Negativa | Parto pré-termo improvável nos 7-14 dias subsequentes |
| **Fibronectina Fetal (fFN)** | Presente / Positiva | Risco acrescido; corrobora necessidade de intervir |

3. Porque estão erradas as outras alternativas?
- **A) Como tem ausência de fibronectina no exsudado vaginal, o parto prematuro é altamente provável pelo que internamos:** Inversão concetual completa. A **ausência** de fibronectina fetal tem um **valor preditivo negativo de ~98%** para parto nos 7 a 14 dias seguintes, indicando que o parto é extremamente **improvável**, dispensando internamento.
- **C) Se o trabalho de parto for iminente não é essencial a profilaxia para o Streptococus do grupo B:** Errado. Na presença de trabalho de parto pré-termo ativo com estatuto de colonização por *Streptococcus agalactiae* (EGB) desconhecido, a quimioprofilaxia intraparto com penicilina ou ampicilina é **mandatória** para prevenir sépsis neonatal precoce.
- **D) Os tocolíticos devem ser utilizados regularmente até ao termo:** Erro grave. A tocolise (com atosiban ou nifedipina) destina-se única e exclusivamente a **inibir o trabalho de parto por 48 horas** ("janela de oportunidade"), de modo a permitir a administração completa do ciclo de corticoterapia antenatal e o transporte intrauterino para um centro perinatal diferenciado. A tocolise de manutenção não melhora desfechos neonatais e está proscrita.
- **E) Deve ser realizada corticoterapia para maturação pulmonar, com prednisolona:** Os corticosteroides indicados para maturação pulmonar fetal são a **Betametasona** (12 mg IM em 2 doses com intervalo de 24h) ou a **Dexametasona** (6 mg IM de 12 em 12h, 4 doses), porque atravessam prontamente a barreira placentária. A prednisolona é extensamente inativada pela enzima placentária 11-beta-hidroxiesteroide desidrogenase tipo 2 e não atinge o feto em doses terapêuticas.

4. O que estudar para a PNA?
- **Medidas Terapêuticas na Ameaça de Parto Pré-termo (24 a 34 semanas):**
  * 1) **Corticoterapia Antenatal:** Betametasona (12 mg IM x 2, intervalo de 24 horas) para reduzir síndrome de dificuldade respiratória, hemorragia intraventricular e enterocolite necrosante.
  * 2) **Tocolise por 48h:** Antagonista da ocitocina (**Atosiban**) ou bloqueador dos canais de cálcio (**Nifedipina**).
  * 3) **Neuroproteção Fetal com Sulfato de Magnésio:** Obrigatório em gestações < 32 semanas com parto prematuro iminente para prevenção de paralisia cerebral fetal.
  * 4) **Profilaxia para EGB:** Penicilina G EV intraparto se rastreio desconhecido ou positivo.

5. Insight para a prova
- **Algoritmo mental infalível:** "Dúvida sobre parto pré-termo com colo fechado? $\rightarrow$ Fazer ECO TRANSVAGINAL para medir o comprimento do colo! Se > 25 mm, manda para casa; se < 15-20 mm, interna, tocolisa 48h e dá Betametasona!"
- **Dica PNA:** Lembre-se: Betametasona cruza a placenta; prednisona e prednisolona NÃO cruzam a placenta!`,

  // SIM2023-16-023 (idx 2942)
  "SIM2023-16-023": `Resposta correta: A — Sarampo.

1. Identificação da questão
- Grande área: Pediatria / Doenças Infeciosas
- Especialidade: Infeciologia Pediátrica
- Subtema: Exantemas Víricos da Infância / Sarampo (Sarampão / Measles)

2. Raciocínio clínico
- Menino de 3 anos de idade, **não vacinado por opção parental** (recusa vacinal para a vacina VASPR - Sarampo, Papeira, Rubéola), com histórico epidemiológico de viagem recente a Itália (zona com surtos periódicos de sarampo reportados).
- História clínica característica em duas fases:
  1) **Fase Prodrómica (Catarrhal Stage):** Duração de 3-4 dias com febre elevada, tosse irritativa produtiva, rinorreia abundante (coriza) e conjuntivite bilateral com **fotofobia intensa** (a clássica tríade dos **"3 C's": Cough, Coryza, Conjunctivitis**).
  2) **Fase Exantemática:** Surgimento de exantema maculopapular eritematoso, confluente, que se inicia classicamente na linha de implantação capilar, **região retroauricular e pescoço**, alastrando progressivamente em sentido crânio-caudal para tronco, membros e extremidades (incluindo envolvimento palmo-plantar).
- Esta constelação clínico-epidemiológica numa criança suscetível (não vacinada) é patognomónica de **Sarampo** (provocado por um Morbillivirus da família Paramyxoviridae).

| Doença Exantemática | Período Prodrómico Típico | Características do Exantema | Elementos Diferenciais Chave |
| :--- | :--- | :--- | :--- |
| **Sarampo** | **Febre alta + 3 Cs (tosse, coriza, conjuntivite com fotofobia)** | Maculopapular confluente, início retroauricular craniocaudal | Criança não vacinada; Manchas de Koplik patognomónicas |
| **Rubéola** | Pródromos ligeiros ou ausentes; febrícula | Maculopapular ténue, não confluente | **Adenopatias suboccipitais e retroauriculares dolorosas** |
| **Eritema Infecioso** | Pródromos mínimos ou ausentes | Face esbofeteada $\rightarrow$ padrão rendilhado em tronco | Parvovírus B19; poupa palmas e plantas |
| **Doença de Kawasaki** | Febre $\ge$ 5 dias sem resposta a antibióticos | Polimorfo, edema e eritema de extremidades | Língua em framboesa, conjuntivite sem exsudado, adenopatia cervical unilateral |

3. Porque estão erradas as outras alternativas?
- **B) Meningite:** A meningite bacteriana ou vírica cursa com cefaleia intensa, vómitos em jato, prostração grave, sinais meníngeos (rigidez de nuca, Kernig e Brudzinski) e, se meningocócica, com petéquias e púrpura palpável fulminante, sem o quadro catarral respiratório superior e conjuntivite fotofóbica com progressão crânio-caudal de sarampo.
- **C) Rubéola:** O exantema da rubéola é maculopapular róseo, muito mais ténue e não confluente; a febre é habitualmente baixa e o sinal clínico nuclear são as **adenopatias dolorosas suboccipitais, retroauriculares e cervicais posteriores**, com sintomas catarrais muito discretos.
- **D) Doença de Kawasaki:** Vasculite que exige febre persistente por $\ge$ 5 dias associada a pelo menos 4 de 5 critérios (alterações dos lábios/cavidade oral com língua em framboesa, conjuntivite bulbar bilateral sem exsudado, adenopatia cervical $\ge$ 1,5 cm, eritema/edema de mãos e pés com descamação periungueal tardia e exantema polimorfo). Não cursa com tosse nem rinorreia proeminentes.
- **E) Eritema infecioso (5ª Doença):** Causado pelo Parvovírus B19; manifesta-se tipicamente pelo aspeto de "face esbofeteada" (eritema malar com palidez perioral) seguido de exantema reticular/rendilhado em tronco e membros, sem febre elevada nem conjuntivite.

4. O que estudar para a PNA?
- **Sinais Patognomónicos e Complicações do Sarampo:**
  * **Manchas de Koplik:** Pequenos pontos brancos ou cinzentos sobre base eritematosa na mucosa jugal oposta aos molares inferiores; surgem 24 a 48h antes do exantema e desaparecem ao fim de 24h.
  * *Complicação mais frequente:* Otite média aguda.
  * *Complicação que mais mata:* **Pneumonia** (infeção bacteriana secundária sobreposta ou pneumonia de células gigantes de Hecht pelo próprio vírus).
  * *Complicação neurológica tardia fatal:* Panencefalite esclerosante subaguda (PEES), manifestando-se 7 a 10 anos pós-infeção.
  * *Suplementação recomendada pela OMS:* **Vitamina A** oral em todas as crianças diagnosticadas para reduzir mortalidade e complicações oftálmicas/respiratórias.

5. Insight para a prova
- **Associação instantânea:** "Criança NÃO VACINADA + Tosse + Coriza + Conjuntivite (3 Cs) + Exantema que começa atrás das orelhas e desce pelo corpo = SARAMPO!"
- **Dica PNA:** O sarampo é doença de declaração obrigatória imediata no SINAVE em Portugal. Identificar manchas de Koplik ou os 3 C's fecha a questão na hora.`,

  // SIM2023-16-024 (idx 2943)
  "SIM2023-16-024": `Resposta correta: C — Esofagite eosinofílica.

1. Identificação da questão
- Grande área: Medicina Interna / Gastrenterologia
- Especialidade: Gastrenterologia Clínica / Imunoalergologia
- Subtema: Doenças Inflamatórias do Esófago / Esofagite Eosinofílica (EoE)

2. Raciocínio clínico
- Homem jovem de 33 anos com antecedentes pessoais inequívocos de atopia (asma brônquica e rinite alérgica em vigilância médica).
- Apresenta quadro agudo de **impactação alimentar** mecânica esofágica após ingestão de sólidos ao jantar, acompanhado de dor torácica retroesternal atípica, disfagia total e sialorreia, motivando endoscopia digestiva alta (EDA) urgente para desimpactação.
- **Achados Endoscópicos e Histológicos Clássicos:**
  1) *Endoscopia:* Pregas longitudinais (estrias lineares), anéis concêntricos mucosos ("traquealização esofágica"), mucosa friável com exsudados esbranquiçados em placas (pontilhado esbranquiçado que mimetiza candidíase mas corresponde a microabscessos de eosinófilos).
  2) *Biópsias esofágicas:* Infiltração inflamatória transmural maciça com nítido predomínio de eosinófilos ($\ge$ 15 eosinófilos por campo de grande ampliação / CGA).
- A correlação entre o perfil atópico jovem, a clínica de disfagia/impactação alimentar recorrente por alimentos sólidos e a eosinofilia histológica esofágica estabelece o diagnóstico definitivo de **Esofagite Eosinofílica (EoE)**.

| Característica Clínica | Esofagite Eosinofílica (EoE) | Doença do Refluxo Gastroesofágico (DRGE) |
| :--- | :--- | :--- |
| **População Típica** | Homens jovens com antecedentes de atopia | Adultos/idosos com queixas de pirose e regurgitação |
| **Clínica Predominante** | **Disfagia para sólidos e impactação alimentar súbita** | Pirose retroesternal, regurgitação ácida, dor epigástrica |
| **Aspeto Endoscópico** | **Traquealização (anéis), estrias lineares, exsudados brancos** | Erosões mucosas nos folhetos da transição escamocolunar |
| **Critério Histológico** | **$\ge$ 15 eosinófilos por CGA** na biópsia esofágica | Eosinófilos raros e basais (< 5-10 por CGA) |
| **Resposta Terapêutica** | Corticoides tópicos deglutidos, dieta de eliminação, IBP | Inibidores da Bomba de Protões (resposta excelente) |

3. Porque estão erradas as outras alternativas?
- **A) Acalásia:** Distúrbio motor primário que cursa com disfagia motora tanto para sólidos como para líquidos desde o início, regurgitação de alimentos não digeridos e emagrecimento; na EDA não há infiltrado eosinofílico nem anéis traqueais mucosos (observa-se esófago dilatado com retenção de saliva e resistência no cárdia que cede à pressão suave).
- **B) Espasmo esofágico difuso:** Apresenta-se primariamente com dor torácica retroesternal pseudocoronária intensa desencadeada por líquidos quentes/frios e disfagia intermitente; o exame de diagnóstico de eleição é a manometria de alta resolução ("esófago em saca-rolhas"), sem eosinofilia histológica.
- **D) Esofagite por refluxo péptico com anel de Schatzki:** Embora o anel de Schatzki (anel mucoso na junção esofagogástrica) possa causar impactação alimentar súbita por carne ("steakhouse syndrome"), as biópsias revelam inflamação inespecífica sem eosinofilia marcada ($\ge$ 15/CGA) e o esófago proximal não apresenta traquealização longitudinal nem atopia associada.
- **E) Esofagite herpética / infecciosa:** Ocorre tipicamente em doentes imunocomprometidos (VIH, transplante, quimioterapia), manifestando-se por odinofagia intensa e úlceras vulcânicas ou pseudomembranas, sem traquealização nem eosinofilia esofágica isolada.

4. O que estudar para a PNA?
- **Pilares de Tratamento da Esofagite Eosinofílica (Os Três "D's"):**
  * 1) **Drogas (Fármacos):**
     - **Inibidores da Bomba de Protões (IBP):** Omeprazol em dose alta (20-40 mg 2x/dia) por 8 a 12 semanas (cerca de 50% dos doentes respondem, antes designada EoE responsiva a IBP).
     - **Corticoides Tópicos Deglutidos:** Budesonida em suspensão oral viscosa ou comprimidos orodispersíveis (Jorveza) / Fluticasona deglutida.
     - **Terapêutica Biológica:** Dupilumab (anti-IL-4R-alfa) para formas refratárias graves.
  * 2) **Dieta:** Dieta de evicção empírica de 6 alimentos (leite de vaca, trigo/glúten, ovos, soja, frutos secos, marisco/peixe).
  * 3) **Dilatação:** Dilatação endoscópica com balão nos casos de estenoses fibroescleróticas fixas sintomáticas.

5. Insight para a prova
- **Associação direta:** "Homem jovem atópico (asma/rinite) + Carne presa no esófago (impactação alimentar) + Biópsia com $\ge$ 15 eosinófilos = ESOFAGITE EOSINOFÍLICA!"
- **Dica PNA:** Na endoscopia, a palavra "traquealização" (anéis concêntricos) ou "estrias longitudinais" com eosinófilos na biópsia é sinónimo inequívoco de esofagite eosinofílica.`,

  // SIM2023-16-025 (idx 2944)
  "SIM2023-16-025": `Resposta correta: D — Gluconato de cálcio EV.

1. Identificação da questão
- Grande área: Medicina Interna / Cuidados Intensivos e Nefrologia
- Especialidade: Nefrologia / Medicina de Urgência
- Subtema: Hipercaliemia Grave com Repercussão Eletrocardiográfica / Estabilização da Membrana Miocárdica

2. Raciocínio clínico
- Homem de 73 anos trazido ao SU com insuficiência renal aguda oligúrica e uremia sintomática (creatinina de novo de 4,5 mg/dL) complicada por **Hipercaliemia Grave (K⁺ = 7,0 mEq/L)**.
- **Achados Eletrocardiográficos Críticos:** O ECG revela **ondas T altas, pontiagudas e simétricas ("espiculadas") associadas a alargamento progressivo do complexo QRS**.
- **Emergência Médica Absoluta:** O alargamento do complexo QRS no contexto de hipercaliemia grave sinaliza um atraso crítico na condução intraventricular que precede imediatamente o colapso hemodinâmico, fibrilhação ventricular ou paragem cardíaca em assistolia por padrão sinoidal.
- **Primeiro Passo Terapêutico Inegociável:**
  * O primeiro objetivo terapêutico na hipercaliemia com qualquer alteração eletrocardiográfica (ou K⁺ $\ge$ 6,5-7,0 mEq/L) é a **estabilização imediata da membrana dos cardiomiócitos**.
  * Administra-se **Gluconato de Cálcio a 10% (10 a 20 mL por via endovenosa direta em 2 a 5 minutos)** ou Cloreto de Cálcio (se acesso venoso central disponível).
  * *Mecanismo de ação:* O ião cálcio antagoniza os efeitos eletrofisiológicos cardíacos da hipercaliemia, elevando o limiar de despolarização do potencial de ação e restabelecendo o gradiente de excitabilidade da membrana miocárdica.
  * O início de ação é quase imediato (1 a 3 minutos), embora a sua duração seja efémera (30 a 60 minutos), comprando o tempo indispensável para que as medidas redutoras de potássio exerçam a sua ação. O cálcio **NÃO reduz os níveis séricos de potássio**.

| Etapa Terapêutica na Hipercaliemia | Fármacos / Medidas | Início e Mecanismo de Ação |
| :--- | :--- | :--- |
| **1. Estabilização da Membrana (Imediato)** | **Gluconato de Cálcio 10% EV** (10-20 mL) | **1 a 3 minutos**; não baixa o K⁺ sérico |
| **2. Redistribuição Intracelular (Shift)** | **Insulina rápida (10 UI) + Dextrose 50 g EV**; Salbutamol inalado | **15 a 30 minutos**; desvia o K⁺ para dentro das células |
| **3. Eliminação Corporal de Potássio** | Furosemida EV; Quelantes orais (Patiromer/ZS-9); **Hemodiálise** | Horas; remove fisicamente o excesso de potássio do organismo |

3. Porque estão erradas as outras alternativas?
- **A) Diálise:** A hemodiálise de urgência é a terapêutica definitiva e mais eficaz para a eliminação do potássio na insuficiência renal anúrica refratária, mas a sua montagem e canulação vascular demoram pelo menos 30 a 60 minutos; o doente sofrerá uma arritmia ventricular fatal se a membrana miocárdica não for imediatamente estabilizada com cálcio antes.
- **B) Bicarbonato de sódio EV:** Medida lenta de redistribuição intracelular, com eficácia questionável na ausência de acidose metabólica grave; pode causar hipocalcemia iónica por aumento de ligação às proteínas, agravando a toxicidade cardíaca do potássio.
- **C) Resina de cálcio oral e em enema (poliestirenossulfonato):** Fármaco quelante intestinal de ação excessivamente lenta (demora 2 a 6 horas a fazer efeito); não tem papel no tratamento emergente com alterações no ECG e acarreta risco de necrose intestinal.
- **E) Furosemida EV:** Diurético de ansa que promove calciúria e caliúria, mas que tem eficácia mínima ou nula na presença de insuficiência renal aguda severa avançada oligúrica.

4. O que estudar para a PNA?
- **Sequência Eletrocardiográfica da Hipercaliemia (de acordo com o aumento do K⁺):**
  * $K^+ \approx 5,5 - 6,5 \text{ mEq/L}$: Ondas T altas, pontiagudas, simétricas e com base estreita ("em tenda").
  * $K^+ \approx 6,5 - 7,5 \text{ mEq/L}$: Prolongamento do intervalo PR, achatamento e desaparecimento da onda P, depressão do segmento ST.
  * $K^+ > 7,5 - 8,0 \text{ mEq/L}$: Alargamento progressivo do complexo QRS.
  * $K^+ > 8,5 - 9,0 \text{ mEq/L}$: Fusão da onda T com o QRS alargado originando um traçado sinoidal bifásico clássico ("sine wave"), seguido de fibrilhação ventricular ou assistolia.

5. Insight para a prova
- **Regra de ouro das emergências:** "Potássio alto com alteração no ECG (onda T apiculada ou QRS largo)? $\rightarrow$ A PRIMEIRA RESPOSTA É SEMPRE GLUCONATO DE CÁLCIO ENDOVENOSO!"
- **Dica PNA:** Lembre-se: o Gluconato de Cálcio salva a vida nos primeiros 5 minutos estabilizando o coração, mas tem de ser seguido logo depois de Insulina + Glicose e Hemodiálise para eliminar o excesso de potássio!`,

  // SIM2023-16-026 (idx 2945)
  "SIM2023-16-026": `Resposta correta: D — Colocar um tubo de drenagem endotorácico e aspiração.

1. Identificação da questão
- Grande área: Cirurgia Geral / Pneumologia e Cirurgia Torácica
- Especialidade: Cirurgia Torácica / Pneumologia / Medicina de Urgência
- Subtema: Pneumotórax Espontâneo Primário (PEP) / Abordagem Terapêutica do Pneumotórax Volumoso Sintomático

2. Raciocínio clínico
- Mulher jovem de 24 anos, magra, sem antecedentes médicos prévios conhecidos, que recorre ao SU por dor torácica ipsilateral súbita e dispneia intensa.
- Exame objetivo clássico de sindrome de derrame aéreo pleural: diminuição das vibrações vocais, **abolição do murmúrio vesicular** e **hipersonoridade/timpanismo** à percussão no hemitórax esquerdo.
- A radiografia de tórax revela ausência de trama vascular periférica que ocupa **mais de 35% do hemitórax esquerdo**, com linha de pleura visceral claramente visível $\rightarrow$ **Pneumotórax Espontâneo Primário Volumoso (> 2 cm na parede torácica ou > 20-30% do volume do hemitórax) e Significativamente Sintomático (dispneia intensa)**.
- **Abordagem Terapêutica Recomendada:**
  * Em doentes com pneumotórax volumoso sintomático ou com repercussão respiratória manifesta (dispneia evidente), a evacuação do ar da cavidade pleural é mandatória.
  * De acordo com as diretrizes da *British Thoracic Society* (BTS) e do *American College of Chest Physicians* (ACCP), perante um pneumotórax volumoso (> 2 cm / > 35%) associado a instabilidade ou dispneia intensa, o tratamento de eleição consiste na **drenagem torácica através da inserção de um tubo de toracostomia / dreno torácico (endotorácico) ligado a selo de água com ou sem aspiração contínua**.
  * A aspiração suave restabelece a pressão negativa do espaço pleural, promove a reexpansão imediata do pulmão atelectasiado e alivia a insuficiência respiratória.

| Classificação do Pneumotórax | Critério Radiológico / Clínico | Conduta Inicial Recomendada |
| :--- | :--- | :--- |
| **Pequeno e Assintomático** | < 2 cm na margem axilar/ápice, sem dispneia | Observação hospitalar, repouso e oxigenoterapia de alto fluxo |
| **Pequeno / Moderado Sintomático** | > 2 cm, dispneia ligeira a moderada | Aspiração por agulha/cateter (toracocentese aspirativa simples) |
| **Volumoso (> 35%) com Dispneia Intensa** | **> 2 cm, falha de aspiração, dispneia severa** | **Tubo de drenagem torácica (toracostomia com dreno subaquático)** |
| **Pneumotórax Hipertensivo** | Hipotensão, desvio traqueal contralateral, choque | Descompressão imediata com agulha no 2º EIC (ou 4º/5º EIC anterior à LAM) |

3. Porque estão erradas as outras alternativas?
- **A) Observação e repouso:** Apenas aceitável em pequenos pneumotórax primários (< 1-2 cm) assintomáticos em doentes selecionados; num pneumotórax que ocupa > 35% com dispneia acentuada, a observação isolada é negligência médica e arrisca progressão para hipoxemia grave ou pneumotórax hipertensivo.
- **B) Analgesia para evitar hipoventilação e repouso:** Não resolve o colapso do parênquima pulmonar nem desfaz a acumulação de ar sob pressão no espaço pleural.
- **C) Realizar toracocentese aspirativa e controlo radiológico dentro de 2-3 dias:** A aspiração simples por cateter é uma opção de primeira linha em pneumotórax de menor dimensão estáveis segundo a BTS, mas o controlo radiológico após toracocentese deve ser feito **ao fim de 4 a 6 horas** (e não 2-3 dias!) e, na presença de dispneia intensa com colapso maciço de > 35%, a colocação de dreno torácico tem taxa de sucesso e segurança muito superiores.
- **E) Cirurgia: bolhectomia e pleurodese, dado que tem um pneumotórax superior a 20%:** A intervenção cirúrgica (por videotoracoscopia / VATS para resseção de blebs/bolhas e pleurodese mecânica/talcagem) está indicada no **2º episódio (recidiva ipsilateral)**, pneumotórax bilateral sincrónico, fuga aérea persistente após 3-5 dias de drenagem ou em profissões de alto risco (mergulhadores e pilotos), e não no primeiro episódio não complicado.

4. O que estudar para a PNA?
- **Indicações Cirúrgicas Definitivas no Pneumotórax Espontâneo (VATS com Resseção de Bolhas + Pleurodese):**
  * 1) Recidiva ipsilateral (segundo episódio) ou primeiro episódio contralateral.
  * 2) Fuga aérea persistente ("air leak") através do dreno após 3 a 5 dias.
  * 3) Falha de reexpansão pulmonar completa após drenagem adequada.
  * 4) Pneumotórax bilateral simultâneo.
  * 5) Hemopneumotórax espontâneo maciço.
  * 6) Profissões de risco elevado (pilotos comerciais, mergulhadores de águas profundas).

5. Insight para a prova
- **Mnemónica clínica:** "Pneumotórax volumoso (> 35% ou > 2 cm) + Dispneia importante = **TUBO DE DRENAGEM TORÁCICA**! Cirurgia de resseção e pleurodese reserva-se apenas para RECIDIVA ou fuga aérea mantida!"
- **Dica PNA:** Distinga sempre pneumotórax espontâneo estável (trata-se com dreno/aspiração) de pneumotórax hipertensivo com choque (trata-se PRIMEIRO com descompressão por agulha e SÓ DEPOIS com dreno).`,

  // SIM2023-16-027 (idx 2946)
  "SIM2023-16-027": `Resposta correta: D — Realizar raio-X de tórax, ECG, gasometria e internar o paciente, que deverá iniciar antibioterapia empírica endovenosa.

1. Identificação da questão
- Grande área: Medicina Interna / Pneumologia
- Especialidade: Pneumologia / Doenças Infeciosas / Medicina de Urgência
- Subtema: Exacerbação Aguda Grave de Doença Pulmonar Obstrutiva Crónica (DPOC) / Critérios de Gravidade e Hospitalização

2. Raciocínio clínico
- Homem de 58 anos com antecedentes conhecidos de DPOC grave com mais de 10 anos de evolução e perfil de agudizador frequente (múltiplas admissões hospitalares prévias, a última há cerca de 6 meses).
- Apresenta-se no SU com quadro agudo (48h de evolução) caracterizado por:
  1) Febre muito alta (39,3ºC), tosse com expetoração purulenta (preenchendo os critérios de Anthonisen para exacerbação bacteriana infecciosa).
  2) **Alteração marcada do estado geral: prostração acentuada, apatia e anorexia**, sinais de gravidade sistémica e potencial sépsis respiratória.
- **Critérios de Gravidade e Decisão de Internamento Hospitalar:**
  * O doente preenche múltiplos critérios formais das normas internacionais (GOLD - *Global Initiative for Chronic Obstructive Lung Disease*) para **hospitalização mandatória**:
    * Sintomas de alta gravidade: febre elevada (> 39ºC), prostração e letargia mental.
    * Doença de base grave com exacerbações frequentes e internamentos recentes.
    * Risco substancial de insuficiência respiratória aguda hipoxémica/hipercápnica e descompensação acentuada.
  * **Plano de Atuação Imediata:**
    * Realização urgente de exames de estadiamento: Radiografia de tórax (excluir pneumonia com consolidação, pneumotórax ou congestão), ECG (excluir cor pulmonale agudo, arritmias ou isquemia) e **Gasometria Arterial** (avaliar $\\text{PaO}_2$, $\\text{PaCO}_2$ e pH para detetar acidose respiratória aguda).
    * **Internamento hospitalar imediato** com início célere de antibioterapia empírica endovenosa dirigida aos microrganismos mais prováveis em doentes DPOC graves e agudizadores (como *Pseudomonas aeruginosa*, *Streptococcus pneumoniae*, *Haemophilus influenzae* e *Moraxella catarrhalis*), em associação a broncodilatadores inalados de ação curta e corticoterapia sistémica (ex.: prednisolona oral/EV 40 mg/dia durante 5 dias).

| Parâmetro Clínico no Doente | Avaliação segundo GOLD | Decisão Clínica Obrigatória |
| :--- | :--- | :--- |
| **Temperatura 39,3ºC + Apatia/Prostração** | Marcadores de infeção respiratória grave e sépsis | Avaliação urgente de trocas gasosas (Gasometria arterial) |
| **Histórico de DPOC avançada e internamentos** | Agudizador frequente de alto risco | **Contraindicação absoluta a tratamento em ambulatório** |
| **Expetoração purulenta aguda** | Critério de Anthonisen tipo 1 | **Antibioterapia empírica bactericida imediata** |
| **Local de Tratamento** | Enfermaria / Unidade Intermédia | **Internamento Hospitalar Obrigatório** |

3. Porque estão erradas as outras alternativas?
- **A) Realizar raio-X de tórax, ECG, gasometria e cultura da expetoração, aguardando o resultado da colheita para iniciar terapêutica antibacteriana dirigida:** Atrasar a antibioterapia até ao resultado microbiológico (que demora 48 a 72 horas) num doente prostrado com 39,3ºC e DPOC grave duplica a mortalidade e constitui negligência médica grave. O tratamento antibiótico empírico deve ser imediato.
- **B) Realizar raio-X de tórax, ECG, gasometria e iniciar antibioterapia empírica que deverá cumprir em ambulatório:** A presença de febre alta, alteração do estado mental com apatia/prostração e antecedentes de hospitalização recente contraindicam formalmente o tratamento domiciliário.
- **C) Realizar raio-X de tórax, ECG, gasometria; decidir a necessidade de hospitalização com base na eficiência das trocas gasosas:** A decisão de internamento não depende exclusivamente da gasometria; os critérios clínicos (prostração, apatia, febre de 39,3ºC, comorbilidades prévias) já tornam a hospitalização mandatória de imediato, independentemente dos valores gasométricos (que guiam o grau de suporte ventilatório: oxigénio com Venturi vs. VNI).
- **E) O mais provável é que o quadro corresponda apenas a um agravamento autolimitado da sua doença de base, pelo que apenas será necessário otimizar a terapêutica inalatória:** Ignorar a febre de 39,3ºC e a prostração aguda como mero agravamento ligeiro autolimitado é um erro crasso que culminaria em falência respiratória catastrófica.

4. O que estudar para a PNA?
- **Critérios de Anthonisen para Indicação de Antibiótico na DPOC:**
  * 1) Aumento da dispneia.
  * 2) Aumento do volume da expetoração.
  * 3) Aumento da purulência da expetoração (o sintoma mais preditivo de etiologia bacteriana).
  * Indicação formal de antibioterapia se existirem os 3 critérios (Tipo 1) ou 2 critérios se um deles for purulência (Tipo 2), ou se necessitar de ventilação mecânica (invasiva ou não invasiva).
- **Tratamento Hospitalar Padrão da Exacerbação Aguda de DPOC:**
  * Broncodilatadores de curta ação: Salbutamol + Ipratrópio nebulizados/inalados.
  * Corticoide sistémico: Prednisolona 40 mg/dia durante 5 dias (estudo REDUCE).
  * Oxigenoterapia controlada: Titular para $\\text{SpO}_2$ entre 88% e 92% (para evitar supressão do drive respiratório e hipercapnia por efeito de Haldane).
  * Ventilação Não Invasiva (VNI - BiPAP): Indicação de 1ª linha na acidose respiratória aguda ($\text{pH} < 7,35$ e $\text{PaCO}_2 > 45 \text{ mmHg}$).

5. Insight para a prova
- **Sinal de alarme na PNA:** "Doente DPOC que chega com febre de 39ºC + apatia/prostração + tosse purulenta = Não perca tempo: faz exames urgentes (Rx, ECG, Gasometria) e INTERNA PARA ANTIBIOTERAPIA ENDOVENOSA!"
- **Dica PNA:** Nunca mande para casa um DPOC prostrado ou sonolento; apatia pode significar encefalopatia hipercápnica iminente.`,

  // SIM2023-16-028 (idx 2947)
  "SIM2023-16-028": `Resposta correta: A — Colecistectomia por via laparoscópica.

1. Identificação da questão
- Grande área: Cirurgia Geral / Gastrenterologia
- Especialidade: Cirurgia Geral / Doenças das Vias Biliares e Pâncreas
- Subtema: Pancreatite Aguda Litiásica Ligeira / Momento Ideal da Colecistectomia Profilática

2. Raciocínio clínico
- Doente de 60 anos, admitida há 4 dias por **pancreatite aguda ligeira de etiologia biliar** (ausência de falência de órgãos e de complicações locais ou sistémicas; litíase vesicular demonstrada na ecografia abdominal inicial).
- Evolução clínica francamente favorável: atualmente no 4º dia de internamento, encontra-se assintomática, com tolerância oral restabelecida, trânsito gastrointestinal preservado, ausência de dor abdominal, parâmetros inflamatórios em normalização (PCR 3 mg/dL) e ausência de colestase (bilirrubina direta normal de 0,32 mg/dL e via biliar principal não dilatada).
- **Próximo passo na abordagem terapêutica:**
  * O padrão-ouro recomendado por todas as diretrizes cirúrgicas internacionais (IAP/APA - *International Association of Pancreatology / American Pancreatic Association*, AGA e *World Society of Emergency Surgery*) na pancreatite aguda litiásica ligeira resolvida é a **Colecistectomia Laparoscópica durante a MESMA ADMISSÃO HOSPITALAR (index admission colecistectomy)**, idealmente logo que a doente esteja assintomática e tolere dieta sólida.
  * *Racional cirúrgico inegociável:* Adiar a colecistectomia para ambulatório ("cirurgia eletiva em 6 semanas") expõe a doente a um risco de cerca de **20% a 30% de readmissão hospitalar por complicações biliares graves recorrentes nas primeiras semanas**, incluindo nova pancreatite aguda potencialmente necrosante, colangite aguda ascendente ou cólicas biliares incapacitantes.
  * A via de eleição é a **laparoscópica**, associada a menor tempo de internamento, menor dor pós-operatória e menor morbilidade parietal que a cirurgia laparotómica aberta.

| Abordagem Cirúrgica | Momento Recomendado | Evidência / Benefício Clínico |
| :--- | :--- | :--- |
| **Pancreatite Aguda Litiásica Ligeira** | **Na mesma admissão hospitalar (index admission)** | Previne recidiva precoce de pancreatite biliar e colangite |
| **Pancreatite Aguda Necrosante / Grave** | Adiar cirurgia até resolução das coleções/necrose ($\ge$ 4-6 semanas) | Evita infeção de coleções estéreis e reduz hemorragia/mortalidade |
| **Via de Acesso Preferencial** | **Laparoscopia** (Colecistectomia laparoscópica) | Menor morbilidade, menor taxa de infeção da ferida, recuperação rápida |

3. Porque estão erradas as outras alternativas?
- **B: Colecistectomia por via laparotómica:** A laparotomia aberta convencional não é a via de primeira escolha; a via laparoscópica minimamente invasiva é o padrão-ouro e só se converte para aberta em situações de extrema dificuldade técnica anatómica ou complicações hemorrágicas incontroláveis.
- **C: Realização de colangiopancreatografia por ressonância magnética (CPRM / Colangio-RMN):** A ecografia inicial excluiu dilatação das vias biliares ou cálculos na VBP e as análises mostram bilirrubina direta rigorosamente normal (0,32 mg/dL) sem colestase; segundo as diretrizes da ASGE, a probabilidade de coledocolitíase persistente é muito baixa (< 10%), dispensando CPRM pré-operatória por rotina.
- **D: Realização de ecografia abdominal:** A ecografia já foi realizada no serviço de urgência há 4 dias e documentou com clareza a presença de cálculos na vesícula e via biliar principal limpa; repetir o exame numa doente curada e assintomática é redundante e desnecessário.
- **E: Realização de tomografia computorizada abdominal:** A TC abdominal na pancreatite aguda ligeira sem complicações e com resolução clínica rápida está formalmente desaconselhada pelas diretrizes, pois não altera a conduta e expõe a doente a radiação ionizante e contraste iodado desnecessários.

4. O que estudar para a PNA?
- **Momento da Cirurgia na Pancreatite Biliar:**
  * Pancreatite Ligeira: Colecistectomia laparoscópica **no mesmo internamento**, assim que tolerar alimentação e a dor ceda.
  * Pancreatite Grave/Necrosante: Aguardar estabilização clínica, organização e reabsorção das coleções peripancreáticas (pelo menos 4 a 6 semanas).
  * Se associada a **Colangite Aguda ou Coledocolitíase com Obstrução Persistente**: Realizar CPRE com esfincterotomia urgente nas primeiras 24 a 48 horas, mantendo a colecistectomia no mesmo internamento.

5. Insight para a prova
- **Regra de exame infalível:** "Pancreatite aguda biliar LIGEIRA que melhorou e já come? $\rightarrow$ O próximo passo é COLECISTECTOMIA LAPAROSCÓPICA ANTES DA ALTA (na mesma admissão)!"
- **Dica PNA:** Se a pergunta tentar induzir a pedir mais exames de imagem desnecessários (TC ou RM) numa pancreatite ligeira curada antes de operar, descarte-os. O tratamento definitivo é tirar a vesícula.`,

  // SIM2023-16-029 (idx 2948)
  "SIM2023-16-029": `Resposta correta: D — Rastreio cancro do colo do útero com pesquisa de HPV e citologia reflexa.

1. Identificação da questão
- Grande área: Ginecologia e Obstetrícia / Medicina Preventiva
- Especialidade: Ginecologia Oncológica / Saúde Pública
- Subtema: Rastreio Organizado do Cancro do Colo do Útero (CCU) / Teste de DNA-HPV de Alto Risco e Citologia Reflexa

2. Raciocínio clínico
- Mulher jovem de 26 anos de idade, assintomática, com vida sexual ativa desde os 18 anos, vacinada contra o HPV e com exame ginecológico objetivo rigorosamente normal. Recorre à consulta para realização de rastreio de rotina.
- **Diretrizes Atuais do Rastreio Organizado do Cancro do Colo do Útero em Portugal (Norma DGS / Programas Regionais de Rastreio Oncológico):**
  1) **Idade de Início e Intervalo:** O rastreio inicia-se aos **25 anos** e prolonga-se até aos **60-65 anos** em mulheres com história prévia de vida sexual ativa.
  2) **Método de Rastreio Primário:** Em Portugal e de acordo com as recomendações europeias atualizadas, a metodologia de eleição no rastreio de base populacional é a **Pesquisa de ADN do Vírus do Papiloma Humano de Alto Risco Oncogénico (Teste de HPV-AR)** por biologia molecular em meio líquido, realizada a cada **5 anos**.
  3) **Citologia Reflexa:** Quando o teste primário de HPV é positivo (deteta estirpes de alto risco como HPV 16, 18 ou outras), o mesmo frasco de colheita em meio líquido é submetido automaticamente a **citologia cervicovaginal em meio líquido reflexa**, permitindo estratificar o risco citológico sem necessitar de reconvocar a doente. Se a pesquisa de HPV for negativa, o teste é repetido daí a 5 anos.
  4) **Impacto da Vacinação Prévia contra o HPV:** A vacinação contra o HPV **NÃO dispensa nem modifica a realização do rastreio organizado**. Embora as vacinas confiram proteção robusta contra os serotipos mais oncogénicos (16, 18 e outros na nonavalente), não cobrem 100% dos genótipos de HPV de alto risco existentes, mantendo-se a obrigatoriedade do rastreio nas mesmas idades e intervalos.

| Estratégia de Rastreio do CCU | População Alvo | Intervalo e Conduta |
| :--- | :--- | :--- |
| **Teste Primário de HPV-AR + Citologia Reflexa** | Mulheres dos 25 aos 65 anos | **A cada 5 anos** se HPV negativo |
| **Citologia Convencional / Meio Líquido isolada** | Método anterior ou onde HPV não disponível | A cada 3 anos (após 2 anuais negativas) |
| **Mulheres Vacinadas contra o HPV** | Seguem exatamente o mesmo protocolo | **A vacinação NÃO isenta nem atrasa o rastreio** |
| **Rastreio Mamográfico Organizado** | 50 a 69 anos a cada 2 anos | Contraindicado / sem indicação aos 26 anos |

3. Porque estão erradas as outras alternativas?
- **A) Mamografia, ecografia mamária, ecografia ginecológica e rastreio cancro do colo do útero com pesquisa de HPV:** O rastreio populacional organizado do cancro da mama com mamografia bianual só tem indicação formal a partir dos 50 anos (dos 50 aos 69 anos em Portugal); realizar mamografia e ecografias de rotina numa mulher jovem saudável de 26 anos sem sintomas nem risco familiar genético viola as boas práticas e gera sobrediagnóstico e radiação desnecessária.
- **B) Fez vacinação contra HPV pelo que não está recomendado rastreio cancro do colo do útero:** Falso. A vacina não previne todas as infeções por tipos oncogénicos raros de HPV nem trata infeções prévias; as mulheres vacinadas devem cumprir exatamente o mesmo protocolo de rastreio que as não vacinadas.
- **C) Rastreio cancro do colo do útero com citologia:** Embora a citologia convencional trienal tenha sido a estratégia clássica prévia, o programa de rastreio organizado nacional adotou o teste primário de HPV de alto risco com citologia reflexa como a estratégia padrão de escolha, devido à sua sensibilidade superior para lesões pré-malignas de alto grau (CIN 2/3).
- **E) Rastreio cancro do colo do útero com citologia e ecografia ginecológica:** A ecografia ginecológica pélvica/transvaginal de rotina não tem qualquer papel nem indicação como método de rastreio populacional em mulheres assintomáticas.

4. O que estudar para a PNA?
- **Prevenção Primária vs. Secundária do Cancro do Colo do Útero:**
  * *Prevenção Primária:* Vacinação anti-HPV (no Programa Nacional de Vacinação aos 10 anos de idade, para ambos os sexos com a vacina nonavalente Gardasil 9).
  * *Prevenção Secundária:* Rastreio organizado dos 25 aos 65 anos através do teste de ADN-HPV a cada 5 anos.
  * Se HPV 16 ou 18 positivo: Encaminhamento direto para **Colposcopia** (devido ao altíssimo risco oncogénico).
  * Se outros tipos de HPV-AR positivos: Avaliar a citologia reflexa (se citologia alterada $\ge$ ASC-US $\rightarrow$ Colposcopia; se citologia normal $\rightarrow$ Repetir teste de HPV em 12 meses).

5. Insight para a prova
- **Mnemónica clínica:** "Rastreio do colo do útero em Portugal: dos 25 aos 65 anos = **Teste de HPV de alto risco de 5 em 5 anos com citologia reflexa**! Mulher vacinada faz o rastreio IGUAL a toda a gente!"
- **Dica PNA:** Guarde bem: vacina contra HPV não isenta de rastreio; ecografia e mamografia em mulher de 26 anos assintomática é erro crasso de sobrediagnóstico.`,

  // SIM2023-16-030 (idx 2949)
  "SIM2023-16-030": `Resposta correta: E — Raíz C8 (Hérnia discal C7-D1).

1. Identificação da questão
- Grande área: Ortopedia e Traumatologia / Neurologia
- Especialidade: Neurocirurgia / Ortopedia / Reumatologia
- Subtema: Radiculopatias Cervicais / Hérnia Discal Cervical / Diagnóstico Topográfico Radicular

2. Raciocínio clínico
- Doente de 45 anos com quadro típico de **radiculopatia cervical (cervicobraquialgia esquerda)** com 4 meses de evolução.
- **Semiologia Anatómica e Topografia Neurológica Rigorosa:**
  1) **Défice Sensitivo (Dermátomo):** A dor e parestesias localizam-se na **face medial (cubital) do antebraço e irradiam especificamente até ao 5º dedo da mão esquerda (bordo ulnar/cubital da mão e auricular)**. Este território cutâneo corresponde com exatidão ao **dermátomo de C8** (e T1 proximal).
  2) **Défice Motor (Miótomo):** Perda de força na **musculatura intrínseca da mão (músculos interósseos e tenares/hipotenares)** e na **flexão profunda dos dedos**. Esta inervação motora periférica depende diretamente das raízes **C8 e T1** (nervos ulnar e mediano).
  3) **Reflexos Osteotendinosos:** O reflexo tricipital abolido/diminuído pode estar presente em lesões radiculares de C7 e C8 (o arco reflexo tricipital depende predominantemente de C7, com contribuição secundária de C8).
- **Relação Anatómica Vertebro-Radicular Cervical:**
  * Na coluna cervical, existem 8 raízes nervosas cervicais (C1 a C8) para 7 vértebras cervicais (C1 a C7).
  * As raízes cervicais de C1 a C7 emergem pelo buraco de conjugação **acima** da respetiva vértebra correspondente (ex.: raiz C6 sai no espaço C5-C6; raiz C7 sai no espaço C6-C7).
  * A **raiz C8 emerge no espaço intervertebral entre a sétima vértebra cervical (C7) e a primeira vértebra dorsal/torácica (T1 ou D1)**, isto é, no espaço **C7-D1 (ou C7-T1)**.
  * Por conseguinte, uma hérnia discal posterolateral ou foraminal no disco **C7-D1** comprime diretamente a **raiz nervosa C8**.

| Raiz Cervical Acometida | Espaço Discal Típico | Território Sensitivo (Dermátomo) | Fraqueza Motora (Miótomo) | Reflexo Alterado |
| :--- | :--- | :--- | :--- | :--- |
| **C5** | C4-C5 | Face lateral do ombro / deltóide | Abdução do braço (Deltóide) | Bicipital |
| **C6** | C5-C6 | Bordo radial do antebraço e polegar (1º dedo) | Flexão do cotovelo e extensão do punho | Estilorradial / Bicipital |
| **C7** | C6-C7 | Dedo médio (3º dedo) | Extensão do cotovelo (Trícipe) e flexão punho | **Tricipital** |
| **C8** | **C7-D1 (C7-T1)** | **Face medial do antebraço e 5º dedo (auricular)** | **Musculatura intrínseca da mão / flexão dedos** | (Tricipital / normal) |
| **T1** | D1-D2 | Face medial do braço proximal | Músculos intrínsecos da mão | Nenhum |

3. Porque estão erradas as outras alternativas?
- **A) Raíz C6 (Hérnia discal C5-C6):** A compressão da raiz C6 manifesta-se por dor e parestesias que irradiam pela face lateral do antebraço até ao polegar e indicador (1º e 2º dedos), com fraqueza na extensão do punho e flexão do antebraço e hiporreflexia do bicípete ou estilorradial.
- **B) Raíz C6 (Hérnia discal C6-C7):** A hérnia discal C6-C7 comprime a raiz C7 e não a C6.
- **C) Raíz C7 (Hérnia discal C6-C7):** A radiculopatia de C7 (a mais frequente da coluna cervical) afeta o dedo médio (3º dedo), cursa com fraqueza clássica da extensão do cotovelo (trícipe) e extensão dos dedos, poupando a musculatura intrínseca da mão e o 5º dedo.
- **D) Raíz C7 (Hérnia discal C7-C8):** Erro anatómico grosseiro; não existe vértebra C8, pelo que não existe espaço intervertebral C7-C8.

4. O que estudar para a PNA?
- **Diagnóstico Topográfico Rápido das Radiculopatias Cervicais:**
  * **C5:** Ombro / Deltóide $\rightarrow$ Reflexo bicipital.
  * **C6:** Polegar (1º dedo) $\rightarrow$ Reflexo estilorradial (braquiorradial).
  * **C7:** Dedo médio (3º dedo) $\rightarrow$ Reflexo tricipital.
  * **C8:** Dedo mindinho (5º dedo) + Músculos intrínsecos da mão $\rightarrow$ Hérnia no espaço C7-T1!
- **Manobras Provocatórias:** Teste de Spurling (compressão axial com rotação/inclinação da cabeça para o lado afetado reproduz a radiculopatia com alta especificidade).

5. Insight para a prova
- **Mapeamento imediato:** "Dor a correr pelo lado medial do antebraço até ao 5º dedo (mindinho) + fraqueza nos pequenos músculos da mão = RAIZ C8! Como a raiz C8 sai abaixo de C7 e acima de D1, o disco é o **C7-D1**!"
- **Dica PNA:** Lembre-se que existem 7 vértebras cervicais e 8 raízes: a raiz C8 "encaixa" precisamente na transição entre a última cervical (C7) e a primeira dorsal (D1).`,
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

console.log('Batch 278 (e fix 2935) concluído com sucesso: ' + updatedCount + ' questões atualizadas.');
console.log('Total acumulado no checkpoint: ' + checkpoint.doneIds.length + ' / 5073 (' + ((checkpoint.doneIds.length / 5073) * 100).toFixed(1) + '%)');
