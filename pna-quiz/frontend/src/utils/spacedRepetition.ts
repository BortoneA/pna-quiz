export type MasteryLevel =
  | 'nao_vista'
  | 'fragil'
  | 'aprendendo'
  | 'consolidada'
  | 'dominada';

export interface SpacedHistoryEntry {
  date: string;
  grade: number; // 0-5
  selectedOption: string;
  correctOption: string;
  tempoSeg?: number;
}

export interface SpacedItem {
  questaoId: string;
  area?: string;
  subarea?: string;
  dificuldade?: string;
  repetition: number;     // repetições consecutivas corretas
  intervalDays: number;   // intervalo atual em dias
  efactor: number;        // fator de facilidade (1.3 - 3.0)
  nextReviewDate: string; // ISO date string
  lastReviewedDate?: string;
  lapses?: number;        // número de erros após algum acerto
  masteryScore?: number;  // 0-100 persistido
  history: SpacedHistoryEntry[];
}

export interface QuestionMastery {
  questaoId: string;
  score: number;          // 0-100
  level: MasteryLevel;
  label: string;
  retention: number;      // 0-100 (curva de esquecimento)
  isDue: boolean;
  consecutiveCorrect: number;
  lapses: number;
  totalAttempts: number;
  avgTimeSec: number | null;
  recoveredFromError: boolean;
  intervalDays: number;
  nextReviewDate: string | null;
}

export interface MasterySummary {
  totalRastreadas: number;
  totalRespostas: number;
  totalAcertos: number;
  dominadas: number;
  consolidadas: number;
  aprendendo: number;
  frageis: number;
  vencidas: number;
  errosSuperados: number;
  revisoesEspacadas: number;
  retencaoMedia: number;
  dominioMedio: number;
  streakAtual: number;
  streakMaximo: number;
  porArea: Record<string, number>;
}

export interface ErrorLogItem {
  questaoId: string;
  questaoNumero?: number;
  area: string;
  subarea: string;
  dificuldade: string;
  motivoErro: 'conceito' | 'interpretacao' | 'atencao' | 'tempo' | 'chute';
  anotacaoPessoal?: string;
  pontoChave?: string;
  dataErro: string;
}

const SR_STORAGE_KEY = 'pna_spaced_repetition_items';
const ERROR_LOG_KEY = 'pna_error_log_items';
const REVISION_TOPICS_KEY = 'pna_revision_topics';

export interface RevisionTopicItem {
  id: string;
  area: string;
  subarea: string;
  questaoId: string;
  estudado: boolean;
  criadoEm: string;
  estudadoEm?: string | null;
}

export function loadRevisionTopics(): RevisionTopicItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REVISION_TOPICS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRevisionTopics(items: RevisionTopicItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REVISION_TOPICS_KEY, JSON.stringify(items));
    scheduleCloudProgressSync();
  } catch (e) {
    console.error('Falha ao salvar caderno de revisão', e);
  }
}

export function addRevisionTopic(area: string, subarea: string, questaoId: string): RevisionTopicItem[] {
  const cleanArea = (area || 'Clínica Geral').trim();
  const cleanSubarea = (subarea || 'Tema Geral').trim();
  const id = `${cleanArea}::${cleanSubarea}`;
  const list = loadRevisionTopics();
  const existing = list.find((t) => t.id === id);
  const nowIso = new Date().toISOString();

  let updated: RevisionTopicItem[];
  if (existing) {
    updated = [
      { ...existing, questaoId, estudado: false, estudadoEm: null, criadoEm: nowIso },
      ...list.filter((t) => t.id !== id),
    ];
  } else {
    updated = [
      { id, area: cleanArea, subarea: cleanSubarea, questaoId, estudado: false, criadoEm: nowIso, estudadoEm: null },
      ...list,
    ];
  }
  saveRevisionTopics(updated);
  return updated;
}

