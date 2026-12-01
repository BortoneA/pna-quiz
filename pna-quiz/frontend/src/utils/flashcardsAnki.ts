export type AnkiRating = 'errei' | 'dificil' | 'bom' | 'facil';

export interface AnkiReviewEntry {
  date: string;
  rating: AnkiRating;
  intervalDays: number;
}

export interface AnkiFlashcard {
  id: string;
  questaoId: string;
  area: string;
  subarea: string;
  temaCentral: string;
  frente: string;
  verso: string;
  dicaClinica?: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  lapses: number;
  nextReviewDate: string;
  lastReviewedDate: string | null;
  lastRating?: AnkiRating;
  reviewHistory: AnkiReviewEntry[];
  createdAt: string;
}

export interface FlashcardsStats {
  total: number;
  paraRevisar: number;
  novos: number;
  emAprendizagem: number;
  dominados: number;
  totalRevisoes: number;
  retencaoPct: number;
}

const FLASHCARDS_STORAGE_KEY = 'pna_anki_flashcards';
let fcSyncTimer: ReturnType<typeof setTimeout> | null = null;

export function loadFlashcards(): AnkiFlashcard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFlashcards(cards: AnkiFlashcard[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(cards));
    scheduleFlashcardsCloudSync();
  } catch (e) {
    console.error('Falha ao salvar flashcards no localStorage', e);
  }
}

export function scheduleFlashcardsCloudSync() {
  if (typeof window === 'undefined') return;
  if (fcSyncTimer) clearTimeout(fcSyncTimer);
  fcSyncTimer = setTimeout(() => {
    syncFlashcardsWithCloud().catch(() => null);
  }, 1500);
}

export async function syncFlashcardsWithCloud(): Promise<AnkiFlashcard[]> {
  if (typeof window === 'undefined') return [];
  try {
    const localCards = loadFlashcards();
    const res = await fetch('/api/progresso/cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flashcards: localCards }),
    });
    if (!res.ok) return localCards;
    const data = await res.json();
    if (Array.isArray(data?.flashcards)) {
      localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(data.flashcards));
      return data.flashcards;
    }
    return localCards;
  } catch {
    return loadFlashcards();
  }
}

export function addGeneratedFlashcards(
  questaoId: string,
  area: string,
  subarea: string,
  generated: Array<{ temaCentral: string; frente: string; verso: string; dicaClinica?: string }>
): AnkiFlashcard[] {
  const existing = loadFlashcards();
  const nowIso = new Date().toISOString();

  const novos: AnkiFlashcard[] = generated.map((g, idx) => ({
    id: `fc_${questaoId}_${Date.now()}_${idx}`,
    questaoId,
    area: area || 'Clínica Geral',
    subarea: subarea || '',
    temaCentral: g.temaCentral,
    frente: g.frente,
    verso: g.verso,
    dicaClinica: g.dicaClinica || '',
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    lapses: 0,
    nextReviewDate: nowIso, // Disponível imediatamente para revisão
    lastReviewedDate: null,
    reviewHistory: [],
    createdAt: nowIso,
  }));

  const updated = [...novos, ...existing];
  saveFlashcards(updated);
  return novos;
}

export function formatIntervalLabel(intervalDays: number): string {
  if (intervalDays <= 0) return '10 min';
  if (intervalDays === 1) return '1 dia';
  if (intervalDays < 30) return `${intervalDays} dias`;
  const meses = Math.round(intervalDays / 30);
  return meses === 1 ? '1 mês' : `${meses} meses`;
}

