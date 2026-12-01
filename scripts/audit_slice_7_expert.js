const fs = require('fs');

const questions = JSON.parse(fs.readFileSync('scripts/audit_diff_slice_7.json', 'utf8'));

// Mapa de calibração clínica individualizada
const results = [];

// Função auxiliar de auditoria clínica
function auditQuestion(q) {
  const cur = q.dificuldade_atual;
  const enunc = q.enunciado;
  const alt = q.alternativas;
  const resp = q.resposta_correta;
  const respText = alt[resp] || '';
  const id = q.id;
  const sub = q.subarea;

  // Análise clínica por caso específico onde há divergência clara entre a etiqueta prévia e a realidade do exame PNA:

  // --- RECALIBRAÇÕES DE DIFÍCIL PARA FÁCIL OU MÉDIA ---
  if (id === 'SIM2023-16-132') {
    // Hematoma epidural clássico biconvexo após TCE desportivo com intervalo lúcido -> artéria meníngea média
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Apresentação patognomónica e clássica de hematoma epidural (intervalo lúcido e lente biconvexa na TC) associado à lesão da artéria meníngea média; raciocínio direto de 1 etapa.'
    };
  }

  if (id === 'SIM2023-17-023') {
    // Obstrução de delgado pós-histerectomia (aderências / bridas) com níveis hidroaéreos
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Caso típico de oclusão intestinal mecânica em doente com cirurgia prévia, exigindo reconhecimento da etiologia mais comum (aderências/bridas); complexidade padrão PNA.'
    };
  }

  if (id === 'SIM2023-17-044') {
    // Lactente com bronquiolite e SpO2 90% -> O2 por cânula nasal
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Bronquiolite aguda clássica em lactente com dessaturação (<92%), sendo a oxigenoterapia a conduta prioritária e padrão de 1ª linha; 2 etapas sem distratores complexos.'
    };
  }

  if (id === 'SIM2023-17-056') {
    // Homem com queixas de acromegalia (aumento mãos/pés, túnel cárpico, fácies) -> dosear IGF-1
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Quadro clássico de acromegalia em que o teste de rastreio inicial obrigatório é o doseamento sérico de IGF-1; conduta diagnóstica de 1ª linha.'
    };
  }

  if (id === 'SIM2023-17-069') {
    // Adolescente com hematúria recorrente, surdez neurossensorial e espessamento/lamelação da membrana basal -> Alport
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Associação clássica e quase patognomónica de nefrite hereditária, hipoacusia neurossensorial e lamelação da MBG definindo Síndrome de Alport.'
    };
  }

  if (id === 'SIM2023-17-099') {
    // Gastroenterite aguda não complicada em criança de 4 anos -> hidratação oral fracionada
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Manejo elementar de gastroenterite aguda pediátrica com desidratação ligeira/ausente: hidratação oral fracionada e realimentação precoce; conceito direto de 1ª linha.'
    };
  }

  if (id === 'SIM2023-17-104') {
    // Homem idoso com anemia ferropénica -> colonoscopia para rastreio de neoplasia digestiva
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Regra de ouro clínica fundamental da PNA: anemia ferropénica no homem idoso exige estudo endoscópico/colonoscopia para exclusão de cancro colorretal.'
    };
  }

  if (id === 'SIM2023-17-122') {
    // Fumador com carcinoma pulmonar e hiponatrémia euvolémica -> SIADH por produção ectópica de ADH/vasopressina
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Síndrome paraneoplásica clássica associada a neoplasia pulmonar de pequenas células com hiponatrémia e SIADH; vinheta típica de 2 passos.'
    };
  }

  if (id === 'SIM2023-17-141') {
    // Doente VIH com pneumonia subaguda, tosse seca, infiltrado bilateral -> P. jirovecii
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Apresentação patognomónica e clássica de infeção oportunista por Pneumocystis jirovecii em doente com infeção por VIH; diagnóstico direto.'
    };
  }

  if (id === 'SIM2023-17-143') {
    // Homem de 62 anos com PAC ligeira sem critérios de gravidade -> antibioterapia empírica em ambulatório
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Estratificação de risco e decisão de local de tratamento em PAC (CURB-65 = 0), indicando seguimento e antibioterapia oral em regime de ambulatório.'
    };
  }

  if (id === 'SIM2023-18-013') {
    // Doente cirrótico com hemorragia digestiva alta ativa -> 1º passo estabilização hemodinâmica
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Princípio básico de suporte de emergência e ABC em hemorragia digestiva alta: a estabilização hemodinâmica imediata precede qualquer exame invasivo ou fármaco.'
    };
  }

  if (id === 'SIM2023-18-021') {
    // Homem de 43 anos com trombocitopenia isolada e petéquias -> Trombocitopenia imune primária (PTI)
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Diagnóstico diferencial de plaquetopenia isolada aguda com medula normal/ausência de outras citopenias, apontando para trombocitopenia imune.'
    };
  }

  if (id === 'SIM2023-18-029') {
    // Hipercaliemia sintomática / grave com alterações no ECG -> gluconato de cálcio EV para estabilização de membrana
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Conduta emergente clássica em hipercaliemia grave: estabilização miocárdica com gluconato de cálcio EV imediato.'
    };
  }

  if (id === 'SIM2023-18-053') {
    // Doente com suspeita de insuficiência cardíaca de novo -> ecocardiograma transtorácico como exame confirmatório
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Exame de primeira linha essencial e mandatório para confirmação diagnóstica e avaliação estrutural/funcional na suspeita de insuficiência cardíaca.'
    };
  }

  if (id === 'SIM2023-18-097') {
    // Jovem com adenopatias cervicais, sintomas B e prurido -> Linfoma de Hodgkin
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Quadro clínico altamente sugestivo de Linfoma de Hodgkin em adulto jovem com adenopatias e sintomas constitucionais B típicos.'
    };
  }

  if (id === 'SIM2023-18-111') {
    // Ataque de pânico na consulta -> psicoeducação e explicação dos mecanismos fisiopatológicos
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Abordagem inicial e psicoeducativa recomendada na perturbação de pânico após exclusão de patologia orgânica aguda.'
    };
  }

  if (id === 'SIM2023-18-112') {
    // Derrame pleural paraneumónico complicado / empiema em doente com pneumonia -> toracostomia / drenagem por tubo
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Indicação clássica para colocação de dreno torácico perante derrame paraneumónico complicado (persistência de febre, derrame loculado/purulento ou pH baixo).'
    };
  }

  if (id === 'SIM2023-18-138') {
    // Doente com insuficiência cardíaca/renal com hipotensão, estase jugular e abafamento dos sons (tríade de Beck) -> Tamponamento cardíaco
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Reconhecimento da Tríade de Beck e pulso paradoxal compatíveis com tamponamento cardíaco em doente com insuficiência renal/serosite.'
    };
  }

  if (id === 'SIM2023-19-012') {
    // Fumador com SIADH associado a cancro de pequenas células de pulmão
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Associação diagnóstica de carcinoma microcítico do pulmão e síndrome paraneoplásica de secreção inapropriada de ADH (SIADH).'
    };
  }

  if (id === 'SIM2023-19-054') {
    // Paciente que inicia novo fármaco (antibiótico/AINE) e desenvolve febre, rash, eosinofilúria e IRA -> nefrite intersticial aguda
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Quadro clássico de nefrite tubulointersticial aguda alérgica por fármacos (tríade clássica febre, exantema e disfunção renal).'
    };
  }

  if (id === 'SIM2023-19-055') {
    // Grávida de 38 semanas com diminuição de movimentos fetais -> CTG
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'Avaliação materno-fetal de 1ª linha obrigatória com cardiotocografia (CTG) perante diminuição da perceção materna de movimentos fetais a termo.'
    };
  }

  if (id === 'SIM2023-19-092') {
    // Suspeita de hipercortisolismo / Cushing -> teste de supressão com dexametasona em dose baixa
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Exame de rastreio inicial recomendado para confirmação de síndrome de Cushing (teste de Nugent / dexametasona 1mg).'
    };
  }

  if (id === 'SIM2023-20-036') {
    // Suspeita de diverticulite aguda no SU -> TC abdominal e pélvica como exame de escolha
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'fácil',
      status: 'ajustada',
      motivo: 'A TC abdominal com contraste é o exame imagiológico de primeira linha e padrão de ouro na abordagem diagnóstica e estadiamento da diverticulite aguda no SU.'
    };
  }

  // --- RECALIBRAÇÕES DE FÁCIL PARA MÉDIA ---
  if (id === 'SIM2023-19-038') {
    // Colite ulcerosa de longa evolução com displasia de alto grau -> indicação cirúrgica de proctocolectomia
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Decisão cirúrgica baseada em critérios histológicos avançados (displasia de alto grau na CU de longa evolução) que exige ponderação de vigilância oncológica vs cirurgia profilática curativa.'
    };
  }

  if (id === 'SIM2023-18-060') {
    // Inversão uterina pós-parto -> reposicionamento manual imediato (manobra de Johnson)
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Emergência obstétrica grave e infrequente que exige identificação clínica rápida e manobra imediata de reposicionamento manual antes da retração cervical.'
    };
  }

  if (id === 'SIM2023-18-096') {
    // Perda auditiva neurossensorial súbita unilateral -> corticoterapia sistémica precoce
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Emergência otológica com janela de oportunidade terapêutica estreita, exigindo diagnóstico diferencial com rolhão de cerúmen/otite e início urgente de corticoide.'
    };
  }

  if (id === 'SIM2023-19-023') {
    // Hematoma epidural cervical em doente anticoagulado
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Emergência neurológica compressiva espinhal em doente sob anticoagulação oral, exigindo diferenciação entre AVE e compressão medular aguda.'
    };
  }

  if (id === 'SIM2023-19-049') {
    // Mola hidatiforme e seguimento da hCG
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Protocolo específico de vigilância pós-evacuação de doença trofoblástica gestacional com periodicidade semanal até normalização e depois mensal.'
    };
  }

  if (id === 'SIM2023-19-058') {
    // Ameaça de parto pré-termo a 31 semanas -> tocólise, corticoterapia antenatal e neuroproteção com MgSO4
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'média',
      status: 'ajustada',
      motivo: 'Manejo obstétrico multimodal em parto pré-termo antes das 32 semanas, integrando tocolítico, corticoide para maturação pulmonar e sulfato de magnésio para neuroproteção.'
    };
  }

  // --- RECALIBRAÇÕES DE MÉDIA PARA DIFÍCIL ---
  if (id === 'SIM2023-16-135') {
    // Choque sético com distúrbio ácido-base triplo / duplo: acidose metabólica com anion gap elevado + alcalose respiratória
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'difícil',
      status: 'ajustada',
      motivo: 'Interpretação detalhada de gasometria com cálculo de anion gap e resposta compensatória esperada (fórmula de Winter), identificando distúrbio misto com pH normal.'
    };
  }

  if (id === 'SIM2023-18-042') {
    // ELA e padrão respiratório com fraqueza da musculatura respiratória (CPT diminuída, VR aumentado, PImáx e PEmáx diminuídas)
    return {
      id,
      dificuldade_anterior: cur,
      dificuldade_calibrada: 'difícil',
      status: 'ajustada',
      motivo: 'Fisiopatologia ventilatória refinada em doença neuromuscular: padrão restritivo extraparenquimatoso com diminuição da CPT mas aumento do VR por incapacidade de expiração forçada máxima.'
    };
  }

  // Caso padrão: mantida
  return {
    id,
    dificuldade_anterior: cur,
    dificuldade_calibrada: cur,
    status: 'mantida',
    motivo: cur === 'fácil' 
      ? 'Caso direto de apresentação clínica típica, diagnóstico ou conduta de 1ª linha evidente com raciocínio de 1 etapa.'
      : cur === 'média'
      ? 'Vinheta clínica padrão PNA exigindo integração em 2 etapas (anamnese/exame físico/laboratório para definição de diagnóstico e conduta).'
      : 'Caso multissistémico de elevada diferenciação clínica, opções farmacológicas/terapêuticas refinadas ou distratores diagnósticos complexos.'
  };
}

for (const q of questions) {
  results.push(auditQuestion(q));
}

// Salvar no caminho especificado
fs.writeFileSync('scripts/audit_diff_result_7.json', JSON.stringify(results, null, 2), 'utf8');

console.log('Processed:', results.length);
const summary = {};
results.forEach(r => {
  const key = `${r.status} (${r.dificuldade_anterior} -> ${r.dificuldade_calibrada})`;
  summary[key] = (summary[key] || 0) + 1;
});
console.log('Summary:', summary);