export function toggleRevisionTopicStudied(id: string): RevisionTopicItem[] {
  const nowIso = new Date().toISOString();
  const updated = loadRevisionTopics().map((t) =>
    t.id === id ? { ...t, estudado: !t.estudado, estudadoEm: !t.estudado ? nowIso : null } : t
  );
  saveRevisionTopics(updated);
  return updated;
}

export function removeRevisionTopic(id: string): RevisionTopicItem[] {
  const updated = loadRevisionTopics().filter((t) => t.id !== id);
  saveRevisionTopics(updated);
  return updated;
}

let cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;

/** Agenda envio automático (debounced) do progresso e domínio para o Firebase Firestore */
export function scheduleCloudProgressSync() {
  if (typeof window === 'undefined') return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    pushProgressToCloud().catch(() => null);
  }, 1500);
}

/** Envia o estado atual de domínio e caderno de erros para o Firebase Firestore */
export async function pushProgressToCloud(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/progresso/cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spacedItems: loadSpacedItems(),
        errorLog: loadErrorLog(),
        revisionTopics: loadRevisionTopics(),
      }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data?.spacedItems) {
      localStorage.setItem(SR_STORAGE_KEY, JSON.stringify(data.spacedItems));
    }
    if (Array.isArray(data?.revisionTopics) && data.revisionTopics.length > 0 && loadRevisionTopics().length === 0) {
      localStorage.setItem(REVISION_TOPICS_KEY, JSON.stringify(data.revisionTopics));
    }
    return true;
  } catch {
    return false;
  }
}

/** Sincroniza (pull + merge) o progresso local com o Firebase Firestore */
export async function syncProgressWithCloud(): Promise<{ ok: boolean; totalRespostas?: number }> {
  if (typeof window === 'undefined') return { ok: false };
  try {
    const res = await fetch('/api/progresso/cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spacedItems: loadSpacedItems(),
        errorLog: loadErrorLog(),
      }),
    });
    if (!res.ok) return { ok: false };
    const data = await res.json();
    if (data?.spacedItems) {
      localStorage.setItem(SR_STORAGE_KEY, JSON.stringify(data.spacedItems));
    }
    if (Array.isArray(data?.errorLog) && data.errorLog.length > 0 && loadErrorLog().length === 0) {
      localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(data.errorLog));
    }
    return { ok: true, totalRespostas: data?.totalRespostas };
  } catch {
    return { ok: false };
  }
}

/** Carrega todos os itens de repetição espaçada salvos localmente */
export function loadSpacedItems(): Record<string, SpacedItem> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(SR_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Salva itens de repetição espaçada */
export function saveSpacedItems(items: Record<string, SpacedItem>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SR_STORAGE_KEY, JSON.stringify(items));
    scheduleCloudProgressSync();
  } catch (e) {
    console.error('Falha ao salvar repetição espaçada no localStorage', e);
  }
}

/** Calcula retenção estimada (0-100) pela curva exponencial de Ebbinghaus: R(t) = e^(-t / S) */
export function computeRetentionPercent(item: SpacedItem, now = new Date()): number {
  if (!item.lastReviewedDate) return 100;
  const last = new Date(item.lastReviewedDate).getTime();
  const elapsedDays = Math.max(0, (now.getTime() - last) / (1000 * 60 * 60 * 24));
  // Estabilidade S cresce com o intervalo e com o fator de facilidade
  const stability = Math.max(0.8, (item.intervalDays || 1) * ((item.efactor || 2.5) / 2.2));
  const retention = Math.exp(-elapsedDays / (stability * 1.45)) * 100;
  return Math.max(5, Math.min(100, Math.round(retention)));
}

