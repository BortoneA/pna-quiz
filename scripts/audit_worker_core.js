const fs = require('fs');
const path = require('path');

// ============================================================================
// TAXONOMIA CANÓNICA MASTER DO PNA - 4ª EDIÇÃO
// ============================================================================
const PNA_CANONICAL_TAXONOMY = {
  'Cardiologia, Cirurgia Vascular e Cardiovascular': [
    'Enfarte Agudo do Miocárdio e Síndromes Coronárias Agudas',
    'Insuficiência Cardíaca e Choque Cardiogénico',
    'Disritmias Auriculares e Ventriculares',
    'Valvulopatias e Endocardite Infecciosa',
    'Miocardiopatias e Doenças do Pericárdio',
    'Hipertensão Arterial Primária e Secundária',
    'Aneurismas, Disseção da Aorta e Doença Arterial Periférica',
    'Tromboembolismo Pulmonar e Doença Tromboembólica Venosa',
    'Cardiopatias Congénitas no Adulto e Criança',
    'Paragem Cardiorrespiratória e Reanimação (SBV e SAV)',
    'Síncope e Doenças das Veias e Linfáticos'
  ],
  'Pneumologia e Cirurgia Torácica': [
    'Diagnóstico, Classificação de Gravidade e Tratamento da Asma',
    'Diagnóstico, Classificação GOLD e Manejo da DPOC',
    'Pneumonia Adquirida na Comunidade (PAC) e Estratificação de Risco',
    'Diagnóstico, Tratamento e Prevenção da Tuberculose Pulmonar',
    'Abordagem ao Derrame Pleural (Critérios de Light) e Pneumotórax',
    'Cancro do Pulmão e Abordagem do Nódulo Pulmonar Solitário',
    'Fibrose Pulmonar Idiopática e Sarcoidose Pulmonar',
    'Síndrome de Apneia Obstrutiva do Sono (SAOS) e Ventilação Não-Invasiva',
    'Bronquiectasias, Infeções Respiratórias e Insuficiência Respiratória Aguda'
  ],
  'Gastroenterologia e Cirurgia Geral': [
    'DRGE, Esofagites, Acalásia e Motilidade Esofágica',
    'Úlcera Péptica, Infeção por H. Pylori e HDA',
    'Doença de Crohn e Colite Ulcerosa',
    'Cancro Colorretal, Cancro Gástrico e Hepatobiliopancreático',
    'Diverticulite Aguda e Doença Diverticular do Cólon',
    'Apendicite Aguda, Oclusão Intestinal e Abdómen Agudo',
    'Cirrose, Hipertensão Portal e Insuficiência Hepática',
    'Colelitíase, Colecistite Aguda e Colangite',
    'Pancreatite Aguda e Crónica',
    'Hepatites Virais, Autoimunes e Doença Hepática Gordurosa',
    'Hérnias Inguinais, Femorais e Parede Abdominal',
    'Hemorroidas, Fissuras e Patologia Anorretal',
    'Doença Celíaca e Diarreia Crónica/Aguda',
    'Complicações Cirúrgicas Pós-Operatórias e Cirurgia Bariátrica'
  ],
  'Pediatria': [
    'Avaliação do Crescimento Estaturo-Ponderal e Marcos Psicomotores',
    'Programa Nacional de Vacinação e Vacinas na Criança',
    'Doenças Exantemáticas da Infância e Doença de Kawasaki',
    'Adaptação Neonatal, Icterícia e Patologia Respiratória Neonatal',
    'Bronquiolite Aguda, Laringotraqueíte e Pneumonia Pediátrica',
    'Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal',
    'Enurese Noturna: Diagnóstico e Tratamento (Alarme de Urina)',
    'Febre Sem Foco, Sépsis Pediátrica e Infeções Neonatais',
    'Nefro-Urologia Pediátrica e ITU na Infância',
    'Emergências Pediátricas, Intoxicações e Acidentes',
    'Neuropediatria, Crises Febris e Epilepsia na Infância'
  ],
  'Ginecologia e Obstetrícia': [
    'Consultas Pré-Natais, Rastreios e Diagnóstico Pré-Natal',
    'Abortamento, Gravidez Ectópica e Doença Trofoblástica',
    'Pré-Eclâmpsia, Eclâmpsia e Síndrome HELLP',
    'Fases do Parto, Distócias e Indicações de Cesariana',
    'Ameaça de Parto Pré-Termo, Tocólise e Corticoterapia',
    'Rastreio, Diagnóstico e Tratamento do Diabetes Gestacional',
    'Hemorragia Pós-Parto e Complicações do Puerpério',
    'Infeções na Gravidez (TORCH, EGB, ITU na Gestação)',
    'Métodos Contracetivos Hormonais, DIU e de Barreira',
    'Vulvovaginites e Doença Inflamatória Pélvica (DIP)',
    'Classificação PALM-COEIN, Miomas e Hiperplasia Endometrial',
    'Rastreio do Cancro do Colo do Útero, HPV e Neoplasia Intraepitelial',
    'Cancro da Mama e Lesões Mamárias Benignas',
    'Amenorreia, SOP e Infertilidade Conjugal',
    'Climatério, Menopausa e Incontinência Urinária Feminina',
    'Cancro do Ovário e Neoplasias Ginecológicas'
  ],
  'Psiquiatria': [
    'Perturbação Depressiva Major, Distimia e Tratamento Antidepressivo',
    'Perturbação Afetiva Bipolar e Terapêutica com Estabilizadores',
    'Esquizofrenia e Outras Psicoses / Antipsicóticos',
    'Perturbação de Ansiedade Generalizada, Pânico e Fobias',
    'TOC e Perturbação de Stress Pós-Traumático',
    'Alcoolismo, Síndromes de Abstinência e Toxicodependências',
    'Anorexia e Bulimia Nervosa',
    'Insónia e Perturbações do Sono',
    'Agitação Psicomotora, Episódios Confusionais e Emergências Psiquiátricas no Internamento',
    'Delirium e Síndromes Confusionais Agudas no Idoso',
    'Perturbações da Personalidade e do Comportamento',
    'Ética Médica, Consentimento Informado, Deontologia e Cuidados Paliativos'
  ],
  'Neurologia e Neurocirurgia': [
    'AVC Isquémico e Hemorrágico',
    'Cefaleias Primárias e Secundárias',
    'Crises Epiléticas e Síndromes Epiléticos',
    'Demência e Doença de Alzheimer',
    'Parkinsonismo e Perturbações do Movimento',
    'Esclerose Múltipla (EM) e Doenças Desmielinizantes',
    'Miastenia Gravis e Doenças da Junção Neuromuscular',
    'Síndrome de Guillain-Barré e Neuropatias Periféricas',
    'Esclerose Lateral Amiotrófica (ELA) e Doenças do Neurónio Motor',
    'Tumores Cerebrais e RM do Sistema Nervoso Central',
    'Traumatismos Cranioencefálicos e Patologia Neurocirúrgica',
    'Radiculopatias, Doenças da Coluna Vertebral e Compressão Medular',
    'Coma, Morte Cerebral e Doente Crítico Neurológico'
  ],
  'Nefrologia': [
    'Injúria Renal Aguda: Diagnóstico, Estadiamento KDIGO e Tratamento',
    'Doença Renal Crónica e Terapêutica Renal de Substituição',
    'Alterações do Sódio, Potássio e Volume Extracelular',
    'Acidose e Alcalose Metabólica e Respiratória',
    'Síndromes Nefrítica, Nefrótica e Glomerulonefrites',
    'Nefrites Tubulointersticiais Agudas e Crónicas',
    'Doença Renal Policística Autossómica Dominante (DRPAD) e Quistos Renais',
    'Estenose de Artéria Renal e Hipertensão Renovascular'
  ],
  'Urologia': [
    'Hiperplasia Benigna da Próstata e Cancro da Próstata',
    'Litíase Urinária e Cólica Nefrítica',
    'Neoplasias do Rim, Bexiga e Testículo',
    'Escroto Agudo (Torção Testicular, Epididimite)',
    'Incontinência Urinária, Disfunção Miccional e Estenose Uretral'
  ],
  'Infecciologia e Microbiologia': [
    'Meningites Bacterianas, Virais e Encefalites',
    'Diagnóstico, TARV e Infeções Oportunistas no VIH/SIDA',
    'Critérios Diagnósticos de Sepsis e Abordagem Inicial na Primeira Hora',
    'Cistite Aguda, Pielonefrite e ITU Complicada',
    'Sífilis, Uretrites e Úlceras Genitais',
    'Malária, Arboviroses e Parasitoses Tropicais',
    'Antibioterapia para Infecções Respiratórias Agudas',
    'Zoonoses, Doença de Lyme, Rickettsioses e Febre de Origem Indeterminada',
    'Infeções Fúngicas Sistémicas e Infeções no Hospedeiro Imunodeprimido'
  ],
  'Hematologia': [
    'Diagnóstico e Terapêutica da Anemia por Carência de Ferro',
    'Défice de Vitamina B12 e Folato',
    'Anemia de Doença Crónica e da Doença Renal',
    'Hemoglobinopatias, Esferocitose e Hemólise Autoimune',
    'PTI, PTT, CIVD e Trombocitopenias',
    'Hemofilias, Doença de Von Willebrand e Anticoagulantes',
    'LMC, LLC, Policitemia Vera e Trombocitemia Essencial',
    'Mieloma Múltiplo e Gamapatia Monoclonal de Significado Indeterminado (MGUS)',
    'Linfoma de Hodgkin e Linfomas Não-Hodgkin B e T',
    'Leucemia Mieloide e Linfoide Aguda',
    'Medicina Transfusional e Reações Pós-Transfusionais'
  ],
  'Endocrinologia': [
    'Diabetes Mellitus Tipo 2 e Antidiabéticos Não Insulínicos',
    'Diabetes Mellitus Tipo 1 e Complicações Agudas / Insulina',
    'Patologia da Tiroide: Nódulos, Hipotiroidismo e Hipertiroidismo',
    'Distúrbios das Glândulas Adrenais (Córtex e Medula)',
    'Distúrbios do Cálcio e Paratiroide',
    'Patologia Hipofisária e Hipotalâmica',
    'Dislipidemias e Risco Cardiovascular Metabólico',
    'Síndromes de Neoplasia Endócrina Múltipla (NEM)',
    'Avaliação Nutricional, Obesidade e Distúrbios das Vitaminas'
  ],
  'Reumatologia': [
    'Critérios Diagnósticos, Manifestações Articulares/Extra-articulares e DMARDs',
    'Manifestações Clínicas, Autoanticorpos e Tratamento do LES',
    'Espondilite Anquilosante, Artrite Psoriática e Reativa',
    'Gota Aguda, Hiperuricemia Crónica e Doença por Cristais de PFC',
    'Esclerodermia, Síndrome de Sjögren e Dermatomiosite',
    'Vasculites de Grandes, Médios e Pequenos Vasos',
    'Síndrome do Anticorpo Antifosfolipídico (SAF)',
    'Osteoartrite / Artrose Periférica e Axial',
    'Artrite Séptica e Infeções Articulares',
    'Polimialgia Reumática e Arterite de Células Gigantes'
  ],
  'Ortopedia': [
    'Fraturas e Luxações dos Membros Superiores e Inferiores',
    'Abordagem ao Politraumatizado e Síndrome Compartimental',
    'Fraturas Vertebrais, Hérnia Discal e Compressão Radicular',
    'Lesões Ligamentares, Meniscais e Tendinopatias',
    'Deformidades Vertebrais da Criança e Adolescente (Escoliose)',
    'Escala de Glasgow e Triagem no Trauma'
  ],
  'Dermatologia': [
    'Cancro Cutâneo Não-Melanoma e Melanoma Maligno',
    'Psoríase, Líquen Plano e Pitiríase Rósea de Gibert',
    'Urticária, Angioedema e Reações Graves a Fármacos (SSJ/NET)',
    'Dermatite Atópica, de Contacto e Seborreica',
    'Dermatoses Infecciosas (Bacterianas, Víricas, Micoses Cutâneas)'
  ],
  'Otorrinolaringologia': [
    'Otites, Hipoacusias e Síndromes Vertiginosas (VPPB, Menière)',
    'Rinite, Rinossinusite Aguda/Crónica e Epistaxis',
    'Faringoamigdalites, Complicações Supurativas, Laringologia e Massas Cervicais'
  ],
  'Oftalmologia': [
    'Diagnóstico Diferencial do Olho Vermelho (Conjuntivites, Uveítes, Glaucoma Agudo)',
    'Perda Súbita e Gradual da Visão (Retinopatias, Oclusões Vasculares, DMRI)'
  ]
};