/** Algoritmo Anki SM-2 de acordo com a dificuldade selecionada */
export function calculateAnkiNext(
  card: Pick<AnkiFlashcard, 'repetitions' | 'intervalDays' | 'easeFactor' | 'lapses'>,
  rating: AnkiRating
) {
  let repetitions = card.repetitions || 0;
  let intervalDays = card.intervalDays || 0;
  let easeFactor = card.easeFactor || 2.5;
  let lapses = card.lapses || 0;

  if (rating === 'errei') {
    repetitions = 0;
    intervalDays = 0; // Reaprender em 10 minutos
    lapses += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else if (rating === 'dificil') {
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    intervalDays = repetitions === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    repetitions += 1;
  } else if (rating === 'bom') {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    repetitions += 1;
  } else if (rating === 'facil') {
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
    if (repetitions === 0) intervalDays = 4;
    else if (repetitions === 1) intervalDays = 8;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor * 1.3));
    repetitions += 1;
  }

  const nextDate = new Date();
  if (intervalDays <= 0) {
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
  }

  return {
    repetitions,
    intervalDays,
    easeFactor,
    lapses,
    nextReviewDate: nextDate.toISOString(),
    label: formatIntervalLabel(intervalDays),
  };
}

export function previewAnkiIntervals(card: AnkiFlashcard): Record<AnkiRating, string> {
  return {
    errei: calculateAnkiNext(card, 'errei').label,
    dificil: calculateAnkiNext(card, 'dificil').label,
    bom: calculateAnkiNext(card, 'bom').label,
    facil: calculateAnkiNext(card, 'facil').label,
  };
}

export function reviewFlashcard(cardId: string, rating: AnkiRating): AnkiFlashcard[] {
  const cards = loadFlashcards();
  const nowIso = new Date().toISOString();

  const updated = cards.map((c) => {
    if (c.id !== cardId) return c;
    const next = calculateAnkiNext(c, rating);
    return {
      ...c,
      repetitions: next.repetitions,
      intervalDays: next.intervalDays,
      easeFactor: next.easeFactor,
      lapses: next.lapses,
      nextReviewDate: next.nextReviewDate,
      lastReviewedDate: nowIso,
      lastRating: rating,
      reviewHistory: [
        ...(c.reviewHistory || []),
        { date: nowIso, rating, intervalDays: next.intervalDays },
      ],
    };
  });

  saveFlashcards(updated);
  return updated;
}

export function deleteFlashcard(cardId: string): AnkiFlashcard[] {
  const filtered = loadFlashcards().filter((c) => c.id !== cardId);
  saveFlashcards(filtered);
  return filtered;
}

export function getDueFlashcards(cards: AnkiFlashcard[], now = new Date()): AnkiFlashcard[] {
  const nowMs = now.getTime();
  return cards
    .filter((c) => new Date(c.nextReviewDate).getTime() <= nowMs)
    .sort((a, b) => {
      // Prioriza os que tiveram erro/lapso ou estão mais atrasados
      const aScore = (a.lapses || 0) * 100000 - new Date(a.nextReviewDate).getTime();
      const bScore = (b.lapses || 0) * 100000 - new Date(b.nextReviewDate).getTime();
      return bScore - aScore;
    });
}

export function getFlashcardsStats(cards: AnkiFlashcard[], now = new Date()): FlashcardsStats {
  const nowMs = now.getTime();
  let paraRevisar = 0;
  let novos = 0;
  let emAprendizagem = 0;
  let dominados = 0;
  let totalRevisoes = 0;
  let revisoesBoas = 0;

  for (const c of cards) {
    if (new Date(c.nextReviewDate).getTime() <= nowMs) paraRevisar += 1;
    if ((c.reviewHistory || []).length === 0) novos += 1;
    else if (c.repetitions >= 3 && c.intervalDays >= 6) dominados += 1;
    else emAprendizagem += 1;

    for (const h of c.reviewHistory || []) {
      totalRevisoes += 1;
      if (h.rating !== 'errei') revisoesBoas += 1;
    }
  }

  return {
    total: cards.length,
    paraRevisar,
    novos,
    emAprendizagem,
    dominados,
    totalRevisoes,
    retencaoPct: totalRevisoes > 0 ? Math.round((revisoesBoas / totalRevisoes) * 100) : 0,
  };
}