/** Calcula o domínio inteligente completo (0-100) de uma questão */
export function evaluateQuestionMastery(
  questaoId: string,
  item?: SpacedItem,
  now = new Date()
): QuestionMastery {
  if (!item || !item.history || item.history.length === 0) {
    return {
      questaoId,
      score: 0,
      level: 'nao_vista',
      label: 'Nova',
      retention: 0,
      isDue: false,
      consecutiveCorrect: 0,
      lapses: 0,
      totalAttempts: 0,
      avgTimeSec: null,
      recoveredFromError: false,
      intervalDays: 0,
      nextReviewDate: null,
    };
  }

  const history = item.history;
  const totalAttempts = history.length;

  // 1. Acurácia Ponderada Exponencialmente (tentativas recentes pesam mais)
  let weightedSum = 0;
  let weightTotal = 0;
  let consecutiveCorrect = 0;
  let hadErrorBefore = false;
  let timeSum = 0;
  let timeCount = 0;

  history.forEach((h, idx) => {
    const isCorrect = h.grade >= 3;
    const weight = Math.pow(1.45, idx); // peso crescente para tentativas mais recentes
    const quality = isCorrect ? Math.min(1, 0.7 + (h.grade - 3) * 0.15) : 0;
    weightedSum += quality * weight;
    weightTotal += weight;

    if (isCorrect) {
      consecutiveCorrect += 1;
    } else {
      consecutiveCorrect = 0;
      hadErrorBefore = true;
    }

    if (typeof h.tempoSeg === 'number' && h.tempoSeg > 0) {
      timeSum += h.tempoSeg;
      timeCount += 1;
    }
  });

  const weightedAccuracy = weightTotal > 0 ? (weightedSum / weightTotal) * 100 : 0;
  const retention = computeRetentionPercent(item, now);
  const lapses = item.lapses ?? history.filter((h) => h.grade < 3).length;

  // 2. Bônus de estabilidade espaçada (intervalo & repetições consecutivas)
  const stabilityBonus = Math.min(25, consecutiveCorrect * 7 + Math.log2(Math.max(1, item.intervalDays)) * 3.5);

  // 3. Penalidade por lapsos recentes não superados
  const lapsePenalty = consecutiveCorrect === 0 ? Math.min(35, lapses * 12) : Math.max(0, lapses * 4 - consecutiveCorrect * 3);

  // 4. Score composto (0-100)
  const rawScore = weightedAccuracy * 0.58 + retention * 0.25 + stabilityBonus - lapsePenalty;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  // 5. Classificação em 4 níveis ativos
  let level: MasteryLevel = 'aprendendo';
  let label = 'Aprendendo';

  if (consecutiveCorrect === 0 || score < 35) {
    level = 'fragil';
    label = 'Frágil';
  } else if (score >= 85 && consecutiveCorrect >= 2 && item.intervalDays >= 3) {
    level = 'dominada';
    label = 'Dominada';
  } else if (score >= 65 && consecutiveCorrect >= 2) {
    level = 'consolidada';
    label = 'Consolidada';
  } else {
    level = 'aprendendo';
    label = 'Aprendendo';
  }

  const nextTime = item.nextReviewDate ? new Date(item.nextReviewDate).getTime() : 0;
  const isDue = nextTime > 0 && (nextTime <= now.getTime() || retention < 75);

  return {
    questaoId,
    score,
    level,
    label,
    retention,
    isDue,
    consecutiveCorrect,
    lapses,
    totalAttempts,
    avgTimeSec: timeCount > 0 ? Math.round(timeSum / timeCount) : null,
    recoveredFromError: hadErrorBefore && consecutiveCorrect >= 2,
    intervalDays: item.intervalDays || 1,
    nextReviewDate: item.nextReviewDate || null,
  };
}