const OLD_127_SUBAREAS = new Set([
  'Esclerose Lateral Amiotrófica (ELA) e Doenças do Neurónio Motor',
  'Parkinsonismo e Perturbações do Movimento',
  'Traumatismos Cranioencefálicos e Patologia Neurocirúrgica',
  'Demência e Doença de Alzheimer',
  'AVC Isquémico e Hemorrágico',
  'Tumores Cerebrais e RM do Sistema Nervoso Central',
  'Crises Epiléticas e Síndromes Epiléticos',
  'Síndrome de Guillain-Barré e Neuropatias Periféricas',
  'Miastenia Gravis e Doenças da Junção Neuromuscular',
  'Cefaleias Primárias e Secundárias',
  'Esclerose Múltipla (EM) e Doenças Desmielinizantes',
  'Avaliação do Crescimento Estaturo-Ponderal e Marcos Psicomotores',
  'Doenças Exantemáticas da Infância e Doença de Kawasaki',
  'Programa Nacional de Vacinação e Vacinas na Criança',
  'Adaptação Neonatal, Icterícia e Patologia Respiratória Neonatal',
  'Enurese Noturna: Diagnóstico e Tratamento (Alarme de Urina)',
  'Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal',
  'Bronquiolite Aguda, Laringotraqueíte e Pneumonia Pediátrica',
  'Défice de Vitamina B12 e Folato',
  'Anemia de Doença Crónica e da Doença Renal',
  'Linfoma de Hodgkin e Linfomas Não-Hodgkin B e T',
  'Diagnóstico e Terapêutica da Anemia por Carência de Ferro',
  'LMC, LLC, Policitemia Vera e Trombocitemia Essencial',
  'Mieloma Múltiplo e Gamapatia Monoclonal de Significado Indeterminado (MGUS)',
  'Leucemia Mieloide e Linfoide Aguda',
  'Hemofilias, Doença de Von Willebrand e Anticoagulantes',
  'PTI, PTT, CIVD e Trombocitopenias',
  'Hemoglobinopatias, Esferocitose e Hemólise Autoimune',
  'Métodos Contracetivos Hormonais, DIU e de Barreira',
  'Abortamento, Gravidez Ectópica e Doença Trofoblástica',
  'Consultas Pré-Natais, Rastreios e Diagnóstico Pré-Natal',
  'Pré-Eclâmpsia, Eclâmpsia e Síndrome HELLP',
  'Classificação PALM-COEIN, Miomas e Hiperplasia Endometrial',
  'Rastreio do Cancro do Colo do Útero, HPV e Neoplasia Intraepitelial',
  'Fases do Parto, Distócias e Indicações de Cesariana',
  'Cancro da Mama e Lesões Mamárias Benignas',
  'Amenorreia, SOP e Infertilidade Conjugal',
  'Exame Ginecológico e Avaliação da Saúde da Mulher',
  'Rastreio, Diagnóstico e Tratamento do Diabetes Gestacional',
  'Vulvovaginites e Doença Inflamatória Pélvica (DIP)',
  'Ameaça de Parto Pré-Termo, Tocólise e Corticoterapia',
  'Cancro Colorretal, Cancro Gástrico e Hepatobiliopancreático',
  'Cirrose, Hipertensão Portal e Insuficiência Hepática',
  'Úlcera Péptica, Infeção por H. Pylori e HDA',
  'Diverticulite Aguda e Doença Diverticular do Cólon',
  'DRGE, Esofagites, Acalásia e Motilidade Esofágica',
  'Apendicite Aguda, Oclusão Intestinal e Abdómen Agudo',
  'Neoplasia da Próstata, Litíase Urinária e Patologia Urológica',
  'Doença de Crohn e Colite Ulcerosa',
  'Colelitíase, Colecistite Aguda e Colangite',
  'Doença Celíaca e Diarreia Crónica/Aguda',
  'Hérnias Inguinais, Femorais e Incisionais',
  'Constipação Crónica e Manometria Anorretal',
  'Hemorroidas, Fissuras e Supurações Anais',
  'Doença de Hirschsprung e Malformações Congénitas Digestivas',
  'Perturbação Depressiva Major, Distimia e Tratamento Antidepressivo',
  'Insónia e Perturbações do Sono',
  'Esquizofrenia e Outras Psicoses / Antipsicóticos',
  'Perturbação de Ansiedade Generalizada, Pânico e Fobias',
  'Perturbação Afetiva Bipolar e Terapêutica com Estabilizadores',
  'Avaliação Funcional e Cuidados Paliativos',
  'Neurobiologia do Comportamento e Deontologia Médica',
  'Alcoolismo, Síndromes de Abstinência e Toxicodependências',
  'Anorexia e Bulimia Nervosa',
  'TOC e Perturbação de Stress Pós-Traumático',
  'Agitação Psicomotora, Episódios Confusionais e Emergências Psiquiátricas no Internamento',
  'Miocardiopatias e Doenças do Pericárdio',
  'Hipertensão Arterial Primária e Secundária',
  'Enfarte Agudo do Miocárdio e Síndromes Coronárias Agudas',
  'Insuficiência Cardíaca e Choque Cardiogénico',
  'Disritmias Auriculares e Ventriculares',
  'Tromboembolismo Pulmonar e Doença Tromboembólica Venosa',
  'Aneurismas, Disseção da Aorta e Doença Arterial Periférica',
  'Valvulopatias e Endocardite Infecciosa',
  'Cardiopatias Congénitas no Adulto e Criança',
  'Otites, Hipoacusias e Síndromes Vertiginosas (VPPB, Menière)',
  'Rinite, Rinossinusite Aguda/Crónica e Epistaxis',
  'Faringoamigdalites, Complicações Supurativas, Laringologia e Massas Cervicais',
  'Fraturas Vertebrais, Hérnia Discal e Compressão Radicular',
  'Deformidades Vertebrais da Criança e Adolescente (Escoliose)',
  'Abordagem ao Politraumatizado e Síndrome Compartimental',
  'Lesões Ligamentares, Meniscais e Tendinopatias',
  'Fraturas e Luxações dos Membros Superiores e Inferiores',
  'Escala de Glasgow e Triagem no Trauma',
  'Meningites Bacterianas, Virais e Encefalites',
  'Diagnóstico, TARV e Infeções Oportunistas no VIH/SIDA',
  'Sífilis, Uretrites e Úlceras Genitais',
  'Cistite Aguda, Pielonefrite e ITU Complicada',
  'Critérios Diagnósticos de Sepsis e Abordagem Inicial na Primeira Hora',
  'Antibioterapia para Infecções Respiratórias Agudas',
  'Malária, Arboviroses e Parasitoses Tropicais',
  'Pneumonia Adquirida na Comunidade (PAC) e Estratificação de Risco',
  'Diagnóstico, Classificação de Gravidade e Tratamento da Asma',
  'Diagnóstico, Classificação GOLD e Manejo da DPOC',
  'Diagnóstico, Tratamento e Prevenção da Tuberculose Pulmonar',
  'Abordagem ao Derrame Pleural (Critérios de Light) e Pneumotórax',
  'Cancro do Pulmão e Abordagem do Nódulo Pulmonar Solitário',
  'Fibrose Pulmonar Idiopática e Sarcoidose Pulmonar',
  'Diabetes Mellitus Tipo 2 e Antidiabéticos Não Insulínicos',
  'Patologia da Tiroide: Nódulos, Hipotiroidismo e Hipertiroidismo',
  'Distúrbios do Cálcio e Paratiroide',
  'Diabetes Mellitus Tipo 1 e Complicações Agudas / Insulina',
  'Dislipidemias e Risco Cardiovascular Metabólico',
  'Distúrbios das Glândulas Adrenais (Córtex e Medula)',
  'Síndromes de Neoplasia Endócrina Múltipla (NEM)',
  'Patologia Hipofisária e Hipotalâmica',
  'Injúria Renal Aguda: Diagnóstico, Estadiamento KDIGO e Tratamento',
  'Acidose e Alcalose Metabólica e Respiratória',
  'Alterações do Sódio, Potássio e Volume Extracelular',
  'Nefrites Tubulointersticiais Agudas e Crónicas',
  'Doença Renal Crónica e Terapêutica Renal de Substituição',
  'Doença Renal Policística Autossómica Dominante (DRPAD) e Quistos Renais',
  'Síndromes Nefrítica, Nefrótica e Glomerulonefrites',
  'Estenose de Artéria Renal e Rins Policísticos',
  'Critérios Diagnósticos, Manifestações Articulares/Extra-articulares e DMARDs',
  'Vasculites de Grandes, Médios e Pequenos Vasos',
  'Osteoartrite / Artrose Periférica e Axial',
  'Síndrome do Anticorpo Antifosfolipídico (SAF)',
  'Esclerodermia, Síndrome de Sjögren e Dermatomiosite',
  'Gota Aguda, Hiperuricemia Crónica e Doença por Cristais de PFC',
  'Manifestações Clínicas, Autoanticorpos e Tratamento do LES',
  'Espondilite Anquilosante, Artrite Psoriática e Reativa',
  'Diagnóstico Diferencial do Olho Vermelho (Conjuntivites, Uveítes, Glaucoma Agudo)',
  'Cancro Cutâneo Não-Melanoma e Melanoma Maligno',
  'Psoríase, Líquen Plano e Pitiríase Rósea de Gibert',
  'Urticária, Angioedema e Reações Graves a Fármacos (SSJ/NET)',
  'Dermatite Atópica, de Contacto e Seborreica'
]);

