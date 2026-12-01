'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import { apiFetch } from '@/utils/api';
import { PNA_CANONICAL_AREAS, PNA_METRICS } from '@/utils/pnaData';
import { getMasterySummary, MasterySummary, syncProgressWithCloud } from '@/utils/spacedRepetition';

interface Progresso {
  xpTotal: number;
  nivelAtual: number;
  xpProgressoNivel: number;
  xpNecessarioProximo: number;
  percentualNivel: number;
  sequenciaDias: number;
  maiorSequencia: number;
  metaDiariaQuestoes: number;
}

export default function Home() {
  const [progresso, setProgresso] = useState<Progresso | null>(null);
  const [mastery, setMastery] = useState<MasterySummary | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [buscaArea, setBuscaArea] = useState('');
  const [filtroDificuldade, setFiltroDificuldade] = useState<string>('todas');

  useEffect(() => {
    setMastery(getMasterySummary());
    syncProgressWithCloud().then((res) => {
      if (res.ok) setMastery(getMasterySummary());
    });
    apiFetch<Progresso>('/api/progresso')
      .then((data) => setProgresso(data))
      .catch(() => null)
      .finally(() => setCarregando(false));
  }, []);

  const areasFiltradas = PNA_CANONICAL_AREAS.filter((area) =>
    area.nome.toLowerCase().includes(buscaArea.toLowerCase())
  );

  const nivelAtual = progresso?.nivelAtual || 1;
  const xpTotal = progresso?.xpTotal || 0;
  const xpProgresso = progresso?.xpProgressoNivel || 0;
  const xpNecessario = progresso?.xpNecessarioProximo || 100;
  const percentual = progresso?.percentualNivel || 0;

  return (
    <div className="min-h-screen text-slate-100 pb-28 md:pb-20">
      <Navigation />

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 md:px-8 py-4 sm:py-6 md:py-10 space-y-6 sm:space-y-9 animate-fade-in">
        {/* ─── BANNER PRINCIPAL: PADRÃO EDITORIAL MÉDICO DE ALTA PRECISÃO ─ */}
        <section className="rounded-2xl hero-gradient-border p-5 sm:p-9 md:p-11 shadow-2xl relative overflow-hidden">
          {/* Brilho decorativo refinado de fundo */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 sm:gap-8">
            <div className="space-y-3 sm:space-y-3.5 max-w-2xl">
              <div className="inline-flex items-center flex-wrap gap-x-2 gap-y-1 px-2.5 sm:px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-[10px] sm:text-[11px] font-semibold tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>{PNA_METRICS.edicao}</span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-400">Prova Nacional de Acesso</span>
              </div>

              <h1 className="text-xl sm:text-3xl md:text-[2.6rem] font-extrabold tracking-tight text-white leading-[1.2]">
                Treino Médico Baseado em Evidências para a PNA
              </h1>

              <p className="text-slate-400 text-xs sm:text-sm md:text-base leading-relaxed font-normal">
                Repositório oficial com <strong className="text-slate-200 font-semibold">5.073 questões reais e simuladas</strong> categorizadas
                nas <strong className="text-slate-200 font-semibold">17 especialidades</strong> e <strong className="text-slate-200 font-semibold">157 subáreas</strong>,
                com resoluções estruturadas no modelo de 5 secções e tabelas diagnósticas comparativas.
              </p>
            </div>

            {/* Ações Primárias Rápidas */}
            <div className="w-full lg:w-72 flex flex-col gap-2.5 sm:gap-3 shrink-0">
              <Link
                href="/quizzes/rapido"
                className="w-full flex items-center justify-center space-x-2.5 px-5 py-3.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-600/25"
              >
                <span className="material-symbols-outlined text-lg">flash_on</span>
                <span>Quiz Rápido (1 a 1)</span>
              </Link>
              <Link
                href="/quizzes"
                className="w-full flex items-center justify-center space-x-2 px-5 py-3 bg-[#131A2B] hover:bg-[#182239] active:scale-[0.99] text-slate-200 font-medium rounded-xl text-xs sm:text-sm transition-all border border-slate-700/60"
              >
                <span className="material-symbols-outlined text-base">timer</span>
                <span>Treinos & Simulado Oficial</span>
              </Link>
            </div>
          </div>

          {/* Faixa de Métricas Oficiais */}
          <div className="mt-6 pt-5 sm:mt-9 sm:pt-7 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="space-y-0.5 rounded-xl bg-slate-900/50 sm:bg-transparent p-3 sm:p-0 border border-white/5 sm:border-0">
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">Questões Auditadas</span>
              <span className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">5.073</span>
            </div>
            <div className="space-y-0.5 rounded-xl bg-slate-900/50 sm:bg-transparent p-3 sm:p-0 border border-white/5 sm:border-0">
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">Especialidades</span>
              <span className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">17</span>
            </div>
            <div className="space-y-0.5 rounded-xl bg-slate-900/50 sm:bg-transparent p-3 sm:p-0 border border-white/5 sm:border-0">
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">Subáreas Clínicas</span>
              <span className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">157</span>
            </div>
            <div className="space-y-0.5 rounded-xl bg-slate-900/50 sm:bg-transparent p-3 sm:p-0 border border-white/5 sm:border-0">
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">Alternativas Explicadas</span>
              <span className="text-xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">100%</span>
            </div>
          </div>
        </section>

        {/* ─── PAINEL DE DESEMPENHO E REGULARIDADE ────────────────────── */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card Nível & XP */}
          <div className="md:col-span-2 clean-card rounded-2xl p-6 border border-slate-800/90 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-base shadow-sm">
                  {nivelAtual}
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm sm:text-base tracking-tight">Nível {nivelAtual} de Proficiência Clínica</h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {xpTotal.toLocaleString('pt-BR')} pontos de estudo acumulados
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Próximo Nível</span>
                <span className="text-blue-400 font-bold text-xs sm:text-sm">
                  +{(xpNecessario - xpProgresso).toLocaleString('pt-BR')} XP
                </span>
              </div>
            </div>

            {/* Barra de Progresso */}
            <div className="space-y-2">
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${percentual}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-medium text-slate-400">
                <span>{xpProgresso} XP</span>
                <span>{percentual}% concluído</span>
                <span>{xpNecessario} XP</span>
              </div>
            </div>
          </div>

          {/* Sequência de Estudos */}
          <div className="clean-card rounded-2xl p-6 border border-slate-800/90 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Constância Diária</span>
              <span className="material-symbols-outlined text-slate-400 text-lg">calendar_today</span>
            </div>

            <div className="my-2">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{progresso?.sequenciaDias || 0}</span>
                <span className="text-slate-400 text-xs font-medium">dias seguidos</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Recorde registrado: <strong className="text-slate-200">{progresso?.maiorSequencia || 0} dias</strong>
              </p>
            </div>

            <div className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 text-center text-slate-300 text-xs font-medium">
              Mantenha o ciclo resolvendo ao menos 1 questão hoje
            </div>
          </div>
        </section>

        {/* ─── PAINEL DE DOMÍNIO INTELIGENTE (NUVEM + LOCAL) ──────────── */}
        {mastery && (
          <section className="clean-card rounded-2xl p-4 sm:p-6 border border-blue-900/40 bg-gradient-to-br from-[#0F172A]/90 to-[#090D16] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">neurology</span>
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">Domínio Inteligente & Retenção</h2>
                  <p className="text-[11px] text-slate-400">Sincronizado com Firebase · Curva de esquecimento ativa</p>
                </div>
              </div>
              <Link
                href="/quizzes/rapido"
                className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/35 text-blue-300 text-xs font-semibold transition-all self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-sm">flash_on</span>
                <span>Revisar Prioritárias ({mastery.vencidas})</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="rounded-xl bg-purple-950/30 border border-purple-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-purple-300 block">Dominadas</span>
                <span className="text-xl sm:text-2xl font-black text-white">{mastery.dominadas}</span>
              </div>
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-emerald-300 block">Consolidadas</span>
                <span className="text-xl sm:text-2xl font-black text-white">{mastery.consolidadas}</span>
              </div>
              <div className="rounded-xl bg-blue-950/30 border border-blue-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-blue-300 block">Retenção Média</span>
                <span className="text-xl sm:text-2xl font-black text-white">{mastery.retencaoMedia}%</span>
              </div>
              <div className="rounded-xl bg-amber-950/30 border border-amber-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-amber-300 block">Erros Superados</span>
                <span className="text-xl sm:text-2xl font-black text-white">{mastery.errosSuperados}</span>
              </div>
            </div>
          </section>
        )}

        {/* ─── FORMATOS DE TREINO (CARDS EDITORIAL) ──────────────────── */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Formatos de Estudo</h2>
            <p className="text-slate-400 text-xs mt-0.5">Selecione o formato ideal para a sua sessão</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Treino 1 a 1 */}
            <Link
              href="/quizzes/rapido"
              className="clean-card rounded-2xl p-5 sm:p-6 border border-slate-800 hover:border-blue-500/40 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">flash_on</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/40">Foco Imediato</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                  Treino Sequencial (1 a 1)
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Resolução individual com resposta e justificação clínica completa em 5 secções imediatas. Com atalhos de teclado e modo Zen.
                </p>
              </div>
              <div className="pt-4 mt-3 border-t border-slate-800/70 flex items-center justify-between text-xs font-semibold text-blue-400">
                <span>Praticar questões</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </Link>

            {/* Simulado PNA */}
            <Link
              href="/quizzes"
              className="clean-card rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">assignment</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">Cronometrado</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                  Simulado Geral PNA
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  100 questões ponderadas com cronómetro oficial, mapa de navegação de prova, possibilidade de riscar alternativas e resultado cego.
                </p>
              </div>
              <div className="pt-4 mt-3 border-t border-slate-800/70 flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-blue-400">
                <span>Iniciar Simulado</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </Link>

            {/* Caderno de Erros (Spaced Repetition) */}
            <Link
              href="/desempenho#erros"
              className="clean-card rounded-2xl p-6 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">rule</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800/40">Spaced SM-2</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">
                  Caderno de Erros Ativo
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Revisão sistemática de questões erradas agrupadas por motivo (conceito, interpretação, atenção) e reagendadas pelo algoritmo SuperMemo.
                </p>
              </div>
              <div className="pt-4 mt-3 border-t border-slate-800/70 flex items-center justify-between text-xs font-semibold text-amber-400">
                <span>Rever Caderno</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </Link>
          </div>
        </section>

        {/* ─── MAPA DAS 17 ESPECIALIDADES MÉDICAS ────────────────────── */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Especialidades Médicas Oficiais
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-semibold font-mono">
                  17 Áreas · 157 Subáreas
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">
                Distribuição quantitativa e representatividade percentual no banco de 5.073 questões
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined text-slate-400 text-base absolute left-3 top-2.5">search</span>
              <input
                type="text"
                placeholder="Filtrar especialidade..."
                value={buscaArea}
                onChange={(e) => setBuscaArea(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {areasFiltradas.map((area) => (
              <div
                key={area.id}
                className="clean-card rounded-2xl p-5 border border-slate-800/90 flex flex-col justify-between hover:border-blue-500/30 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-center text-slate-300 shrink-0">
                        <span className="material-symbols-outlined text-xl">{area.icon}</span>
                      </div>
                      <h4 className="text-white font-bold text-xs sm:text-sm leading-snug line-clamp-1">{area.nome}</h4>
                    </div>
                    <span className="text-[11px] font-bold text-slate-300 shrink-0 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 font-mono">
                      {area.porcentagem}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span><strong className="text-slate-200">{area.totalQuestoes}</strong> questões</span>
                    <span>{area.totalSubareas} subáreas</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <Link
                    href={`/explorar?areaId=${area.id}`}
                    className="text-[11px] font-medium text-slate-400 hover:text-slate-200 transition-colors flex items-center space-x-1"
                  >
                    <span>Ver subáreas</span>
                    <span className="material-symbols-outlined text-xs">chevron_right</span>
                  </Link>

                  <Link
                    href={`/quizzes?areaId=${area.id}`}
                    className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center space-x-1 px-3 py-1 rounded-lg bg-blue-950/60 border border-blue-900/50 hover:bg-blue-900/40"
                  >
                    <span>Praticar</span>
                    <span className="material-symbols-outlined text-xs">play_arrow</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
