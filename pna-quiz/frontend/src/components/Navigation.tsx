'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GlobalSearchModal from './GlobalSearchModal';
import ReferenceValuesModal from './ReferenceValuesModal';

export default function Navigation() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [refOpen, setRefOpen] = useState(false);

  const navItems = [
    { name: 'Início', path: '/', icon: 'dashboard' },
    { name: 'Explorar', path: '/explorar', icon: 'travel_explore' },
    { name: 'Quiz Rápido', path: '/quizzes/rapido', icon: 'flash_on' },
    { name: 'Treinos', path: '/quizzes', icon: 'quiz' },
    { name: 'Desempenho', path: '/desempenho', icon: 'insights' },
    { name: 'Conquistas', path: '/conquistas', icon: 'emoji_events' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  // Atalhos Globais: Cmd+K / Ctrl+K (Busca) e Alt+R (Valores de Referência)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        setRefOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <ReferenceValuesModal isOpen={refOpen} onClose={() => setRefOpen(false)} />

      {/* ─── BARRA SUPERIOR DESKTOP (MD+) ────────────────────────────── */}
      <header className="hidden md:flex items-center justify-between px-6 lg:px-8 py-3.5 clean-nav sticky top-0 z-40 transition-all">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-9 h-9 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:border-blue-400 transition-colors">
            <span className="material-symbols-outlined text-xl">medical_services</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold tracking-tight text-white leading-none">PNA QUIZ</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/40">4ª Edição</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400 mt-0.5">Manuais de Especialidades APNA</span>
          </div>
        </Link>

        {/* Links Centrais */}
        <nav className="flex space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="material-symbols-outlined text-base">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Ferramentas e Atalhos Rápidos */}
        <div className="flex items-center space-x-2.5">
          {/* Botão Busca Cmd+K */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all text-xs"
            title="Pesquisar questões (Ctrl+K)"
          >
            <span className="material-symbols-outlined text-sm">search</span>
            <span>Buscar</span>
            <kbd className="px-1 py-0.5 text-[10px] rounded bg-slate-800 font-mono text-slate-400 border border-slate-700">⌘K</kbd>
          </button>

          {/* Botão Valores Referência Alt+R */}
          <button
            onClick={() => setRefOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/40 transition-all text-xs"
            title="Tabela de Valores de Referência (Alt+R)"
          >
            <span className="material-symbols-outlined text-sm">biotechnology</span>
            <span>Valores Ref.</span>
          </button>

          {/* Selo do Banco Oficial */}
          <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-400 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-medium text-slate-300 text-[11px]">5.073 Questões</span>
          </div>
        </div>
      </header>

      {/* ─── BARRA SUPERIOR MOBILE (< MD) ────────────────────────────── */}
      <header className="flex md:hidden items-center justify-between px-4 py-3 clean-nav sticky top-0 z-40">
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <span className="material-symbols-outlined text-lg">medical_services</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="text-sm font-bold text-white leading-none">PNA QUIZ</span>
              <span className="text-[9px] font-semibold px-1 rounded bg-blue-950 text-blue-300 border border-blue-800/40">4ª Ed.</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5">5.073 Questões</span>
          </div>
        </Link>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 active:scale-95 flex items-center justify-center transition-transform"
            title="Buscar questões"
            aria-label="Buscar questões"
          >
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button
            onClick={() => setRefOpen(true)}
            className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 active:scale-95 flex items-center justify-center transition-transform"
            title="Valores de Referência"
            aria-label="Valores de Referência"
          >
            <span className="material-symbols-outlined text-xl">biotechnology</span>
          </button>
        </div>
      </header>

      {/* ─── BARRA INFERIOR MOBILE ──────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#05070B]/95 border-t border-slate-800/90 flex justify-around items-center pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-1 z-40 backdrop-blur-xl">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex-1 min-h-[44px] flex flex-col items-center justify-center py-1 px-0.5 rounded-xl text-[9.5px] font-medium transition-all active:scale-95 ${
                active
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[20px] mb-0.5">{item.icon}</span>
              <span className="truncate max-w-full leading-tight">{item.name === 'Quiz Rápido' ? 'Rápido' : item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