/** Algoritmo SM-2 Adaptativo com decaimento suave em lapsos e ajuste por fluência/dificuldade */
export function calculateSM2(
  item: SpacedItem | undefined,
  grade: number,
  dificuldade?: string
): SpacedItem {
  // grade: 0 a 5 (0-2: erro; 3: acerto com hesitação; 4: bom; 5: rápido e seguro)
  let repetition = item ? item.repetition : 0;
  let intervalDays = item ? item.intervalDays : 1;
  let efactor = item ? item.efactor : 2.5;
  let lapses = item?.lapses ?? 0;

  // Fator de ajuste para questões difíceis (consolida com intervalo ligeiramente mais seguro)
  const diffFactor = dificuldade === 'difícil' ? 0.88 : dificuldade === 'fácil' ? 1.12 : 1.0;

  if (grade >= 3) {
    if (repetition === 0) {
      intervalDays = grade === 5 ? 2 : 1;
    } else if (repetition === 1) {
      intervalDays = grade === 5 ? 4 : 3;
    } else if (repetition === 2) {
      intervalDays = Math.round(7 * diffFactor);
    } else {
      const gradeBoost = grade === 5 ? 1.15 : grade === 3 ? 0.8 : 1.0;
      intervalDays = Math.max(1, Math.round(intervalDays * efactor * gradeBoost * diffFactor));
    }
    repetition += 1;
  } else {
    // Lapso inteligente: reduz repetição proporcionalmente sem apagar todo o histórico se já era consolidada
    if (repetition > 0) lapses += 1;
    repetition = repetition >= 4 ? 1 : 0;
    intervalDays = 1;
  }

  efactor = efactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
  if (efactor < 1.3) efactor = 1.3;
  if (efactor > 3.0) efactor = 3.0;

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);

  return {
    questaoId: item ? item.questaoId : '',
    area: item?.area,
    subarea: item?.subarea,
    dificuldade: dificuldade || item?.dificuldade,
    repetition,
    intervalDays,
    efactor,
    lapses,
    nextReviewDate: nextDate.toISOString(),
    lastReviewedDate: new Date().toISOString(),
    history: item ? item.history : [],
  };
}

/** Registra ou atualiza o desempenho de uma questão no Motor Inteligente de Domínio */
export function recordQuestionPerformance(
  questaoId: string,
  correta: boolean,
  selectedOption: string,
  correctOption: string,
  tempoRespostaSegundos?: number,
  meta?: { area?: string; subarea?: string; dificuldade?: string }
): SpacedItem & { mastery: QuestionMastery } {
  const all = loadSpacedItems();
  const current: SpacedItem = all[questaoId] || {
    questaoId,
    area: meta?.area,
    subarea: meta?.subarea,
    dificuldade: meta?.dificuldade,
    repetition: 0,
    intervalDays: 1,
    efactor: 2.5,
    lapses: 0,
    nextReviewDate: new Date().toISOString(),
    history: [],
  };

  // Grade adaptativo por fluência e precisão
  let grade = correta ? 4 : 1;
  if (correta && typeof tempoRespostaSegundos === 'number') {
    if (tempoRespostaSegundos <= 35) grade = 5;
    else if (tempoRespostaSegundos > 110) grade = 3;
  } else if (!correta && selectedOption === '') {
    grade = 0;
  }

  const updated = calculateSM2(current, grade, meta?.dificuldade || current.dificuldade);
  updated.questaoId = questaoId;
  updated.area = meta?.area || current.area;
  updated.subarea = meta?.subarea || current.subarea;
  updated.dificuldade = meta?.dificuldade || current.dificuldade;
  updated.history = [
    ...(current.history || []),
    {
      date: new Date().toISOString(),
      grade,
      selectedOption,
      correctOption,
      tempoSeg: tempoRespostaSegundos,
    },
  ];

  const mastery = evaluateQuestionMastery(questaoId, updated);
  updated.masteryScore = mastery.score;

  all[questaoId] = updated;
  saveSpacedItems(all);

  // Se a questão estava no Caderno de Erros e foi superada (2+ acertos seguidos), remove automaticamente
  if (mastery.recoveredFromError) {
    removeErrorLog(questaoId);
  }

  return { ...updated, mastery };
}

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Priorização inteligente sem repetição:
 * 1. Caderno de Erros / Frágeis (embaralhadas)
 * 2. Questões inéditas nunca respondidas (100% aleatórias via Fisher-Yates, sem repetir)
 * 3. Já respondidas fora do Caderno de Erros (apenas quando esgotarem as inéditas, das mais antigas para as mais recentes)
 */
