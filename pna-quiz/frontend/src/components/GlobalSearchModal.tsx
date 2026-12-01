'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  id: string;
  numero: number;
  area: string;
  subarea: string;
  dificuldade: string;
  anoDaProva: number;
  enunciadoResumo: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearchModal({ isOpen, onClose }: Props) {
  const router = useRouter();
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState<SearchResult[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [selecionadoIdx, setSelecionadoIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setTermo('');
      setResultados([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!termo.trim() || termo.trim().length < 2) {
      setResultados([]);
      return;
    }

    const handler = setTimeout(async () => {
      setCarregando(true);
      try {
        const res = await fetch(`/api/questoes/busca?q=${encodeURIComponent(termo)}&limite=8`);
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : (data.itens || []);
          setResultados(items.map((q: any) => ({
            id: q.id,
            numero: q.numero,
            area: q.subarea?.capitulo?.area?.nome || q.area || 'Clínica',
            subarea: q.subarea?.nome || q.subarea || '',
            dificuldade: q.nivelDeDificuldade || q.nivel_de_dificuldade || 'média',
            anoDaProva: q.anoDaProva || q.ano_da_prova || 2023,
            enunciadoResumo: q.enunciado ? q.enunciado.slice(0, 140) + '...' : ''
          })));
        } else {
          // Fallback gracioso usando filtro na tela de explorar
          setResultados([]);
        }
      } catch {
        setResultados([]);
      } finally {
        setCarregando(false);
      }
    }, 250);

    return () => clearTimeout(handler);
  }, [termo]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelecionadoIdx(prev => (prev + 1) % Math.max(resultados.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelecionadoIdx(prev => (prev - 1 + resultados.length) % Math.max(resultados.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (resultados[selecionadoIdx]) {
        irParaQuestao(resultados[selecionadoIdx].id);
      } else if (termo.trim()) {
        router.push(`/explorar?busca=${encodeURIComponent(termo)}`);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const irParaQuestao = (id: string) => {
    router.push(`/explorar?busca=${encodeURIComponent(id)}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-2xl bg-[#0D121D] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onKeyDown={handleKeyDown}
      >
        {/* Barra de Entrada */}
        <div className="p-3.5 sm:p-4 border-b border-slate-800 flex items-center space-x-3 bg-slate-900/80">
          <span className="material-symbols-outlined text-blue-400 text-xl">search</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Pesquisar patologia, fármaco, sinal clínico ou ID (ex: Kawasaki, Metformina, PNA2021-001)..."
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          {carregando && (
            <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0"></span>
          )}
          <button
            onClick={onClose}
            className="px-2 py-1 rounded bg-slate-800 text-[10px] text-slate-400 hover:text-white font-mono"
          >
            ESC
          </button>
        </div>

        {/* Resultados */}
        <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-slate-800/40">
          {termo.trim().length < 2 ? (
            <div className="py-8 px-4 text-center space-y-2">
              <span className="material-symbols-outlined text-slate-600 text-3xl">manage_search</span>
              <p className="text-xs text-slate-400">Digite pelo menos 2 caracteres para pesquisar no acervo de 5.073 questões.</p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                {['Kawasaki', 'Pré-Eclâmpsia', 'Cefaleia', 'Troponina', 'Insuficiência Renal'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setTermo(tag)}
                    className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-400 hover:text-blue-400 hover:border-blue-500/40 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : resultados.length === 0 && !carregando ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs text-slate-400">Nenhum resultado direto para &quot;{termo}&quot;.</p>
              <button
                onClick={() => {
                  router.push(`/explorar?busca=${encodeURIComponent(termo)}`);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Abrir Busca Avançada no Explorador &rarr;
              </button>
            </div>
          ) : (
            resultados.map((q, idx) => (
              <div
                key={q.id}
                onClick={() => irParaQuestao(q.id)}
                className={`p-3 rounded-xl cursor-pointer transition-all ${
                  idx === selecionadoIdx
                    ? 'bg-blue-600/15 border border-blue-500/40 text-white'
                    : 'hover:bg-slate-800/50 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-blue-400 font-mono">{q.id}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-300 font-medium">{q.area}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    q.dificuldade === 'fácil'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                      : q.dificuldade === 'difícil'
                      ? 'bg-rose-950 text-rose-400 border border-rose-800/40'
                      : 'bg-amber-950 text-amber-400 border border-amber-800/40'
                  }`}>
                    {q.dificuldade}
                  </span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{q.enunciadoResumo}</p>
                {q.subarea && (
                  <span className="text-[10px] text-slate-500 block mt-1 truncate">Subárea: {q.subarea}</span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Rodapé de Navegação */}
        <div className="p-2.5 border-t border-slate-800 bg-[#0A0E17] flex items-center justify-between text-[11px] text-slate-500 px-4">
          <div className="flex items-center space-x-3">
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">↑↓</kbd> navegar</span>
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">ENTER</kbd> abrir</span>
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">ESC</kbd> fechar</span>
          </div>
          <span className="text-slate-400 font-medium">5.073 Questões Indexadas</span>
        </div>
      </div>
    </div>
  );
}