// Mapeamento semântico de especialidades específicas prioritárias
const SPECIFIC_ESP_MAP = [
  { regex: /\burologia\b|\bpróstata\b|\bescroto\b|\btestículo\b|\bcólica nefrítica\b/i, area: 'Urologia' },
  { regex: /\boftalmologia\b|\bvisão\b|\bglaucoma\b|\bcatarata\b|\bolho\b/i, area: 'Oftalmologia' },
  { regex: /\botorrinolaringologia\b|\borl\b|\botite\b|\blaringologia\b|\bfaring/i, area: 'Otorrinolaringologia' },
  { regex: /\bdermatologia\b|\bcutânea\b|\bmelanoma\b/i, area: 'Dermatologia' },
  { regex: /\bpediatria\b|\bneonatologia\b|\blactente\b|\brecém-nascido\b|\bpediátric/i, area: 'Pediatria' },
  { regex: /\bginecologia\b|\bobstetrícia\b|\bmaterno\b|\bpré-natal\b|\bpuerpér|\bparto\b/i, area: 'Ginecologia e Obstetrícia' },
  { regex: /\bpsiquiatria\b|\bsaúde mental\b|\baditologia\b|\balcoologia\b|\bpsicot|\bdepress/i, area: 'Psiquiatria' },
  { regex: /\bneurologia\b|\bneurocirurgia\b|\bneuro/i, area: 'Neurologia e Neurocirurgia' },
  { regex: /\bnefrologia\b|\bdiálise\b|\bglomerul/i, area: 'Nefrologia' },
  { regex: /\bhematologia\b|\blinfoma\b|\bleucemia\b|\bmieloma\b|\banemia\b|\bcoagula/i, area: 'Hematologia' },
  { regex: /\bendocrinologia\b|\bdiabetes\b|\btiroide\b|\badrenal\b|\bhipófise\b/i, area: 'Endocrinologia' },
  { regex: /\breumatologia\b|\blúpus\b|\bartrite\b|\bespondil/i, area: 'Reumatologia' },
  { regex: /\binfecciologia\b|\binfeciosas\b|\binfecciosas\b|\bmicrobiologia\b|\bvih\b|\bsida\b/i, area: 'Infecciologia e Microbiologia' },
  { regex: /\bpneumologia\b|\btorácica\b|\bpleura\b|\basma\b|\bdpoc\b/i, area: 'Pneumologia e Cirurgia Torácica' },
  { regex: /\bcardiologia\b|\bvascular\b|\bcoronár|\bhipertensão\b/i, area: 'Cardiologia, Cirurgia Vascular e Cardiovascular' },
  { regex: /\bortopedia\b|\btrauma\b|\bfratura\b|\bluxação\b/i, area: 'Ortopedia' },
  { regex: /\bgastroenterologia\b|\bgastrenterologia\b|\bcirurgia geral\b|\bdigestiv|\bhepatol|\bcolorret/i, area: 'Gastroenterologia e Cirurgia Geral' }
];

