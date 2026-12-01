'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Layers, CheckCircle2, Loader2 } from 'lucide-react';
import { addGeneratedFlashcards, AnkiFlashcard } from '@/utils/flashcardsAnki';

interface FlashcardBuilderCardProps {
  questaoId: string;
  enunciado: string;
  respostaCorreta: string;
  textoRespostaCorreta?: string;
  explicacao?: string | null;
  area?: string;
  subarea?: string;
}

export default function FlashcardBuilderCard({
  questaoId,
  enunciado,
  respostaCorreta,
  textoRespostaCorreta,
  explicacao,
  area,
  subarea,
}: FlashcardBuilderCardProps) {
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [criados, setCriados] = useState<AnkiFlashcard[]>([]);

  const handleGerar = async () => {
    setGerando(true);
    setErro(null);
    try {
      const res = await fetch('/api/flashcards/gerar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questaoId,
          enunciado,
          respostaCorreta,
          textoRespostaCorreta,
          explicacao,
          area,
          subarea,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao gerar flashcards.');
      }
      const salvos = addGeneratedFlashcards(
        questaoId,
        area || 'Clínica Geral',
        subarea || '',
        data.flashcards || []
      );
      setCriados(salvos);
    } catch (e: any) {
      setErro(e?.message || 'Erro ao conectar ao serviço de IA.');
    } finally {
      setGerando(false);
    }
  };

  return (
    <div className="clean-card rounded-2xl border border-indigo-900/40 bg-gradient-to-br from-[#10162B] to-[#0A0E17] p-4 sm:p-5 space-y-3.5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white">Flashcards Anki com IA (OpenRouter)</h4>
            <p className="text-[11px] text-slate-400">
              Extrai os temas centrais desta questão para o seu baralho de repetição espaçada
            </p>
          </div>
        </div>

        {criados.length === 0 ? (
          <button
            type="button"
            onClick={handleGerar}
            disabled={gerando}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 active:scale-[0.99] text-white text-xs font-bold transition-all shadow-md shadow-indigo-900/30 shrink-0"
          >
            {gerando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Construindo Flashcards...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Construir Flashcard (IA)</span>
              </>
            )}
          </button>
        ) : (
          <Link
            href="/flashcards"
            className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-all shrink-0"
          >
            <Layers className="w-4 h-4" />
            <span>Revisar no Baralho Anki</span>
          </Link>
        )}
      </div>

      {erro && (
        <div className="rounded-xl bg-rose-950/40 border border-rose-800/50 px-3 py-2 text-xs text-rose-300">
          {erro}
        </div>
      )}

      {criados.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{criados.length} flashcards criados e salvos no sistema de repetição espaçada!</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {criados.map((fc) => (
              <div key={fc.id} className="rounded-xl bg-[#0B101D] border border-slate-800 p-3.5 space-y-2 text-xs">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                  {fc.temaCentral}
                </span>
                <p className="text-white font-semibold leading-snug text-justify hyphens-auto">
                  <span className="text-indigo-400 font-bold">Frente: </span>
                  {fc.frente}
                </p>
                <p className="text-slate-300 leading-relaxed text-justify hyphens-auto border-t border-slate-800/80 pt-1.5">
                  <span className="text-emerald-400 font-bold">Verso: </span>
                  {fc.verso}
                </p>
                {fc.dicaClinica && (
                  <p className="text-[11px] text-amber-300/90 leading-snug">
                    💡 {fc.dicaClinica}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
