export interface PnaSubareaInfo {
  nome: string;
  totalQuestoes: number;
}

export interface PnaAreaInfo {
  id: number;
  nome: string;
  icon: string;
  totalQuestoes: number;
  porcentagem: string;
  totalSubareas: number;
  subareas: Record<string, number>;
}

export const PNA_CANONICAL_AREAS: PnaAreaInfo[] = [
  {
    id: 1,
    nome: "Pediatria",
    icon: "child_care",
    totalQuestoes: 760,
    porcentagem: "14.98%",
    totalSubareas: 11,
    subareas: {
      "Doenças Exantemáticas da Infância e Doença de Kawasaki": 227,
      "Adaptação Neonatal, Icterícia e Patologia Respiratória Neonatal": 130,
      "Avaliação do Crescimento Estaturo-Ponderal e Marcos Psicomotores": 70,
      "Bronquiolite Aguda, Laringotraqueíte e Pneumonia Pediátrica": 69,
      "Programa Nacional de Vacinação e Vacinas na Criança": 58,
      "Enurese Noturna: Diagnóstico e Tratamento (Alarme de Urina)": 57,
      "Febre Sem Foco, Sépsis Pediátrica e Infeções Neonatais": 41,
      "Diarreia Aguda, Desidratação, EHP e Invaginação Intestinal": 40,
      "Nefro-Urologia Pediátrica e ITU na Infância": 29,
      "Neuropediatria, Crises Febris e Epilepsia na Infância": 27,
      "Emergências Pediátricas, Intoxicações e Acidentes": 12
    }
  },
  {
    id: 2,
    nome: "Gastroenterologia e Cirurgia Geral",
    icon: "gastroenterology",
    totalQuestoes: 538,
    porcentagem: "10.61%",
    totalSubareas: 14,
    subareas: {
      "Cirrose, Hipertensão Portal e Insuficiência Hepática": 119,
      "Cancro Colorretal, Cancro Gástrico e Hepatobiliopancreático": 60,
      "DRGE, Esofagites, Acalásia e Motilidade Esofágica": 51,
      "Doença de Crohn e Colite Ulcerosa": 47,
      "Colelitíase, Colecistite Aguda e Colangite": 39,
      "Diverticulite Aguda e Doença Diverticular do Cólon": 35,
      "Apendicite Aguda, Oclusão Intestinal e Abdómen Agudo": 34,
      "Pancreatite Aguda e Crónica": 30,
      "Úlcera Péptica, Infeção por H. Pylori e HDA": 26,
      "Hemorroidas, Fissuras e Patologia Anorretal": 25,
      "Complicações Cirúrgicas Pós-Operatórias e Cirurgia Bariátrica": 21,
      "Hérnias Inguinais, Femorais e Parede Abdominal": 18,
      "Hepatites Virais, Autoimunes e Doença Hepática Gordurosa": 18,
      "Doença Celíaca e Diarreia Crónica/Aguda": 15
    }
  },
  {
    id: 3,
    nome: "Ginecologia e Obstetrícia",
    icon: "pregnant_woman",
    totalQuestoes: 503,
    porcentagem: "9.92%",
    totalSubareas: 16,
    subareas: {
      "Consultas Pré-Natais, Rastreios e Diagnóstico Pré-Natal": 69,
      "Abortamento, Gravidez Ectópica e Doença Trofoblástica": 64,
      "Classificação PALM-COEIN, Miomas e Hiperplasia Endometrial": 43,
      "Climatério, Menopausa e Incontinência Urinária Feminina": 41,
      "Fases do Parto, Distócias e Indicações de Cesariana": 39,
      "Hemorragia Pós-Parto e Complicações do Puerpério": 36,
      "Cancro da Mama e Lesões Mamárias Benignas": 33,
      "Métodos Contracetivos Hormonais, DIU e de Barreira": 30,
      "Rastreio do Cancro do Colo do Útero, HPV e Neoplasia Intraepitelial": 26,
      "Vulvovaginites e Doença Inflamatória Pélvica (DIP)": 23,
      "Infeções na Gravidez (TORCH, EGB, ITU na Gestação)": 23,
      "Amenorreia, SOP e Infertilidade Conjugal": 23,
      "Rastreio, Diagnóstico e Tratamento do Diabetes Gestacional": 19,
      "Ameaça de Parto Pré-Termo, Tocólise e Corticoterapia": 17,
      "Pré-Eclâmpsia, Eclâmpsia e Síndrome HELLP": 12,
      "Cancro do Ovário e Neoplasias Ginecológicas": 5
    }
  },
  {
    id: 4,
    nome: "Psiquiatria",
    icon: "psychology",
    totalQuestoes: 458,
    porcentagem: "9.03%",
    totalSubareas: 12,
    subareas: {
      "Perturbação Depressiva Major, Distimia e Tratamento Antidepressivo": 149,
      "Perturbação de Ansiedade Generalizada, Pânico e Fobias": 78,
      "Alcoolismo, Síndromes de Abstinência e Toxicodependências": 59,
      "Esquizofrenia e Outras Psicoses / Antipsicóticos": 38,
      "Perturbação Afetiva Bipolar e Terapêutica com Estabilizadores": 35,
      "Insónia e Perturbações do Sono": 28,
      "Delirium e Síndromes Confusionais Agudas no Idoso": 17,
      "Anorexia e Bulimia Nervosa": 15,
      "TOC e Perturbação de Stress Pós-Traumático": 12,
      "Agitação Psicomotora, Episódios Confusionais e Emergências Psiquiátricas no Internamento": 11,
      "Ética Médica, Consentimento Informado, Deontologia e Cuidados Paliativos": 9,
      "Perturbações da Personalidade e do Comportamento": 7
    }
  },
  {
    id: 5,
    nome: "Neurologia e Neurocirurgia",
    icon: "neurology",
    totalQuestoes: 408,
    porcentagem: "8.04%",
    totalSubareas: 13,
    subareas: {
      "Demência e Doença de Alzheimer": 97,
      "Síndrome de Guillain-Barré e Neuropatias Periféricas": 47,
      "Cefaleias Primárias e Secundárias": 36,
      "Coma, Morte Cerebral e Doente Crítico Neurológico": 34,
      "AVC Isquémico e Hemorrágico": 30,
      "Miastenia Gravis e Doenças da Junção Neuromuscular": 28,
      "Tumores Cerebrais e RM do Sistema Nervoso Central": 27,
      "Parkinsonismo e Perturbações do Movimento": 21,
      "Radiculopatias, Doenças da Coluna Vertebral e Compressão Medular": 21,
      "Traumatismos Cranioencefálicos e Patologia Neurocirúrgica": 19,
      "Esclerose Múltipla (EM) e Doenças Desmielinizantes": 17,
      "Crises Epiléticas e Síndromes Epiléticos": 16,
      "Esclerose Lateral Amiotrófica (ELA) e Doenças do Neurónio Motor": 15
    }
  },
  {
    id: 6,
    nome: "Cardiologia, Cirurgia Vascular e Cardiovascular",
    icon: "cardiology",
    totalQuestoes: 405,
    porcentagem: "7.98%",
    totalSubareas: 11,
    subareas: {
      "Insuficiência Cardíaca e Choque Cardiogénico": 116,
      "Enfarte Agudo do Miocárdio e Síndromes Coronárias Agudas": 84,
      "Hipertensão Arterial Primária e Secundária": 64,
      "Disritmias Auriculares e Ventriculares": 42,
      "Aneurismas, Disseção da Aorta e Doença Arterial Periférica": 32,
      "Valvulopatias e Endocardite Infecciosa": 23,
      "Tromboembolismo Pulmonar e Doença Tromboembólica Venosa": 19,
      "Miocardiopatias e Doenças do Pericárdio": 17,
      "Síncope e Doenças das Veias e Linfáticos": 4,
      "Cardiopatias Congénitas no Adulto e Criança": 2,
      "Paragem Cardiorrespiratória e Reanimação (SBV e SAV)": 2
    }
  },
  {
    id: 7,
    nome: "Pneumologia e Cirurgia Torácica",
    icon: "pulmonology",
    totalQuestoes: 307,
    porcentagem: "6.05%",
    totalSubareas: 9,
    subareas: {
      "Fibrose Pulmonar Idiopática e Sarcoidose Pulmonar": 74,
      "Bronquiectasias, Infeções Respiratórias e Insuficiência Respiratória Aguda": 50,
      "Abordagem ao Derrame Pleural (Critérios de Light) e Pneumotórax": 41,
      "Diagnóstico, Classificação de Gravidade e Tratamento da Asma": 34,
      "Diagnóstico, Classificação GOLD e Manejo da DPOC": 33,
      "Cancro do Pulmão e Abordagem do Nódulo Pulmonar Solitário": 28,
      "Síndrome de Apneia Obstrutiva do Sono (SAOS) e Ventilação Não-Invasiva": 20,
      "Pneumonia Adquirida na Comunidade (PAC) e Estratificação de Risco": 16,
      "Diagnóstico, Tratamento e Prevenção da Tuberculose Pulmonar": 11
    }
  },
  {
    id: 8,
    nome: "Nefrologia",
    icon: "nephrology",
    totalQuestoes: 282,
    porcentagem: "5.56%",
    totalSubareas: 8,
    subareas: {
      "Doença Renal Crónica e Terapêutica Renal de Substituição": 92,
      "Injúria Renal Aguda: Diagnóstico, Estadiamento KDIGO e Tratamento": 51,
      "Síndromes Nefrítica, Nefrótica e Glomerulonefrites": 48,
      "Estenose de Artéria Renal e Hipertensão Renovascular": 38,
      "Acidose e Alcalose Metabólica e Respiratória": 20,
      "Alterações do Sódio, Potássio e Volume Extracelular": 12,
      "Nefrites Tubulointersticiais Agudas e Crónicas": 12,
      "Doença Renal Policística Autossómica Dominante (DRPAD) e Quistos Renais": 9
    }
  },
  {
    id: 9,
    nome: "Hematologia",
    icon: "bloodtype",
    totalQuestoes: 243,
    porcentagem: "4.79%",
    totalSubareas: 13,
    subareas: {
      "Diagnóstico e Terapêutica da Anemia por Carência de Ferro": 62,
      "Linfoma de Hodgkin e Linfomas Não-Hodgkin B e T": 41,
      "Anemia de Doença Crónica e da Doença Renal": 36,
      "Leucemia Mieloide e Linfoide Aguda": 22,
      "PTI, PTT, CIVD e Trombocitopenias": 18,
      "Défice de Vitamina B12 e Folato": 14,
      "Mieloma Múltiplo e Gamapatia Monoclonal de Significado Indeterminado (MGUS)": 14,
      "Hemoglobinopatias, Esferocitose e Hemólise Autoimune": 13,
      "Hemofilias, Doença de Von Willebrand e Anticoagulantes": 10,
      "LMC, LLC, Policitemia Vera e Trombocitemia Essencial": 7,
      "Medicina Transfusional e Reações Pós-Transfusionais": 4,
      "Linfomas, Mieloma Múltiplo e Gamapatias Monoclonais": 1,
      "Hemoglobinopatias: Drepanocitose e Talassemias": 1
    }
  },
  {
    id: 10,
    nome: "Endocrinologia",
    icon: "vital_signs",
    totalQuestoes: 234,
    porcentagem: "4.61%",
    totalSubareas: 10,
    subareas: {
      "Patologia da Tiroide: Nódulos, Hipotiroidismo e Hipertiroidismo": 89,
      "Diabetes Mellitus Tipo 2 e Antidiabéticos Não Insulínicos": 57,
      "Dislipidemias e Risco Cardiovascular Metabólico": 26,
      "Diabetes Mellitus Tipo 1 e Complicações Agudas / Insulina": 18,
      "Síndromes de Neoplasia Endócrina Múltipla (NEM)": 12,
      "Distúrbios do Cálcio e Paratiroide": 11,
      "Distúrbios das Glândulas Adrenais (Córtex e Medula)": 11,
      "Avaliação Nutricional, Obesidade e Distúrbios das Vitaminas": 4,
      "Patologia Hipofisária e Hipotalâmica": 4,
      "Doenças da Hipófise e Hipotálamo": 2
    }
  },
  {
    id: 11,
    nome: "Infecciologia e Microbiologia",
    icon: "coronavirus",
    totalQuestoes: 187,
    porcentagem: "3.69%",
    totalSubareas: 11,
    subareas: {
      "Antibioterapia para Infecções Respiratórias Agudas": 56,
      "Diagnóstico, TARV e Infeções Oportunistas no VIH/SIDA": 31,
      "Infeções Fúngicas Sistémicas e Infeções no Hospedeiro Imunodeprimido": 28,
      "Zoonoses, Doença de Lyme, Rickettsioses e Febre de Origem Indeterminada": 23,
      "Critérios Diagnósticos de Sepsis e Abordagem Inicial na Primeira Hora": 14,
      "Malária, Arboviroses e Parasitoses Tropicais": 12,
      "Meningites Bacterianas, Virais e Encefalites": 10,
      "Cistite Aguda, Pielonefrite e ITU Complicada": 6,
      "Sífilis, Uretrites e Úlceras Genitais": 4,
      "Infeções por Vírus Herpes, Citomegalovírus e Epstein-Barr (EBV)": 2,
      "Infeções do Trato Urinário (ITU) e Pielonefrite Aguda": 1
    }
  },
  {
    id: 12,
    nome: "Reumatologia",
    icon: "accessibility_new",
    totalQuestoes: 182,
    porcentagem: "3.59%",
    totalSubareas: 10,
    subareas: {
      "Gota Aguda, Hiperuricemia Crónica e Doença por Cristais de PFC": 49,
      "Critérios Diagnósticos, Manifestações Articulares/Extra-articulares e DMARDs": 34,
      "Esclerodermia, Síndrome de Sjögren e Dermatomiosite": 24,
      "Espondilite Anquilosante, Artrite Psoriática e Reativa": 19,
      "Osteoartrite / Artrose Periférica e Axial": 16,
      "Artrite Séptica e Infeções Articulares": 14,
      "Manifestações Clínicas, Autoanticorpos e Tratamento do LES": 12,
      "Vasculites de Grandes, Médios e Pequenos Vasos": 8,
      "Polimialgia Reumática e Arterite de Células Gigantes": 5,
      "Miopatias Inflamatórias, Esclerose Sistémica e Síndrome de Sjögren": 1
    }
  },
  {
    id: 13,
    nome: "Urologia",
    icon: "male",
    totalQuestoes: 163,
    porcentagem: "3.21%",
    totalSubareas: 5,
    subareas: {
      "Hiperplasia Benigna da Próstata e Cancro da Próstata": 60,
      "Incontinência Urinária, Disfunção Miccional e Estenose Uretral": 54,
      "Litíase Urinária e Cólica Nefrítica": 24,
      "Neoplasias do Rim, Bexiga e Testículo": 18,
      "Escroto Agudo (Torção Testicular, Epididimite)": 7
    }
  },
  {
    id: 14,
    nome: "Otorrinolaringologia",
    icon: "hearing",
    totalQuestoes: 131,
    porcentagem: "2.58%",
    totalSubareas: 3,
    subareas: {
      "Otites, Hipoacusias e Síndromes Vertiginosas (VPPB, Menière)": 61,
      "Rinite, Rinossinusite Aguda/Crónica e Epistaxis": 36,
      "Faringoamigdalites, Complicações Supurativas, Laringologia e Massas Cervicais": 34
    }
  },
  {
    id: 15,
    nome: "Dermatologia",
    icon: "dermatology",
    totalQuestoes: 94,
    porcentagem: "1.85%",
    totalSubareas: 5,
    subareas: {
      "Cancro Cutâneo Não-Melanoma e Melanoma Maligno": 33,
      "Dermatoses Infecciosas (Bacterianas, Víricas, Micoses Cutâneas)": 26,
      "Dermatite Atópica, de Contacto e Seborreica": 22,
      "Urticária, Angioedema e Reações Graves a Fármacos (SSJ/NET)": 10,
      "Psoríase, Líquen Plano e Pitiríase Rósea de Gibert": 3
    }
  },
  {
    id: 16,
    nome: "Ortopedia",
    icon: "bone",
    totalQuestoes: 92,
    porcentagem: "1.81%",
    totalSubareas: 6,
    subareas: {
      "Fraturas e Luxações dos Membros Superiores e Inferiores": 40,
      "Abordagem ao Politraumatizado e Síndrome Compartimental": 17,
      "Escala de Glasgow e Triagem no Trauma": 16,
      "Lesões Ligamentares, Meniscais e Tendinopatias": 11,
      "Fraturas Vertebrais, Hérnia Discal e Compressão Radicular": 6,
      "Deformidades Vertebrais da Criança e Adolescente (Escoliose)": 2
    }
  },
  {
    id: 17,
    nome: "Oftalmologia",
    icon: "visibility",
    totalQuestoes: 86,
    porcentagem: "1.70%",
    totalSubareas: 2,
    subareas: {
      "Diagnóstico Diferencial do Olho Vermelho (Conjuntivites, Uveítes, Glaucoma Agudo)": 69,
      "Perda Súbita e Gradual da Visão (Retinopatias, Oclusões Vasculares, DMRI)": 17
    }
  }
];

export const PNA_METRICS = {
  totalQuestoes: 5073,
  totalAreas: 17,
  totalSubareas: 157,
  modeloExplicacao: "5 Secções Clínicas Padronizadas + Tabela Diagnóstica Comparativa",
  edicao: "4ª Edição Oficial — Manuais APNA",
  alinhamento: "Prova Nacional de Acesso (ACSS / Ordem dos Médicos)"
};
