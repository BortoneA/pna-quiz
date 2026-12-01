'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Navigation from '@/components/Navigation';
import { apiFetch } from '@/utils/api';
import { CATALOGO_CONQUISTAS } from '@/utils/conquistasCatalogo';
import { getMasterySummary, syncProgressWithCloud } from '@/utils/spacedRepetition';

interface Conquista {
  codigo: string;
  titulo: string;
  descricao: string;
  categoria: string;
  icone: string;
  metaValor: number;
  valorAtual: number;
  xpRecompensa: number;
  desbloqueada: boolean;
  desbloqueadaEm: string | null;
  percentual: number;
}

interface Progresso {
  xpTotal: number;
  nivelAtual: number;
  percentualNivel: number;
  xpProgressoNivel: number;
  xpNecessarioProximo: number;
  sequenciaDias: number;
  maiorSequencia: number;
  totalDesbloqueadas: number;
  totalConquistas: number;
  percentualConquistas: number;
  conquistas: Conquista[];
}

export default function ConquistasPage() {
  const [progresso, setProgresso] = useState<Progresso | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('TODAS');
  const [statusFiltro, setStatusFiltro] = useState<'TODAS' | 'DESBLOQUEADAS' | 'PENDENTES'>('TODAS');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    syncProgressWithCloud().catch(() => null);
    const summary = getMasterySummary();

    apiFetch<Progresso>('/api/progresso')
      .then((apiData) => {
        // Mesclar conquistas da API com o catálogo completo de 210 conquistas + métricas locais de domínio
        const apiMap = new Map((apiData?.conquistas || []).map((c) => [c.codigo, c]));
        const merged: Conquista[] = CATALOGO_CONQUISTAS.map((def) => {
          const fromApi = apiMap.get(def.codigo);
          let localVal = 0;
          if (def.metricKey === 'totalRespostas') localVal = summary.totalRespostas;
          else if (def.metricKey === 'totalAcertos') localVal = summary.totalAcertos;
          else if (def.metricKey === 'questoesDominadas') localVal = summary.dominadas;
          else if (def.metricKey === 'questoesConsolidadas') localVal = summary.consolidadas + summary.dominadas;
          else if (def.metricKey === 'errosSuperados') localVal = summary.errosSuperados;
          else if (def.metricKey === 'revisoesEspacadas') localVal = summary.revisoesEspacadas;
          else if (def.metricKey === 'streakAcertos') localVal = summary.streakMaximo;
          else if (def.metricKey === 'quizRapidoRespostas') localVal = summary.totalRespostas;
          else if (def.metricKey === 'nivelAtual') localVal = apiData?.nivelAtual || 1;
          else if (def.metricKey === 'xpTotal') localVal = apiData?.xpTotal || 0;
          else if (def.metricKey === 'sequenciaDias') localVal = apiData?.sequenciaDias || 0;
          else if (def.metricKey === 'maiorSequencia') localVal = apiData?.maiorSequencia || 0;
          else if (def.metricKey.startsWith('area:')) {
            localVal = summary.porArea[def.metricKey.slice(5)] || 0;
          }

          const valorAtual = Math.min(def.metaValor, Math.max(fromApi?.valorAtual || 0, localVal));
          const desbloqueada = Boolean(fromApi?.desbloqueada) || valorAtual >= def.metaValor;
          return {
            codigo: def.codigo,
            titulo: def.titulo,
            descricao: def.descricao,
            categoria: def.categoria,
            icone: def.icone,
            metaValor: def.metaValor,
            valorAtual,
            xpRecompensa: def.xpRecompensa,
            desbloqueada,
            desbloqueadaEm: fromApi?.desbloqueadaEm || null,
            percentual: desbloqueada ? 100 : Math.min(100, Math.round((valorAtual / def.metaValor) * 100)),
          };
        });

        const totalDesbloqueadas = merged.filter((c) => c.desbloqueada).length;
        setProgresso({
          ...apiData,
          totalDesbloqueadas,
          totalConquistas: merged.length,
          percentualConquistas: Math.round((totalDesbloqueadas / merged.length) * 100),
          conquistas: merged,
        });
      })
      .catch(() => {
        // Fallback offline completo com as 210 conquistas avaliadas localmente
        const merged: Conquista[] = CATALOGO_CONQUISTAS.map((def) => {
          let localVal = 0;
          if (def.metricKey === 'totalRespostas') localVal = summary.totalRespostas;
          else if (def.metricKey === 'totalAcertos') localVal = summary.totalAcertos;
          else if (def.metricKey === 'questoesDominadas') localVal = summary.dominadas;
          else if (def.metricKey === 'questoesConsolidadas') localVal = summary.consolidadas + summary.dominadas;
          else if (def.metricKey === 'errosSuperados') localVal = summary.errosSuperados;
          else if (def.metricKey === 'revisoesEspacadas') localVal = summary.revisoesEspacadas;
          else if (def.metricKey === 'streakAcertos') localVal = summary.streakMaximo;
          else if (def.metricKey === 'quizRapidoRespostas') localVal = summary.totalRespostas;
          else if (def.metricKey.startsWith('area:')) localVal = summary.porArea[def.metricKey.slice(5)] || 0;

          const valorAtual = Math.min(def.metaValor, localVal);
          const desbloqueada = valorAtual >= def.metaValor;
          return {
            codigo: def.codigo,
            titulo: def.titulo,
            descricao: def.descricao,
            categoria: def.categoria,
            icone: def.icone,
            metaValor: def.metaValor,
            valorAtual,
            xpRecompensa: def.xpRecompensa,
            desbloqueada,
            desbloqueadaEm: null,
            percentual: desbloqueada ? 100 : Math.min(100, Math.round((valorAtual / def.metaValor) * 100)),
          };
        });

        const totalDesbloqueadas = merged.filter((c) => c.desbloqueada).length;
        setProgresso({
          xpTotal: 0,
          nivelAtual: 1,
          percentualNivel: 0,
          xpProgressoNivel: 0,
          xpNecessarioProximo: 100,
          sequenciaDias: 0,
          maiorSequencia: 0,
          totalDesbloqueadas,
          totalConquistas: merged.length,
          percentualConquistas: Math.round((totalDesbloqueadas / merged.length) * 100),
          conquistas: merged,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const conquistas = progresso?.conquistas || [];

  const categorias = [
    'TODAS',
    'PRATICA',
    'DOMINIO',
    'ESPECIALIDADES',
    'CONSISTENCIA',
    'MODOS',
    'DESEMPENHO',
    'ELITE_PNA',
  ];

  const nomesCategorias: Record<string, string> = {
    TODAS: 'Todas',
    PRATICA: '🎯 Prática',
    DOMINIO: '🧬 Domínio',
    ESPECIALIDADES: '🩺 Especialidades',
    CONSISTENCIA: '🔥 Consistência',
    MODOS: '⚡ Modos',
    DESEMPENHO: '🧠 Desempenho',
    ELITE_PNA: '👑 Elite PNA',
  };

  const conquistasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return conquistas.filter((c) => {
      if (categoriaAtiva !== 'TODAS' && c.categoria !== categoriaAtiva) return false;
      if (statusFiltro === 'DESBLOQUEADAS' && !c.desbloqueada) return false;
      if (statusFiltro === 'PENDENTES' && c.desbloqueada) return false;
      if (q && !c.titulo.toLowerCase().includes(q) && !c.descricao.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [conquistas, categoriaAtiva, statusFiltro, busca]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-primary flex items-center justify-center">
        <div className="text-center space-y-3">
          <span className="material-symbols-outlined text-amber-400 text-5xl animate-spin">military_tech</span>
          <p className="text-text-secondary text-sm font-semibold">Carregando 210 conquistas e medalhas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-primary pb-32 md:pb-12">
      <Navigation />
      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8 space-y-5 sm:space-y-7 animate-fade-in">
        {/* Header da Página */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/10 shrink-0">
              <span className="material-symbols-outlined text-2xl sm:text-3xl">emoji_events</span>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">Galeria de Conquistas</h1>
              <p className="text-text-secondary text-xs md:text-sm">
                {progresso?.totalConquistas || 210} medalhas clínicas para desbloquear e acumular XP
              </p>
            </div>
          </div>

          {/* Card Sintético de Resumo */}
          {progresso && (
            <div className="clean-card border border-white/10 rounded-2xl px-4 sm:px-5 py-3 flex items-center justify-between sm:justify-start space-x-4">
              <div>
                <p className="text-[10px] sm:text-xs text-text-secondary font-bold uppercase tracking-wider">Desbloqueio Global</p>
                <p className="text-lg sm:text-xl font-black text-amber-400">
                  {progresso.totalDesbloqueadas}{' '}
                  <span className="text-xs sm:text-sm font-normal text-text-secondary">/ {progresso.totalConquistas}</span>
                </p>
              </div>
              <div className="w-14 h-14 sm:w-16 sm:h-16 relative flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-white/10"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-amber-400"
                    strokeDasharray={`${progresso.percentualConquistas}, 100`}
                    strokeWidth="3"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[11px] font-black text-white">{progresso.percentualConquistas}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Busca e Filtro de Status */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined text-slate-400 text-lg absolute left-3 top-1/2 -translate-y-1/2">search</span>
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar conquista por título ou especialidade..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center space-x-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs self-start sm:self-auto">
            {(['TODAS', 'DESBLOQUEADAS', 'PENDENTES'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFiltro(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  statusFiltro === st ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                {st === 'TODAS' ? 'Todas' : st === 'DESBLOQUEADAS' ? 'Desbloqueadas' : 'Em Progresso'}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro por Categorias */}
        <div className="flex space-x-1.5 sm:space-x-2 border-b border-white/10 pb-0 overflow-x-auto no-scrollbar scroll-smooth">
          {categorias.map((cat) => {
            const countCat = cat === 'TODAS' ? conquistas.length : conquistas.filter((c) => c.categoria === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setCategoriaAtiva(cat)}
                className={`px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap -mb-px flex items-center space-x-1.5 ${
                  categoriaAtiva === cat
                    ? 'border-amber-400 text-white bg-white/5 rounded-t-xl'
                    : 'border-transparent text-text-secondary hover:text-white'
                }`}
              >
                <span>{nomesCategorias[cat] || cat}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">{countCat}</span>
              </button>
            );
          })}
        </div>

        {/* Grid de Cards de Conquista */}
        {conquistasFiltradas.length === 0 ? (
          <div className="clean-card rounded-2xl p-8 text-center text-slate-400 text-sm border border-slate-800">
            Nenhuma conquista encontrada com os filtros selecionados.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {conquistasFiltradas.map((c) => {
              const desbloqueada = c.desbloqueada;

              return (
                <div
                  key={c.codigo}
                  className={`clean-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 border transition-all relative overflow-hidden flex flex-col justify-between space-y-3.5 ${
                    desbloqueada
                      ? 'border-amber-400/40 bg-gradient-to-b from-amber-500/10 to-surface-primary/80 shadow-lg shadow-amber-500/10'
                      : 'border-white/10 opacity-80'
                  }`}
                >
                  {/* Badge Tag XP */}
                  <div className="flex justify-between items-start gap-2">
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                        desbloqueada
                          ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/30'
                          : 'bg-white/10 text-text-secondary border border-white/10'
                      }`}
                    >
                      <span className="material-symbols-outlined text-2xl">{c.icone}</span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-black flex items-center space-x-1 shrink-0 ${
                        desbloqueada
                          ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30'
                          : 'bg-white/5 text-text-secondary border border-white/10'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xs">stars</span>
                      <span>+{c.xpRecompensa} XP</span>
                    </span>
                  </div>

                  {/* Título e Descrição */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <h3 className="text-white font-bold text-sm sm:text-base leading-snug">{c.titulo}</h3>
                      {desbloqueada && (
                        <span className="material-symbols-outlined text-emerald-400 text-base shrink-0" title="Desbloqueada!">
                          verified
                        </span>
                      )}
                    </div>
                    <p className="text-text-secondary text-xs leading-relaxed font-medium">{c.descricao}</p>
                  </div>

                  {/* Barra de Progresso Parcial */}
                  <div className="space-y-1.5 pt-2 border-t border-white/5">
                    <div className="flex justify-between items-center text-[11px] font-semibold">
                      <span className="text-text-secondary">
                        {desbloqueada ? 'Concluída!' : `Progresso: ${c.valorAtual.toLocaleString('pt-BR')}/${c.metaValor.toLocaleString('pt-BR')}`}
                      </span>
                      <span className={desbloqueada ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {c.percentual}%
                      </span>
                    </div>

                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          desbloqueada
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                            : 'bg-gradient-to-r from-amber-500 to-amber-300'
                        }`}
                        style={{ width: `${c.percentual}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
