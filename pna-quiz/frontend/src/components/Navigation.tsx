'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, FlaskConical, Stethoscope } from 'lucide-react';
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
    { name: 'Flashcards', path: '/flashcards', icon: 'style' },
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
      <header className="hidden md:block sticky top-0 z-40 bg-[#060911]/80 backdrop-blur-2xl border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center space-x-3 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/25 group-hover:scale-105 transition-transform">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-extrabold tracking-tight text-white">PNA Quiz</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/25">
                4ª Ed.
              </span>
            </div>
          </Link>

          {/* Links Centrais */}
          <nav className="flex items-center space-x-1 bg-white/[0.04] p-1 rounded-full border border-white/[0.07]">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Ferramentas e Atalhos Rápidos */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.08] transition-all text-xs"
              title="Pesquisar questões (Ctrl+K)"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Buscar</span>
              <kbd className="hidden lg:inline px-1.5 py-0.5 text-[10px] rounded-full bg-white/[0.07] font-mono text-slate-400">⌘K</kbd>
            </button>

            <button
              onClick={() => setRefOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-blue-300 hover:bg-white/[0.08] transition-all text-xs"
              title="Tabela de Valores de Referência (Alt+R)"
            >
              <FlaskConical className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Referências</span>
            </button>
          </div>
        </div>
      </header>

      {/* ─── BARRA SUPERIOR MOBILE (< MD) ────────────────────────────── */}
      <header className="flex md:hidden items-center justify-between px-4 h-14 bg-[#060911]/85 backdrop-blur-2xl border-b border-white/[0.06] sticky top-0 z-40">
        <Link href="/" className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-600/25 shrink-0">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div className="flex items-center space-x-2 min-w-0">
            <span className="text-[15px] font-extrabold tracking-tight text-white truncate">PNA Quiz</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/25 shrink-0">
              4ª Ed.
            </span>
          </div>
        </Link>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 active:scale-95 flex items-center justify-center transition-all p-0 leading-none"
            title="Buscar questões"
            aria-label="Buscar questões"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            onClick={() => setRefOpen(true)}
            className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 active:scale-95 flex items-center justify-center transition-all p-0 leading-none"
            title="Valores de Referência"
            aria-label="Valores de Referência"
          >
            <FlaskConical className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* ─── BARRA INFERIOR MOBILE ──────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#05070B]/95 border-t border-slate-800/90 flex justify-around items-center pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-1.5 z-40 backdrop-blur-xl shadow-[0_-8px_30px_rgba(0,0,0,0.65)]">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex-1 min-h-[46px] flex flex-col items-center justify-center py-1 px-0.5 rounded-xl text-[10px] font-semibold transition-all active:scale-95 ${
                active
                  ? 'text-blue-400 bg-blue-500/15 border border-blue-500/25'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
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
