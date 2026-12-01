'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpenCheck, Check, X } from 'lucide-react';
import { addRevisionTopic } from '@/utils/spacedRepetition';

interface ThemeMasteryPromptProps {
  questaoId: string;
  area?: string;
  subarea?: string;
}

export default function ThemeMasteryPrompt({
  questaoId,
  area,
  subarea,
}: ThemeMasteryPromptProps) {
  const [resposta, setResposta] = useState<'sim' | 'nao' | null>(null);

  const areaLabel = area || 'Clínica Geral';
  const subareaLabel = subarea || 'Tema Geral';

  const handleNao = () => {
    addRevisionTopic(areaLabel, subareaLabel, questaoId);
    setResposta('nao');
  };

  return (
    <div className="clean-card rounded-2xl border border-amber-900/40 bg-gradient-to-br from-[#1A140B] to-[#0A0E17] p-4 sm:p-5 animate-fade-in">
      {resposta === null ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">Você domina esse tema?</h4>
              <p className="text-[11px] text-slate-400">
                {areaLabel} {subarea ? `· ${subarea}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setResposta('sim')}
              className="flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-all active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>Sim, domino</span>
            </button>
            <button
              type="button"
              onClick={handleNao}
              className="flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-bold transition-all active:scale-95"
            >
              <X className="w-4 h-4" />
              <span>Não</span>
            </button>
          </div>
        </div>
      ) : resposta === 'sim' ? (
        <div className="flex items-center space-x-2 text-xs text-emerald-400 font-semibold">
          <Check className="w-4 h-4 shrink-0" />
          <span>Ótimo! Tema marcado como dominado.</span>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 text-amber-300 font-semibold">
            <BookOpenCheck className="w-4 h-4 shrink-0" />
            <span>
              Registrado no <strong>Caderno de Revisão</strong>: {areaLabel} ({subareaLabel})
            </span>
          </div>
          <Link
            href="/desempenho#revisao"
            className="text-[11px] font-bold text-blue-400 hover:text-blue-300 underline self-start sm:self-auto"
          >
            Ver Caderno de Revisão →
          </Link>
        </div>
      )}
    </div>
  );
}