const GENERIC_ESP_MAP = [
  { regex: /\bpaliativos\b|\bética\b|\bdeontologia\b/i, area: 'Psiquiatria' },
  { regex: /\bemergência\b|\bintensivos\b|\burgência\b/i, area: 'Cardiologia, Cirurgia Vascular e Cardiovascular' }
];

function stemMatch(s1, s2) {
  const w1 = s1.toLowerCase().replace(/[^a-z0-9áéíóúãõç]/gi, ' ').split(/\s+/).filter(w => w.length >= 4);
  const w2 = s2.toLowerCase().replace(/[^a-z0-9áéíóúãõç]/gi, ' ').split(/\s+/).filter(w => w.length >= 4);
  let score = 0;
  for (const a of w1) {
    for (const b of w2) {
      if (a === b) {
        score += 3;
      } else if (a.length >= 5 && b.length >= 5 && (a.startsWith(b.slice(0, 5)) || b.startsWith(a.slice(0, 5)))) {
        score += 2;
      }
    }
  }
  return score;
}

function auditarQuestao(q) {
  const exp = q.explicacao || '';
  const enunciado = q.enunciado || '';
  const doenca = q.doenca_ou_conjunto_de_doencas || '';

  const gaMatch = exp.match(/Grande [áa]rea:\s*([^\n\r]+)/i);
  const espMatch = exp.match(/Especialidade:\s*([^\n\r]+)/i);
  const subMatch = exp.match(/Subtema:\s*([^\n\r]+)/i);

  const ga = gaMatch ? gaMatch[1].trim() : '';
  const esp = espMatch ? espMatch[1].trim() : '';
  const sub = subMatch ? subMatch[1].trim() : '';

  // 1. Determinação da Área correta
  let targetArea = null;

  for (const item of SPECIFIC_ESP_MAP) {
    if (item.regex.test(esp)) {
      targetArea = item.area;
      break;
    }
  }

  if (!targetArea) {
    for (const item of SPECIFIC_ESP_MAP) {
      if (item.regex.test(ga)) {
        targetArea = item.area;
        break;
      }
    }
  }

  if (!targetArea) {
    for (const item of SPECIFIC_ESP_MAP) {
      if (item.regex.test(sub) || item.regex.test(doenca)) {
        targetArea = item.area;
        break;
      }
    }
  }

  if (!targetArea) {
    for (const item of GENERIC_ESP_MAP) {
      if (item.regex.test(esp) || item.regex.test(ga)) {
        targetArea = item.area;
        break;
      }
    }
  }

  if (!targetArea || !PNA_CANONICAL_TAXONOMY[targetArea]) {
    targetArea = PNA_CANONICAL_TAXONOMY[q.area] ? q.area : 'Cardiologia, Cirurgia Vascular e Cardiovascular';
  }

  // 2. Determinação da Subárea correta na taxonomia da targetArea
  const availableSubareas = PNA_CANONICAL_TAXONOMY[targetArea];
  let targetSubarea = q.subarea;

  // Se a área for a mesma e a subárea atual já é válida na taxonomia
  if (targetArea === q.area && availableSubareas.includes(q.subarea)) {
    const subLower = (sub + ' ' + doenca).toLowerCase();
    const overlapScore = stemMatch(q.subarea, subLower);

    const hasOverlap = overlapScore > 0 ||
      (q.subarea.includes('B12') && subLower.includes('cobalamina')) ||
      (q.subarea.includes('ELA') && subLower.includes('ela')) ||
      (q.subarea.includes('Parkinson') && subLower.includes('parkinson')) ||
      (q.subarea.includes('Alzheimer') && subLower.includes('alzheimer')) ||
      (q.subarea.includes('Pneumonia') && subLower.includes('pneumonia')) ||
      (q.subarea.includes('Asma') && subLower.includes('asma')) ||
      (q.subarea.includes('DPOC') && subLower.includes('dpoc')) ||
      (q.subarea.includes('VIH') && subLower.includes('vih')) ||
      (q.subarea.includes('AVC') && subLower.includes('avc')) ||
      (q.subarea.includes('Enfarte') && (subLower.includes('enfarte') || subLower.includes('coronár') || subLower.includes('stemi'))) ||
      (q.subarea.includes('Insuficiência Cardíaca') && subLower.includes('cardíaca'));

    const isFakeDepression = q.subarea.includes('Perturbação Depressiva Major') && !subLower.includes('depress') && !subLower.includes('distimia');

    if (hasOverlap && !isFakeDepression) {
      targetSubarea = q.subarea;
      const isNew = !OLD_127_SUBAREAS.has(targetSubarea);
      return {
        id: q.id,
        currentArea: q.area,
        currentSubarea: q.subarea,
        auditedArea: targetArea,
        auditedSubarea: targetSubarea,
        isCompatible: true,
        isNewSubarea: isNew,
        clinicalEvidence: sub || doenca || esp
      };
    }
  }

  // Busca a subárea canónica mais compatível usando stemMatch
  const searchCorpus = (sub + ' ' + doenca + ' ' + enunciado).toLowerCase();
  let bestSubarea = null;
  let maxScore = -1;

  for (const subCandidate of availableSubareas) {
    let score = stemMatch(subCandidate, sub) * 5;
    score += stemMatch(subCandidate, doenca) * 3;
    score += stemMatch(subCandidate, searchCorpus);

    if (score > maxScore) {
      maxScore = score;
      bestSubarea = subCandidate;
    }
  }

  targetSubarea = bestSubarea || availableSubareas[0];

  const isNewSubarea = !OLD_127_SUBAREAS.has(targetSubarea);
  const isCompatible = (targetArea === q.area) && (targetSubarea === q.subarea);

  return {
    id: q.id,
    currentArea: q.area,
    currentSubarea: q.subarea,
    auditedArea: targetArea,
    auditedSubarea: targetSubarea,
    isCompatible,
    isNewSubarea,
    clinicalEvidence: sub || doenca || esp
  };
}

module.exports = {
  PNA_CANONICAL_TAXONOMY,
  auditarQuestao
};