export function sortQuestionsBySmartPriority<T extends { id: string }>(questions: T[]): T[] {
  const all = loadSpacedItems();
  const errorIds = new Set(loadErrorLog().map((e) => e.questaoId));
  const now = new Date();

  const cadernoErros: T[] = [];
  const ineditas: T[] = [];
  const jaRespondidas: Array<{ q: T; lastTime: number; retention: number }> = [];

  for (const q of questions) {
    const item = all[q.id];

    if (!item || !item.history || item.history.length === 0) {
      if (errorIds.has(q.id)) {
        cadernoErros.push(q);
      } else {
        ineditas.push(q);
      }
      continue;
    }

    const mastery = evaluateQuestionMastery(q.id, item, now);
    if (errorIds.has(q.id) || mastery.level === 'fragil') {
      cadernoErros.push(q);
    } else {
      const lastTime = item.lastReviewedDate ? new Date(item.lastReviewedDate).getTime() : 0;
      jaRespondidas.push({ q, lastTime, retention: mastery.retention });
    }
  }

  // Embaralha completamente as do Caderno de Erros, Inéditas e Já Respondidas
  const errosEmbaralhados = fisherYatesShuffle(cadernoErros);
  const ineditasEmbaralhadas = fisherYatesShuffle(ineditas);
  const respondidasEmbaralhadas = fisherYatesShuffle(jaRespondidas);

  // Intercala no máximo ~25% de questões do Caderno de Erros com Inéditas
  // para evitar que o Quiz Rápido fique preso só repetindo erros antigos
  const misturadas: T[] = [];
  let eIdx = 0;
  let iIdx = 0;
  while (iIdx < ineditasEmbaralhadas.length || eIdx < errosEmbaralhados.length) {
    // Adiciona até 3 inéditas seguidas
    for (let k = 0; k < 3 && iIdx < ineditasEmbaralhadas.length; k++) {
      misturadas.push(ineditasEmbaralhadas[iIdx++]);
    }
    // Intercala 1 do caderno de erros
    if (eIdx < errosEmbaralhados.length) {
      misturadas.push(errosEmbaralhados[eIdx++]);
    }
  }

  return [
    ...misturadas,
    ...respondidasEmbaralhadas.map((x) => x.q),
  ];
}

/** Agrega estatísticas inteligentes de domínio para o Painel de Desempenho e Conquistas */
export function getMasterySummary(): MasterySummary {
  const all = loadSpacedItems();
  const entries = Object.values(all);
  const now = new Date();

  let dominadas = 0;
  let consolidadas = 0;
  let aprendendo = 0;
  let frageis = 0;
  let vencidas = 0;
  let errosSuperados = 0;
  let revisoesEspacadas = 0;
  let retentionSum = 0;
  let scoreSum = 0;
  let totalRespostas = 0;
  let totalAcertos = 0;
  const porArea: Record<string, number> = {};

  // Flatten timeline para calcular maior sequência de acertos consecutivos
  const timeline: Array<{ date: string; correct: boolean }> = [];

  for (const item of entries) {
    const m = evaluateQuestionMastery(item.questaoId, item, now);
    if (m.level === 'dominada') dominadas += 1;
    else if (m.level === 'consolidada') consolidadas += 1;
    else if (m.level === 'aprendendo') aprendendo += 1;
    else if (m.level === 'fragil') frageis += 1;

    if (m.isDue) vencidas += 1;
    if (m.recoveredFromError) errosSuperados += 1;
    if (m.totalAttempts > 1) revisoesEspacadas += m.totalAttempts - 1;

    retentionSum += m.retention;
    scoreSum += m.score;

    if (item.area) {
      porArea[item.area] = (porArea[item.area] || 0) + item.history.length;
    }

    for (const h of item.history || []) {
      totalRespostas += 1;
      const ok = h.grade >= 3;
      if (ok) totalAcertos += 1;
      timeline.push({ date: h.date, correct: ok });
    }
  }

  timeline.sort((a, b) => a.date.localeCompare(b.date));
  let streakAtual = 0;
  let streakMaximo = 0;
  for (const ev of timeline) {
    if (ev.correct) {
      streakAtual += 1;
      if (streakAtual > streakMaximo) streakMaximo = streakAtual;
    } else {
      streakAtual = 0;
    }
  }

  const n = entries.length;
  return {
    totalRastreadas: n,
    totalRespostas,
    totalAcertos,
    dominadas,
    consolidadas,
    aprendendo,
    frageis,
    vencidas,
    errosSuperados,
    revisoesEspacadas,
    retencaoMedia: n > 0 ? Math.round(retentionSum / n) : 0,
    dominioMedio: n > 0 ? Math.round(scoreSum / n) : 0,
    streakAtual,
    streakMaximo,
    porArea,
  };
}

