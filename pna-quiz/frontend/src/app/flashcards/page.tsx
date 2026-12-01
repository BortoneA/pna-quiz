'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import { Layers, RotateCw, Trash2, Sparkles, CheckCircle2, Clock } from 'lucide-react';
import {
  AnkiFlashcard,
  AnkiRating,
  loadFlashcards,
  reviewFlashcard,
  deleteFlashcard,
  getDueFlashcards,
  getFlashcardsStats,
  previewAnkiIntervals,
  syncFlashcardsWithCloud,
  formatIntervalLabel,
} from '@/utils/flashcardsAnki';

export default function FlashcardsPage() {
  const [cards, setCards] = useState<AnkiFlashcard[]>([]);
  const [aba, setAba] = useState<'revisar' | 'baralho'>('revisar');
  const [virado, setVirado] = useState(false);
  const [modoLivre, setModoLivre] = useState(false);
  const [filtroArea, setFiltroArea] = useState('');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    setCards(loadFlashcards());
    syncFlashcardsWithCloud().then((synced) => {
      if (synced.length > 0) setCards(synced);
    });
  }, []);

  const stats = useMemo(() => getFlashcardsStats(cards), [cards]);
  const dueCards = useMemo(() => getDueFlashcards(cards), [cards]);
  const filaEstudo = modoLivre ? cards : dueCards;
  const cardAtual = filaEstudo[0] || null;
  const intervals = useMemo(() => (cardAtual ? previewAnkiIntervals(cardAtual) : null), [cardAtual]);

  const areasDisponiveis = useMemo(() => {
    const s = new Set(cards.map((c) => c.area).filter(Boolean));
    return Array.from(s).sort();
  }, [cards]);

  const cardsFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return cards.filter((c) => {
      if (filtroArea && c.area !== filtroArea) return false;
      if (
        q &&
        !c.frente.toLowerCase().includes(q) &&
        !c.verso.toLowerCase().includes(q) &&
        !c.temaCentral.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [cards, filtroArea, busca]);

  const handleAvaliar = (rating: AnkiRating) => {
    if (!cardAtual) return;
    const updated = reviewFlashcard(cardAtual.id, rating);
    setCards(updated);
    setVirado(false);
  };

  const handleExcluir = (id: string) => {
    const updated = deleteFlashcard(id);
    setCards(updated);
  };

  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 pb-28 md:pb-16">
      <Navigation />

      <main className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6 animate-fade-in">
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Flashcards Anki (IA)</h1>
              <p className="text-xs text-slate-400">Repetição espaçada por dificuldade · Sincronizado no Firebase</p>
            </div>
          </div>

          <Link
            href="/quizzes/rapido"
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-900/30 self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Criar via Quiz Rápido</span>
          </Link>
        </div>

        {/* Painel de Progresso Anki */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div className="rounded-xl bg-blue-950/30 border border-blue-800/40 p-3">
            <span className="text-[10px] font-bold uppercase text-blue-300 block">Para Revisar</span>
            <span className="text-xl sm:text-2xl font-black text-white">{stats.paraRevisar}</span>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Baralho</span>
            <span className="text-xl sm:text-2xl font-black text-white">{stats.total}</span>
          </div>
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-800/40 p-3">
            <span className="text-[10px] font-bold uppercase text-emerald-300 block">Dominados</span>
            <span className="text-xl sm:text-2xl font-black text-white">{stats.dominados}</span>
          </div>
          <div className="rounded-xl bg-purple-950/30 border border-purple-800/40 p-3">
            <span className="text-[10px] font-bold uppercase text-purple-300 block">Revisões</span>
            <span className="text-xl sm:text-2xl font-black text-white">{stats.totalRevisoes}</span>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-xl bg-amber-950/30 border border-amber-800/40 p-3">
            <span className="text-[10px] font-bold uppercase text-amber-300 block">Retenção</span>
            <span className="text-xl sm:text-2xl font-black text-white">{stats.retencaoPct}%</span>
          </div>
        </div>

        {/* Abas */}
        <div className="grid grid-cols-2 sm:inline-flex gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setAba('revisar')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              aba === 'revisar' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Estudar Agora ({dueCards.length})
          </button>
          <button
            onClick={() => setAba('baralho')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              aba === 'baralho' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Ver Baralho ({cards.length})
          </button>
        </div>

        {/* ─── ABA 1: ESTUDO ANKI ──────────────────────────────────── */}
        {aba === 'revisar' && (
          <div className="space-y-4">
            {cards.length === 0 ? (
              <div className="clean-card rounded-2xl border border-slate-800 p-6 sm:p-8 text-center space-y-3">
                <Layers className="w-10 h-10 text-indigo-400 mx-auto opacity-80" />
                <h2 className="text-base sm:text-lg font-bold text-white">Seu baralho Anki está vazio</h2>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                  Responda a qualquer questão no Quiz Rápido e clique em <strong className="text-indigo-300">Construir Flashcard (IA)</strong> para gerar cartões automáticos dos temas centrais.
                </p>
                <Link
                  href="/quizzes/rapido"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all"
                >
                  <span>Ir para o Quiz Rápido</span>
                </Link>
              </div>
            ) : !cardAtual ? (
              <div className="clean-card rounded-2xl border border-emerald-800/40 bg-emerald-950/15 p-6 sm:p-8 text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
                <h2 className="text-lg font-bold text-white">Revisões de Hoje Concluídas!</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Todos os seus {cards.length} flashcards estão dentro do intervalo ideal da curva de esquecimento.
                </p>
                <button
                  onClick={() => { setModoLivre(true); setVirado(false); }}
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Praticar Todos Mesmo Assim</span>
                </button>
              </div>
            ) : (
              <div className="clean-card rounded-2xl border border-slate-800 p-4 sm:p-7 space-y-5 shadow-2xl">
                {/* Meta do card */}
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/50 font-bold text-[11px]">
                      {cardAtual.temaCentral}
                    </span>
                    <span className="text-slate-400 truncate max-w-[180px]">{cardAtual.area}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono shrink-0">
                    Rep: {cardAtual.repetitions} · EF: {cardAtual.easeFactor.toFixed(2)}
                  </span>
                </div>

                {/* Frente */}
                <div className="rounded-xl bg-[#0B101D] border border-slate-800/90 p-4 sm:p-6 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">
                    Pergunta / Gatilho Clínico
                  </span>
                  <p className="text-white text-[15px] sm:text-base leading-[1.65] font-semibold text-justify hyphens-auto">
                    {cardAtual.frente}
                  </p>
                </div>

                {/* Verso ou Botão Virar */}
                {!virado ? (
                  <button
                    onClick={() => setVirado(true)}
                    className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-lg shadow-indigo-900/30"
                  >
                    Mostrar Resposta
                  </button>
                ) : (
                  <div className="space-y-4 animate-fade-in">
                    <div className="rounded-xl bg-emerald-950/25 border border-emerald-800/50 p-4 sm:p-6 space-y-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                        Resposta & Conduta PNA
                      </span>
                      <p className="text-slate-100 text-sm sm:text-[15px] leading-relaxed font-medium text-justify hyphens-auto">
                        {cardAtual.verso}
                      </p>
                      {cardAtual.dicaClinica && (
                        <div className="pt-2 border-t border-emerald-900/40 text-xs text-amber-300">
                          💡 <strong>Dica:</strong> {cardAtual.dicaClinica}
                        </div>
                      )}
                    </div>

                    {/* 4 Botões de Dificuldade estilo Anki */}
                    {intervals && (
                      <div className="space-y-2">
                        <span className="text-[11px] text-slate-400 block text-center">
                          Qual foi a dificuldade para lembrar?
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button
                            onClick={() => handleAvaliar('errei')}
                            className="p-3 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-700/50 text-rose-200 transition-all active:scale-95 text-center"
                          >
                            <span className="block text-xs font-extrabold">Errei</span>
                            <span className="block text-[10px] text-rose-300/80 mt-0.5">{intervals.errei}</span>
                          </button>
                          <button
                            onClick={() => handleAvaliar('dificil')}
                            className="p-3 rounded-xl bg-amber-950/50 hover:bg-amber-900/60 border border-amber-700/50 text-amber-200 transition-all active:scale-95 text-center"
                          >
                            <span className="block text-xs font-extrabold">Difícil</span>
                            <span className="block text-[10px] text-amber-300/80 mt-0.5">{intervals.dificil}</span>
                          </button>
                          <button
                            onClick={() => handleAvaliar('bom')}
                            className="p-3 rounded-xl bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-700/50 text-emerald-200 transition-all active:scale-95 text-center"
                          >
                            <span className="block text-xs font-extrabold">Bom</span>
                            <span className="block text-[10px] text-emerald-300/80 mt-0.5">{intervals.bom}</span>
                          </button>
                          <button
                            onClick={() => handleAvaliar('facil')}
                            className="p-3 rounded-xl bg-blue-950/50 hover:bg-blue-900/60 border border-blue-700/50 text-blue-200 transition-all active:scale-95 text-center"
                          >
                            <span className="block text-xs font-extrabold">Fácil</span>
                            <span className="block text-[10px] text-blue-300/80 mt-0.5">{intervals.facil}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ─── ABA 2: VER BARALHO ──────────────────────────────────── */}
        {aba === 'baralho' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Buscar nos flashcards..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <select
                value={filtroArea}
                onChange={(e) => setFiltroArea(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">Todas as Áreas</option>
                {areasDisponiveis.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            {cardsFiltrados.length === 0 ? (
              <div className="clean-card rounded-2xl border border-slate-800 p-6 text-center text-xs text-slate-400">
                Nenhum flashcard encontrado.
              </div>
            ) : (
              <div className="space-y-3">
                {cardsFiltrados.map((c) => {
                  const vencido = new Date(c.nextReviewDate).getTime() <= Date.now();
                  return (
                    <div key={c.id} className="clean-card rounded-2xl border border-slate-800 p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/50">
                            {c.temaCentral}
                          </span>
                          <span className="text-[11px] text-slate-400">{c.area}</span>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <span className={`inline-flex items-center space-x-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            vencido
                              ? 'bg-amber-950 text-amber-300 border border-amber-800/50'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            <Clock className="w-3 h-3" />
                            <span>{vencido ? 'Revisar hoje' : formatIntervalLabel(c.intervalDays)}</span>
                          </span>
                          <button
                            onClick={() => handleExcluir(c.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                            title="Excluir flashcard"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-white text-justify hyphens-auto">{c.frente}</p>
                      <p className="text-xs text-slate-300 text-justify hyphens-auto border-t border-slate-800/70 pt-2">
                        {c.verso}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
