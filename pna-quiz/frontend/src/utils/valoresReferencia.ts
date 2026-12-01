export interface RefValue {
  parametro: string;
  intervalo: string;
  unidade: string;
  comentario?: string;
}

export interface RefCategory {
  categoria: string;
  itens: RefValue[];
}

export const VALORES_REFERENCIA_PNA: RefCategory[] = [
  {
    categoria: "Hemograma e Coagulação",
    itens: [
      { parametro: "Hemoglobina (Homem)", intervalo: "13,5 – 17,5", unidade: "g/dL" },
      { parametro: "Hemoglobina (Mulher)", intervalo: "12,0 – 15,5", unidade: "g/dL" },
      { parametro: "Hematócrito (Homem)", intervalo: "41 – 53", unidade: "%" },
      { parametro: "Hematócrito (Mulher)", intervalo: "36 – 46", unidade: "%" },
      { parametro: "Volume Corpuscular Médio (VCM)", intervalo: "80 – 100", unidade: "fL" },
      { parametro: "Leucócitos Totais", intervalo: "4.000 – 11.000", unidade: "/µL" },
      { parametro: "Neutrófilos", intervalo: "40 – 75", unidade: "% (1.800 – 7.500/µL)" },
      { parametro: "Linfócitos", intervalo: "20 – 45", unidade: "% (1.000 – 4.000/µL)" },
      { parametro: "Plaquetas", intervalo: "150.000 – 400.000", unidade: "/µL" },
      { parametro: "INR", intervalo: "0,8 – 1,2", unidade: "adimensional" },
      { parametro: "aPTT", intervalo: "25 – 35", unidade: "segundos" },
      { parametro: "Fibrinogénio", intervalo: "200 – 400", unidade: "mg/dL" },
      { parametro: "D-Dímeros", intervalo: "< 500", unidade: "ng/mL (ou FEU)" }
    ]
  },
  {
    categoria: "Bioquímica Sérica e Eletrólitos",
    itens: [
      { parametro: "Sódio (Na⁺)", intervalo: "135 – 145", unidade: "mmol/L" },
      { parametro: "Potássio (K⁺)", intervalo: "3,5 – 5,0", unidade: "mmol/L" },
      { parametro: "Cloreto (Cl⁻)", intervalo: "96 – 106", unidade: "mmol/L" },
      { parametro: "Bicarbonato (HCO₃⁻)", intervalo: "22 – 28", unidade: "mmol/L" },
      { parametro: "Ureia", intervalo: "15 – 45", unidade: "mg/dL" },
      { parametro: "Creatinina Sérica (Homem)", intervalo: "0,7 – 1,3", unidade: "mg/dL" },
      { parametro: "Creatinina Sérica (Mulher)", intervalo: "0,6 – 1,1", unidade: "mg/dL" },
      { parametro: "Glicemia em Jejum", intervalo: "70 – 99", unidade: "mg/dL" },
      { parametro: "Hemoglobina Glicada (HbA1c)", intervalo: "< 5,7", unidade: "% (< 39 mmol/mol)" },
      { parametro: "Cálcio Total", intervalo: "8,5 – 10,5", unidade: "mg/dL" },
      { parametro: "Cálcio Iónico", intervalo: "1,15 – 1,33", unidade: "mmol/L" },
      { parametro: "Fósforo Inorgânico", intervalo: "2,5 – 4,5", unidade: "mg/dL" },
      { parametro: "Magnésio", intervalo: "1,7 – 2,4", unidade: "mg/dL (0,7 – 1,0 mmol/L)" },
      { parametro: "Ácido Úrico", intervalo: "3,0 – 7,0", unidade: "mg/dL" },
      { parametro: "Proteína C Reativa (PCR)", intervalo: "< 5", unidade: "mg/L (< 0,5 mg/dL)" },
      { parametro: "Velocidade de Sedimentação (VS)", intervalo: "< 20", unidade: "mm/1ª hora" }
    ]
  },
  {
    categoria: "Função Hepática e Pancreática",
    itens: [
      { parametro: "AST / TGO", intervalo: "< 35", unidade: "U/L" },
      { parametro: "ALT / TGP", intervalo: "< 35", unidade: "U/L" },
      { parametro: "Fosfatase Alcalina (FA)", intervalo: "30 – 120", unidade: "U/L" },
      { parametro: "Gama-GT (GGT)", intervalo: "< 50", unidade: "U/L" },
      { parametro: "Bilirrubina Total", intervalo: "0,3 – 1,2", unidade: "mg/dL" },
      { parametro: "Bilirrubina Direta (Conjugada)", intervalo: "< 0,3", unidade: "mg/dL" },
      { parametro: "Albumina Sérica", intervalo: "3,5 – 5,0", unidade: "g/dL" },
      { parametro: "Amilase Sérica", intervalo: "30 – 110", unidade: "U/L" },
      { parametro: "Lipase Sérica", intervalo: "< 60", unidade: "U/L" }
    ]
  },
  {
    categoria: "Gasometria Arterial (Ar Ambiente)",
    itens: [
      { parametro: "pH Arterial", intervalo: "7,35 – 7,45", unidade: "" },
      { parametro: "PaO₂", intervalo: "80 – 100", unidade: "mmHg" },
      { parametro: "PaCO₂", intervalo: "35 – 45", unidade: "mmHg" },
      { parametro: "Bicarbonato Real (HCO₃⁻)", intervalo: "22 – 26", unidade: "mmol/L" },
      { parametro: "Excesso de Bases (BE)", intervalo: "-2 a +2", unidade: "mmol/L" },
      { parametro: "Lactato Arterial", intervalo: "< 2,0", unidade: "mmol/L" },
      { parametro: "Hiato Aniónico (Anion Gap)", intervalo: "8 – 12", unidade: "mEq/L (Na - [Cl + HCO₃])" }
    ]
  },
  {
    categoria: "Urina e Função Renal",
    itens: [
      { parametro: "Densidade Urinária", intervalo: "1.005 – 1.030", unidade: "" },
      { parametro: "pH Urinário", intervalo: "4,5 – 8,0", unidade: "" },
      { parametro: "Proteinúria de 24 horas", intervalo: "< 150", unidade: "mg/24h" },
      { parametro: "Albuminúria (A/C)", intervalo: "< 30", unidade: "mg/g creatinina" },
      { parametro: "Leucócitos no Sedimento", intervalo: "< 5", unidade: "por campo de grande ampliação" },
      { parametro: "Eritrócitos no Sedimento", intervalo: "< 3", unidade: "por campo de grande ampliação" }
    ]
  }
];