export interface AreaErrorStat {
  area: string;
  totalErros: number;
  totalRespondidas: number;
  taxaErro: number;
  questoesFrageis: number;
}

export interface SubareaErrorStat {
  subarea: string;
  area: string;
  totalErros: number;
  totalRespondidas: number;
  taxaErro: number;
}

export interface ErrorRadarData {
  areasCriticas: AreaErrorStat[];
  subareasCriticas: SubareaErrorStat[];
  motivosErro: Array<{ motivo: string; label: string; count: number; pct: number }>;
  totalErrosGeral: number;
}

const MOTIVO_LABELS: Record<string, string> = {
  conceito: 'Conceito Teórico',
  interpretacao: 'Interpretação',
  atencao: 'Falta de Atenção',
  tempo: 'Pressão de Tempo',
  chute: 'Chute / Dúvida',
};

/** Captura e ranqueia as áreas e subáreas com mais erros (nuvem + caderno de erros) */
export function getErrorRadar(): ErrorRadarData {
  const spaced = loadSpacedItems();
  const errorLogs = loadErrorLog();
  const now = new Date();

  const areaMap = new Map<string, { erros: number; respondidas: number; frageis: number }>();
  const subareaMap = new Map<string, { subarea: string; area: string; erros: number; respondidas: number }>();
  const countedErrorLogIds = new Set<string>();

  let totalErrosGeral = 0;

  // 1. Analisar histórico completo de SpacedItems
  for (const item of Object.values(spaced)) {
    const areaNome = (item.area || 'Geral').trim() || 'Geral';
    const subNome = (item.subarea || '').trim();
    const mastery = evaluateQuestionMastery(item.questaoId, item, now);

    let itemErros = 0;
    let itemTotal = 0;
    for (const h of item.history || []) {
      itemTotal += 1;
      if (h.grade < 3) itemErros += 1;
    }

    if (itemErros > 0) countedErrorLogIds.add(item.questaoId);
    totalErrosGeral += itemErros;

    const aEntry = areaMap.get(areaNome) || { erros: 0, respondidas: 0, frageis: 0 };
    aEntry.erros += itemErros;
    aEntry.respondidas += itemTotal;
    if (mastery.level === 'fragil') aEntry.frageis += 1;
    areaMap.set(areaNome, aEntry);

    if (subNome) {
      const key = `${areaNome}::${subNome}`;
      const sEntry = subareaMap.get(key) || { subarea: subNome, area: areaNome, erros: 0, respondidas: 0 };
      sEntry.erros += itemErros;
      sEntry.respondidas += itemTotal;
      subareaMap.set(key, sEntry);
    }
  }

  // 2. Complementar com Caderno de Erros (especialmente subáreas detalhadas e motivos)
  const motivoCounts: Record<string, number> = {};
  for (const err of errorLogs) {
    const mKey = err.motivoErro || 'conceito';
    motivoCounts[mKey] = (motivoCounts[mKey] || 0) + 1;

    const areaNome = (err.area || 'Geral').trim() || 'Geral';
    const subNome = (err.subarea || '').trim();

    if (!countedErrorLogIds.has(err.questaoId)) {
      totalErrosGeral += 1;
      const aEntry = areaMap.get(areaNome) || { erros: 0, respondidas: 0, frageis: 0 };
      aEntry.erros += 1;
      aEntry.respondidas += 1;
      aEntry.frageis += 1;
      areaMap.set(areaNome, aEntry);

      if (subNome) {
        const key = `${areaNome}::${subNome}`;
        const sEntry = subareaMap.get(key) || { subarea: subNome, area: areaNome, erros: 0, respondidas: 0 };
        sEntry.erros += 1;
        sEntry.respondidas += 1;
        subareaMap.set(key, sEntry);
      }
    } else if (subNome) {
      // Se o SpacedItem não tinha subarea salva, garante que o erro apareça na subárea
      const spacedItem = spaced[err.questaoId];
      if (spacedItem && !spacedItem.subarea) {
        const key = `${areaNome}::${subNome}`;
        const sEntry = subareaMap.get(key) || { subarea: subNome, area: areaNome, erros: 0, respondidas: 0 };
        sEntry.erros += 1;
        sEntry.respondidas += 1;
        subareaMap.set(key, sEntry);
      }
    }
  }

  const areasCriticas: AreaErrorStat[] = Array.from(areaMap.entries())
    .map(([area, st]) => ({
      area,
      totalErros: st.erros,
      totalRespondidas: st.respondidas,
      taxaErro: st.respondidas > 0 ? Math.round((st.erros / st.respondidas) * 100) : 0,
      questoesFrageis: st.frageis,
    }))
    .filter((a) => a.totalErros > 0)
    .sort((a, b) => b.totalErros - a.totalErros || b.taxaErro - a.taxaErro);

  const subareasCriticas: SubareaErrorStat[] = Array.from(subareaMap.values())
    .map((st) => ({
      subarea: st.subarea,
      area: st.area,
      totalErros: st.erros,
      totalRespondidas: st.respondidas,
      taxaErro: st.respondidas > 0 ? Math.round((st.erros / st.respondidas) * 100) : 0,
    }))
    .filter((s) => s.totalErros > 0)
    .sort((a, b) => b.totalErros - a.totalErros || b.taxaErro - a.taxaErro);

  const totalMotivos = Object.values(motivoCounts).reduce((acc, v) => acc + v, 0);
  const motivosErro = Object.entries(motivoCounts)
    .map(([motivo, count]) => ({
      motivo,
      label: MOTIVO_LABELS[motivo] || motivo,
      count,
      pct: totalMotivos > 0 ? Math.round((count / totalMotivos) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    areasCriticas,
    subareasCriticas,
    motivosErro,
    totalErrosGeral,
  };
}

/** Carrega os itens do Caderno de Erros */
export function loadErrorLog(): ErrorLogItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ERROR_LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Adiciona questão ao Caderno de Erros */
export function addErrorLog(item: ErrorLogItem) {
  if (typeof window === 'undefined') return;
  try {
    const list = loadErrorLog();
    const filtered = list.filter((e) => e.questaoId !== item.questaoId);
    filtered.unshift(item);
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(filtered.slice(0, 500)));
    scheduleCloudProgressSync();
  } catch (e) {
    console.error('Falha ao salvar caderno de erros', e);
  }
}

/** Remove questão do Caderno de Erros (após ser dominada) */
export function removeErrorLog(questaoId: string) {
  if (typeof window === 'undefined') return;
  try {
    const list = loadErrorLog();
    const filtered = list.filter((e) => e.questaoId !== questaoId);
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(filtered));
    scheduleCloudProgressSync();
  } catch (e) {
    console.error('Falha ao remover item do caderno de erros', e);
  }
}
