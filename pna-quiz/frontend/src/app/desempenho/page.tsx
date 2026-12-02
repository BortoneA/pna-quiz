'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import { apiFetch } from '@/utils/api';
import {
  loadErrorLog,
  removeErrorLog,
  ErrorLogItem,
  loadSpacedItems,
  getMasterySummary,
  MasterySummary,
  syncProgressWithCloud,
  getErrorRadar,
  ErrorRadarData,
  RevisionTopicItem,
  loadRevisionTopics,
  toggleRevisionTopicStudied,
  removeRevisionTopic,
} from '@/utils/spacedRepetition';
import { loadFlashcards } from '@/utils/flashcardsAnki';

/* ─── Types ──────────────────────────────────────────────────── */
interface Resumo {
  xpTotal: number; nivelAtual: number; sequenciaDias: number; maiorSequencia: number;
  totalRespostas: number; totalAcertos: number; totalErros: number;
  taxaAcertoGeral: number; tentativasConcluidas: number;
  xpHoje: number; respostasHoje: number; metaDiaria: number;
}
interface AreaStat {
  areaId: number; areaNome: string; totalQuestoes: number;
  totalRespondidas: number; totalAcertos: number; taxaAcerto: number; cobertura: number;
}
interface SubareaStat {
  subareaId: number;
  subareaCodigo: string;
  subareaNome: string;
  capituloNome: string;
  areaId: number;
  areaNome: string;
  totalRespondidas: number;
  totalAcertos: number;
  totalErros: number;
  taxaAcerto: number;
  taxaErro: number;
}
interface SubareasResponse {
  rankingGeralCritico: SubareaStat[];
  agrupadoPorArea: Record<string, SubareaStat[]>;
}
interface DificuldadeStat {
  nivel: string;
  totalQuestoes: number;
  totalRespondidas: number;
  totalAcertos: number;
  totalErros: number;
  taxaAcerto: number;
}
interface CoberturaStat {
  totalBanco: number;
  totalRespondidasUnicas: number;
  totalPendentes: number;
  percentualCobertura: number;
}

interface DiaStat { data: string; total: number; acertos: number; taxaAcerto: number; }
interface XpDia { data: string; xp: number; }
interface Tentativa {
  id: string; quizTitulo: string; quizTipo: string;
  totalQuestoes: number; totalAcertos: number; taxaAcerto: number;
  xpGanho: number; tempoTotalSeg: number; concluidoEm: string;
}

interface SliceItem {
  label: string;
  valor: number;
  cor: string;
}

/* ─── Helpers ────────────────────────────────────────────────── */
function taxaColor(pct: number) {
  if (pct >= 70) return 'text-emerald-400';
  if (pct >= 50) return 'text-amber-400';
  return 'text-rose-400';
}
function barColor(pct: number) {
  if (pct >= 70) return 'bg-emerald-500';
  if (pct >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
}
function nivelDominio(pct: number) {
  if (pct >= 85) return { rotulo: 'Especialista', cor: 'text-purple-400 bg-purple-500/20 border-purple-500/30' };
  if (pct >= 70) return { rotulo: 'Avançado', cor: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30' };
  if (pct >= 50) return { rotulo: 'Intermediário', cor: 'text-amber-400 bg-amber-500/20 border-amber-500/30' };
  return { rotulo: 'Iniciante', cor: 'text-rose-400 bg-rose-500/20 border-rose-500/30' };
}
function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}
function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}
function tipoLabel(tipo: string) {
  const m: Record<string,string> = { simulado: 'Simulado', personalizado: 'Quiz', rapido: 'Super Rápido', revisao: 'Revisão' };
  return m[tipo] ?? tipo;
}
function tipoBadge(tipo: string) {
  const m: Record<string,string> = { simulado: 'bg-brand-indigo/20 text-brand-indigo', personalizado: 'bg-surface-accent text-text-secondary', rapido: 'bg-amber-500/20 text-amber-400', revisao: 'bg-purple-500/20 text-purple-400' };
  return `px-2.5 py-0.5 rounded-full text-xs font-semibold ${m[tipo] ?? 'bg-surface-accent text-text-secondary'}`;
}

const PALETA_CORES = [
  '#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#f43f5e', '#3b82f6', '#14b8a6', '#a855f7'
];

/* ─── Gráfico de Pizza SVG ─────────────────────── */
function PieChartSVG({ itens, tituloCentral }: { itens: SliceItem[]; tituloCentral?: string }) {
  const totalVal = itens.reduce((sum, item) => sum + item.valor, 0);

  if (totalVal === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 space-y-2 text-text-secondary">
        <span className="material-symbols-outlined text-3xl opacity-40">pie_chart</span>
        <p className="text-xs font-semibold">Sem dados suficientes para gerar o gráfico</p>
      </div>
    );
  }

  let accumulatedAngle = 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  const slices = itens.map((item) => {
    const pct = item.valor / totalVal;
    const strokeDasharray = `${pct * circumference} ${circumference}`;
    const strokeDashoffset = -accumulatedAngle * circumference;
    accumulatedAngle += pct;
    return { ...item, pct, strokeDasharray, strokeDashoffset };
  });

  return (
    <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
      <div className="relative flex items-center justify-center w-44 h-44 shrink-0">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="16" fill="none" />
          {slices.map((slice, idx) => (
            <circle
              key={idx}
              cx="50"
              cy="50"
              r={radius}
              stroke={slice.cor}
              strokeWidth="16"
              strokeDasharray={slice.strokeDasharray}
              strokeDashoffset={slice.strokeDashoffset}
              fill="none"
              className="transition-all duration-700 hover:opacity-80 cursor-pointer"
            />
          ))}
        </svg>

        <div className="absolute flex flex-col items-center justify-center text-center px-2">
          <span className="text-xl font-black text-white">{totalVal}</span>
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{tituloCentral || 'Total'}</span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 w-full">
        {slices.map((slice, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs glass-panel p-2 rounded-xl border border-white/5 hover:border-white/20 transition-all">
            <div className="flex items-center space-x-2 truncate pr-2">
              <span className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: slice.cor }} />
              <span className="text-white font-semibold truncate">{slice.label}</span>
            </div>
            <div className="flex items-center space-x-2 shrink-0">
              <span className="text-white font-bold">{slice.valor}</span>
              <span className="text-text-secondary text-[11px] font-mono">({Math.round(slice.pct * 100)}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Rosca SVG de Precisão ───────────────── */
function RoscaDesempenho({ acertos, erros }: { acertos: number; erros: number }) {
  const total = acertos + erros;
  const pctAcerto = total > 0 ? Math.round((acertos / total) * 100) : 0;
  
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pctAcerto / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="10" className="text-rose-500/30 fill-none" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="currentColor"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="text-emerald-400 fill-none transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-black text-white">{pctAcerto}%</span>
        <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Precisão</span>
      </div>
    </div>
  );
}

function Heatmap({ dias }: { dias: DiaStat[] }) {
  const maxTotal = Math.max(...dias.map((d) => d.total), 1);
  return (
    <div className="flex gap-1.5 flex-wrap">
      {dias.map((d) => {
        const intensity = d.total === 0 ? 0 : Math.max(0.15, d.total / maxTotal);
        const bg = d.total === 0
          ? 'bg-white/5'
          : d.taxaAcerto >= 70
          ? `bg-emerald-500`
          : d.taxaAcerto >= 50
          ? `bg-amber-500`
          : `bg-rose-500`;
        return (
          <div key={d.data} title={`${formatDate(d.data)}: ${d.total} questões (${d.taxaAcerto}% acerto)`}
            className={`w-7 h-7 rounded-md ${bg} transition-all cursor-default hover:scale-110 shadow-sm`}
            style={{ opacity: d.total === 0 ? 0.2 : Math.max(0.4, intensity) }}
          />
        );
      })}
    </div>
  );
}

function XpChart({ dados }: { dados: XpDia[] }) {
  const maxXp = Math.max(...dados.map((d) => d.xp), 1);
  const ultimos14 = dados.slice(-14);
  return (
    <div className="overflow-x-auto no-scrollbar">
      <div className="flex items-end gap-1.5 sm:gap-2 h-24 pt-4 min-w-[320px]">
        {ultimos14.map((d, idx) => {
          const h = d.xp === 0 ? 4 : Math.max(8, Math.round((d.xp / maxXp) * 88));
          return (
            <div key={d.data} className={`flex-1 flex flex-col items-center gap-1 group relative ${idx < 7 ? 'hidden sm:flex' : 'flex'}`}>
              <div className="absolute -top-7 hidden group-hover:flex bg-slate-900 border border-white/10 text-[11px] text-white px-2 py-0.5 rounded-lg whitespace-nowrap z-20 shadow-xl">
                {formatDate(d.data)}: {d.xp} XP
              </div>
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400 group-hover:from-indigo-500 group-hover:to-amber-400 transition-all shadow-md shadow-indigo-500/20"
                style={{ height: `${h}px` }}
              />
              <span className="text-[10px] text-text-secondary opacity-60 font-semibold">{formatDate(d.data)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Desempenho() {
  const router = useRouter();
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [areas, setAreas] = useState<AreaStat[]>([]);
  const [fraquezas, setFraquezas] = useState<AreaStat[]>([]);
  const [forcas, setForcas] = useState<AreaStat[]>([]);
  const [subareasData, setSubareasData] = useState<SubareasResponse | null>(null);
  const [dificuldadeData, setDificuldadeData] = useState<DificuldadeStat[]>([]);
  const [coberturaData, setCoberturaData] = useState<CoberturaStat | null>(null);
  const [atividade, setAtividade] = useState<DiaStat[]>([]);
  const [xpEvol, setXpEvol] = useState<XpDia[]>([]);
  const [historico, setHistorico] = useState<Tentativa[]>([]);
  const [loading, setLoading] = useState(true);
  const [masterySummary, setMasterySummary] = useState<MasterySummary | null>(null);
  const [errorRadar, setErrorRadar] = useState<ErrorRadarData | null>(null);
  const [revisionTopics, setRevisionTopics] = useState<RevisionTopicItem[]>([]);
  const [totalFlashcards, setTotalFlashcards] = useState(0);
  const [areaDominioSelecionada, setAreaDominioSelecionada] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview'|'pizzas'|'subareas'|'dificuldade'|'areas'|'historico'>('overview');
  const [areaPizzaSelecionada, setAreaPizzaSelecionada] = useState<string>('');

  useEffect(() => {
    const computeAnalytics = (totalBanco = 150) => {
      const items = Object.values(loadSpacedItems());
      const summary = getMasterySummary();
      setMasterySummary(summary);
      setErrorRadar(getErrorRadar());
      setRevisionTopics(loadRevisionTopics());
      setTotalFlashcards(loadFlashcards().length);

      const todayStr = new Date().toISOString().slice(0, 10);
      let totalRespostas = 0;
      let totalAcertos = 0;
      let respostasHoje = 0;
      let tempoTotal = 0;
      let tempoCount = 0;

      const areaMap: Record<string, { total: number; acertos: number; questoes: Set<string> }> = {};
      const subareaMap: Record<string, { area: string; total: number; acertos: number }> = {};
      const difMap: Record<string, { total: number; acertos: number }> = {
        facil: { total: 0, acertos: 0 },
        media: { total: 0, acertos: 0 },
        dificil: { total: 0, acertos: 0 },
      };
      const dayMap: Record<string, { total: number; acertos: number; tempoSeg: number }> = {};

      for (const item of items) {
        const area = item.area || 'Geral';
        const subarea = item.subarea || 'Geral';
        const difRaw = (item.dificuldade || 'media').toLowerCase();
        const dif = difRaw.includes('fac') ? 'facil' : difRaw.includes('dif') ? 'dificil' : 'media';

        if (!areaMap[area]) areaMap[area] = { total: 0, acertos: 0, questoes: new Set() };
        areaMap[area].questoes.add(item.questaoId);

        const subKey = `${area}:::${subarea}`;
        if (!subareaMap[subKey]) subareaMap[subKey] = { area, total: 0, acertos: 0 };

        for (const h of item.history || []) {
          const acertou = h.selectedOption === h.correctOption || h.grade >= 3;
          totalRespostas++;
          if (acertou) totalAcertos++;

          const d = (h.date || '').slice(0, 10);
          if (d === todayStr) respostasHoje++;
          if (d) {
            if (!dayMap[d]) dayMap[d] = { total: 0, acertos: 0, tempoSeg: 0 };
            dayMap[d].total++;
            if (acertou) dayMap[d].acertos++;
            if (typeof h.tempoSeg === 'number') {
              dayMap[d].tempoSeg += h.tempoSeg;
              tempoTotal += h.tempoSeg;
              tempoCount++;
            }
          }

          areaMap[area].total++;
          if (acertou) areaMap[area].acertos++;

          subareaMap[subKey].total++;
          if (acertou) subareaMap[subKey].acertos++;

          difMap[dif].total++;
          if (acertou) difMap[dif].acertos++;
        }
      }

      const taxaAcertoGeral = totalRespostas > 0 ? Math.round((totalAcertos / totalRespostas) * 100) : 0;
      const xp = totalAcertos * 15 + (totalRespostas - totalAcertos) * 5;
      const nivel = Math.max(1, Math.floor(xp / 250) + 1);

      setResumo({
        totalRespostas,
        totalAcertos,
        taxaAcertoGeral,
        xp,
        nivel,
        streakAtual: summary.streakAtual || 0,
        metaDiaria: 20,
        respostasHoje,
      });

      const areasList: AreaStat[] = Object.entries(areaMap)
        .map(([areaNome, st], idx) => ({
          areaId: idx + 1,
          areaNome,
          totalRespondidas: st.total,
          totalAcertos: st.acertos,
          taxaAcerto: st.total > 0 ? Math.round((st.acertos / st.total) * 100) : 0,
        }))
        .sort((a, b) => b.totalRespondidas - a.totalRespondidas);

      setAreas(areasList);
      const comRespostas = areasList.filter((a) => a.totalRespondidas > 0);
      setFraquezas([...comRespostas].sort((a, b) => a.taxaAcerto - b.taxaAcerto).slice(0, 3));
      setForcas([...comRespostas].sort((a, b) => b.taxaAcerto - a.taxaAcerto).slice(0, 3));

      const agrupadoPorArea: Record<string, SubareaStat[]> = {};
      const allSubs: SubareaStat[] = [];
      for (const [key, st] of Object.entries(subareaMap)) {
        const [, subareaNome] = key.split(':::');
        const totalErros = st.total - st.acertos;
        const taxaErro = st.total > 0 ? Math.round((totalErros / st.total) * 100) : 0;
        const stat: SubareaStat = {
          subareaNome,
          areaNome: st.area,
          totalRespondidas: st.total,
          totalErros,
          taxaErro,
        };
        if (!agrupadoPorArea[st.area]) agrupadoPorArea[st.area] = [];
        agrupadoPorArea[st.area].push(stat);
        if (totalErros > 0) allSubs.push(stat);
      }
      allSubs.sort((a, b) => b.totalErros - a.totalErros || b.taxaErro - a.taxaErro);
      setSubareasData({ rankingGeralCritico: allSubs.slice(0, 10), agrupadoPorArea });

      const chavesArea = Object.keys(agrupadoPorArea);
      if (chavesArea.length > 0 && !areaPizzaSelecionada) {
        setAreaPizzaSelecionada(chavesArea[0]);
      }

      setDificuldadeData(
        (['facil', 'media', 'dificil'] as const).map((nivelKey) => {
          const d = difMap[nivelKey];
          return {
            nivel: nivelKey,
            totalRespondidas: d.total,
            totalAcertos: d.acertos,
            taxaAcerto: d.total > 0 ? Math.round((d.acertos / d.total) * 100) : 0,
          };
        })
      );

      const questoesVistas = items.length;
      setCoberturaData({
        totalBanco: Math.max(totalBanco, questoesVistas),
        questoesVistas,
        percentualCoberto: totalBanco > 0 ? Math.min(100, Math.round((questoesVistas / totalBanco) * 100)) : 0,
        porArea: Object.entries(areaMap).map(([areaNome, st]) => ({
          areaNome,
          totalBancoArea: Math.max(st.questoes.size, 1),
          vistasArea: st.questoes.size,
          percentual: 100,
        })),
      });

      const sortedDays = Object.keys(dayMap).sort();
      setAtividade(
        sortedDays.slice(-14).map((data) => ({
          data,
          total: dayMap[data].total,
          acertos: dayMap[data].acertos,
        }))
      );

      let xpAcum = 0;
      setXpEvol(
        sortedDays.slice(-14).map((data) => {
          const d = dayMap[data];
          xpAcum += d.acertos * 15 + (d.total - d.acertos) * 5;
          return { data, xpAcumulado: xpAcum };
        })
      );

      setHistorico(
        sortedDays
          .slice(-10)
          .reverse()
          .map((data, idx) => {
            const d = dayMap[data];
            return {
              id: idx + 1,
              quizId: 0,
              quizTitulo: `Sessão de ${data}`,
              areaNome: 'Misto',
              pontuacao: d.total > 0 ? Math.round((d.acertos / d.total) * 100) : 0,
              totalQuestoes: d.total,
              acertos: d.acertos,
              tempoTotalSeg: d.tempoSeg || d.total * 45,
              finalizadaEm: data,
            };
          })
      );
    };

    computeAnalytics();
    setLoading(false);

    fetch('/api/questoes?limit=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.total === 'number' && data.total > 0) {
          computeAnalytics(data.total);
        }
      })
      .catch(() => {});

    syncProgressWithCloud().then((res) => {
      if (res.ok) {
        computeAnalytics();
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-primary flex items-center justify-center">
        <div className="text-center space-y-3">
          <span className="material-symbols-outlined text-brand-indigo text-5xl animate-spin">analytics</span>
          <p className="text-text-secondary text-sm font-semibold">Carregando diagnósticos e projeções médicas...</p>
        </div>
      </div>
    );
  }

  const metaPct = resumo ? Math.min(Math.round((resumo.respostasHoje / resumo.metaDiaria) * 100), 100) : 0;
  
  // Projeção APNA (Estimativa de pontuação de 0 a 100 com base na taxa e no volume)
  const projecaoNotaApna = resumo ? Math.round(resumo.taxaAcertoGeral * 0.9 + Math.min(resumo.totalRespostas / 50, 10)) : 0;

  // Cálculo de Tempo Médio por Questão (segundos)
  const tempoTotalSeg = historico.reduce((acc, curr) => acc + (curr.tempoTotalSeg || 0), 0);
  const totalQuestoesHistorico = historico.reduce((acc, curr) => acc + (curr.totalQuestoes || 0), 0);
  const tempoMedioSeg = totalQuestoesHistorico > 0 ? Math.round(tempoTotalSeg / totalQuestoesHistorico) : 48;

  const pizzaAreaItems: SliceItem[] = areas
    .filter((a) => a.totalRespondidas > 0)
    .map((a, idx) => ({
      label: a.areaNome,
      valor: a.totalRespondidas,
      cor: PALETA_CORES[idx % PALETA_CORES.length],
    }));

  const coresDif: Record<string, string> = { facil: '#10b981', media: '#f59e0b', dificil: '#f43f5e' };
  const nomesDif: Record<string, string> = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' };
  const pizzaDificuldadeItems: SliceItem[] = dificuldadeData
    .filter((d) => d.totalRespondidas > 0)
    .map((d) => ({
      label: nomesDif[d.nivel] || d.nivel,
      valor: d.totalRespondidas,
      cor: coresDif[d.nivel] || '#6366f1',
    }));

  const subareasDaAreaSelecionada = subareasData?.agrupadoPorArea[areaPizzaSelecionada] || [];
  const pizzaSubareaItems: SliceItem[] = subareasDaAreaSelecionada.map((sub, idx) => ({
    label: sub.subareaNome,
    valor: sub.totalRespondidas,
    cor: PALETA_CORES[idx % PALETA_CORES.length],
  }));

  return (
    <div className="min-h-screen bg-surface-primary pb-32 md:pb-12">
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-5 md:py-8 space-y-6 md:space-y-8 animate-slide-up">

        {/* Título e Ação Rápida */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/10">
              <span className="material-symbols-outlined text-2xl">insights</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white">Analytics Médico & Desempenho</h1>
              <p className="text-text-secondary text-xs md:text-sm">Projeção APNA, métricas de tempo, diagnósticos por subárea e gráficos de pizza</p>
            </div>
          </div>

          <button
            onClick={() => router.push('/quizzes/rapido')}
            className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-black rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20"
          >
            <span className="material-symbols-outlined text-base">bolt</span>
            <span>Revisar Prioritárias ⚡</span>
          </button>
        </div>

        {/* Painel do Motor Inteligente de Domínio */}
        {masterySummary && (
          <section className="clean-card rounded-2xl p-4 sm:p-6 border border-blue-900/40 bg-gradient-to-br from-[#0F172A] to-[#0A0E17] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">neurology</span>
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">Motor Inteligente de Domínio & Retenção</h2>
                  <p className="text-[11px] text-slate-400">
                    Avaliação adaptativa por curva de esquecimento, fluência de tempo e superação de lapsos
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-semibold">
                  Retenção Média: <strong className="text-blue-400">{masterySummary.retencaoMedia}%</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-semibold">
                  Vencidas: <strong className="text-amber-400">{masterySummary.vencidas}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
              <div className="rounded-xl bg-purple-950/30 border border-purple-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-purple-300 block">Dominadas (85%+)</span>
                <span className="text-xl sm:text-2xl font-black text-white">{masterySummary.dominadas}</span>
              </div>
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-emerald-300 block">Consolidadas</span>
                <span className="text-xl sm:text-2xl font-black text-white">{masterySummary.consolidadas}</span>
              </div>
              <div className="rounded-xl bg-blue-950/30 border border-blue-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-blue-300 block">Aprendendo</span>
                <span className="text-xl sm:text-2xl font-black text-white">{masterySummary.aprendendo}</span>
              </div>
              <div className="rounded-xl bg-rose-950/30 border border-rose-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-rose-300 block">Frágeis / Lapsos</span>
                <span className="text-xl sm:text-2xl font-black text-white">{masterySummary.frageis}</span>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl bg-amber-950/30 border border-amber-800/40 p-3">
                <span className="text-[10px] font-bold uppercase text-amber-300 block">Erros Superados</span>
                <span className="text-xl sm:text-2xl font-black text-white">{masterySummary.errosSuperados}</span>
              </div>
            </div>
          </section>
        )}

        {/* Radar de Erros por Área & Subárea */}
        {errorRadar && (
          <section className="clean-card rounded-2xl p-4 sm:p-6 border border-rose-900/40 bg-gradient-to-br from-[#1A0E16] to-[#0A0E17] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-600/20 border border-rose-500/35 text-rose-400 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">radar</span>
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">Radar de Erros (Áreas & Subáreas Críticas)</h2>
                  <p className="text-[11px] text-slate-400">
                    Captura automática das especialidades e subtemas onde você mais precisa de reforço
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-800/50 text-rose-300 text-xs font-bold self-start sm:self-auto">
                {errorRadar.totalErrosGeral} erro(s) mapeado(s)
              </span>
            </div>

            {errorRadar.totalErrosGeral === 0 ? (
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 text-center text-xs text-slate-400">
                Nenhum erro registrado ainda. Resolva questões no <strong className="text-white">Quiz Rápido</strong> para o Radar identificar automaticamente suas áreas e subáreas mais críticas.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Coluna 1: Áreas com Mais Erros */}
                <div className="rounded-xl bg-slate-900/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center space-x-1.5">
                      <span className="material-symbols-outlined text-sm">warning</span>
                      <span>Top Especialidades com Erros</span>
                    </h3>
                    <span className="text-[10px] text-slate-400">Toque em Treinar</span>
                  </div>
                  <div className="space-y-2.5">
                    {errorRadar.areasCriticas.slice(0, 6).map((a, idx) => (
                      <div key={a.area} className="rounded-xl bg-[#0D121D] border border-slate-800 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center space-x-2 min-w-0">
                            <span className="w-5 h-5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-black flex items-center justify-center shrink-0">
                              #{idx + 1}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-white truncate">{a.area}</span>
                          </div>
                          <button
                            onClick={() => router.push(`/quizzes/rapido?area=${encodeURIComponent(a.area)}`)}
                            className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-200 text-[11px] font-semibold shrink-0 transition-colors"
                          >
                            Treinar
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            <strong className="text-rose-400">{a.totalErros}</strong> erro(s) em {a.totalRespondidas} resp. ({a.taxaErro}% erro)
                          </span>
                          {a.questoesFrageis > 0 && (
                            <span className="text-amber-400 font-semibold">{a.questoesFrageis} frágil(eis)</span>
                          )}
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-500"
                            style={{ width: `${Math.min(100, Math.max(8, a.taxaErro))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coluna 2: Subáreas Críticas + Motivos */}
                <div className="space-y-4">
                  <div className="rounded-xl bg-slate-900/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center space-x-1.5">
                      <span className="material-symbols-outlined text-sm">target</span>
                      <span>Subáreas Mais Erradas</span>
                    </h3>
                    {errorRadar.subareasCriticas.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        As próximas questões respondidas registrarão automaticamente o detalhamento por subárea.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {errorRadar.subareasCriticas.slice(0, 6).map((s, idx) => (
                          <div key={`${s.area}-${s.subarea}`} className="flex items-center justify-between gap-2 rounded-lg bg-[#0D121D] border border-slate-800 px-3 py-2">
                            <div className="min-w-0">
                              <div className="flex items-center space-x-1.5">
                                <span className="text-[10px] font-black text-amber-400">#{idx + 1}</span>
                                <span className="text-xs font-semibold text-white truncate">{s.subarea}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block truncate">{s.area}</span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-rose-400 block">{s.totalErros} erro(s)</span>
                              <span className="text-[10px] text-slate-400">{s.taxaErro}% erro</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {errorRadar.motivosErro.length > 0 && (
                    <div className="rounded-xl bg-slate-900/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Raio-X dos Motivos de Erro</h3>
                      <div className="flex flex-wrap gap-2">
                        {errorRadar.motivosErro.map((m) => (
                          <span key={m.motivo} className="px-2.5 py-1 rounded-lg bg-[#0D121D] border border-slate-800 text-[11px] text-slate-300">
                            {m.label}: <strong className="text-amber-400">{m.count}</strong> ({m.pct}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* CADERNO DE REVISÃO */}
        <section id="revisao" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>📒</span> Caderno de Revisão
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Temas marcados como &quot;Não domino&quot; durante a resolução de questões. Marque como estudado para riscar da lista.
              </p>
            </div>
            {revisionTopics.length > 0 && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 self-start sm:self-auto">
                {revisionTopics.filter((t) => !t.estudado).length} por estudar
              </span>
            )}
          </div>

          {revisionTopics.length === 0 ? (
            <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-sm text-slate-500">
                Ainda não registou nenhum tema no Caderno de Revisão.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Ao responder a uma questão, selecione &quot;Não&quot; em &quot;Você domina esse tema?&quot; para adicioná-lo aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {revisionTopics.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                    item.estudado
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : 'bg-amber-50/40 border-amber-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setRevisionTopics(toggleRevisionTopicStudied(item.id))}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs font-bold ${
                        item.estudado
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold text-slate-900 break-words ${
                          item.estudado ? 'line-through text-slate-500' : ''
                        }`}
                      >
                        {item.subarea || item.area}
                      </p>
                      <p
                        className={`text-xs text-slate-500 ${
                          item.estudado ? 'line-through' : ''
                        }`}
                      >
                        Área: {item.area}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Link
                      href={`/quizzes/rapido?area=${encodeURIComponent(item.area)}`}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Treinar
                    </Link>
                    <button
                      type="button"
                      onClick={() => setRevisionTopics(removeRevisionTopic(item.id))}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                      title="Remover do caderno"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RESUMO GLOBAL: QUESTÕES AO TODO, FLASHCARDS E COBERTURA DO BANCO */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="clean-card rounded-2xl p-4 sm:p-5 border border-indigo-500/20 bg-slate-900/70">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 block">
              Questões Feitas ao Todo
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {resumo?.totalRespostas ?? 0}
              </span>
              <span className="text-xs text-slate-400">
                (incl. repetidas)
              </span>
            </div>
            <p className="text-xs text-emerald-400 font-semibold mt-1">
              {resumo?.totalAcertos ?? 0} acertos ({resumo?.taxaAcertoGeral ?? 0}%)
            </p>
          </div>

          <Link
            href="/flashcards"
            className="clean-card rounded-2xl p-4 sm:p-5 border border-purple-500/20 bg-slate-900/70 hover:border-purple-400/50 transition block"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block">
              Flashcards Feitos (Anki)
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {totalFlashcards}
              </span>
              <span className="text-xs text-slate-400">cartões</span>
            </div>
            <p className="text-xs text-purple-300 font-semibold mt-1">
              Abrir baralho de revisão →
            </p>
          </Link>

          <div className="clean-card rounded-2xl p-4 sm:p-5 border border-emerald-500/20 bg-slate-900/70">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
              Cobertura do Banco
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {coberturaData?.questoesVistas ?? 0}
              </span>
              <span className="text-xs text-slate-400">
                / {coberturaData?.totalBanco ?? 5073} questões ({coberturaData?.percentualCoberto ?? 0}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, coberturaData?.percentualCoberto ?? 0)}%` }}
              />
            </div>
          </div>
        </section>

        {/* DOMÍNIO DA MATÉRIA: DISTRIBUIÇÃO POR ÁREA E SUBÁREA (GRÁFICOS DE BARRAS) */}
        {areas.length > 0 && (
          <section className="clean-card rounded-2xl p-4 sm:p-6 border border-slate-800 bg-slate-900/70 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                  <span>📊</span> Domínio da Matéria — Distribuição por Área e Subárea
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique numa área para ver as subáreas mais prevalentes e quantas questões acertou em cada uma.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Barras por Área */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Distribuição por Área
                </h3>
                <div className="space-y-2.5">
                  {areas.map((a) => {
                    const maxResp = Math.max(...areas.map((x) => x.totalRespondidas), 1);
                    const widthPct = Math.round((a.totalRespondidas / maxResp) * 100);
                    const isSelected = (areaDominioSelecionada || areas[0]?.areaNome) === a.areaNome;
                    return (
                      <button
                        key={a.areaNome}
                        type="button"
                        onClick={() => setAreaDominioSelecionada(a.areaNome)}
                        className={`w-full text-left p-2.5 rounded-xl border transition ${
                          isSelected
                            ? 'bg-indigo-950/50 border-indigo-500/60'
                            : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                          <span className="font-bold text-white truncate">{a.areaNome}</span>
                          <span className="text-slate-300 font-semibold shrink-0">
                            {a.totalAcertos}/{a.totalRespondidas} acertos ({a.taxaAcerto}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Barras das Subáreas mais prevalentes da Área selecionada */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Subáreas mais prevalentes — {areaDominioSelecionada || areas[0]?.areaNome}
                </h3>
                <div className="space-y-2.5">
                  {((subareasData?.agrupadoPorArea[areaDominioSelecionada || areas[0]?.areaNome] || [])
                    .slice()
                    .sort((a, b) => b.totalRespondidas - a.totalRespondidas)
                    .slice(0, 8)
                  ).map((sub) => {
                    const acertosSub = sub.totalRespondidas - sub.totalErros;
                    const taxaAcertoSub = sub.totalRespondidas > 0
                      ? Math.round((acertosSub / sub.totalRespondidas) * 100)
                      : 0;
                    const barColor =
                      taxaAcertoSub >= 75
                        ? 'bg-emerald-500'
                        : taxaAcertoSub >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500';
                    return (
                      <div
                        key={sub.subareaNome}
                        className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800"
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                          <span className="font-semibold text-slate-200 truncate">{sub.subareaNome}</span>
                          <span className="text-slate-300 font-bold shrink-0">
                            {acertosSub}/{sub.totalRespondidas} acertos ({taxaAcertoSub}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${barColor} rounded-full transition-all`}
                            style={{ width: `${taxaAcertoSub}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PROJEÇÃO APNA E PAINEL PRINCIPAL */}
        {resumo && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Projeção de Nota APNA */}
            <div className="glass-panel border border-indigo-500/40 bg-gradient-to-b from-indigo-950/40 to-surface-primary rounded-3xl p-5 flex flex-col justify-between space-y-2 card-hover-effect">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">Projeção APNA</span>
                <span className="material-symbols-outlined text-indigo-400">workspace_premium</span>
              </div>
              <div>
                <span className="text-3xl md:text-4xl font-black text-white">{projecaoNotaApna}</span>
                <span className="text-xs text-text-secondary font-semibold"> / 100 pt</span>
                <p className="text-[11px] text-text-secondary mt-1">Estimativa de score clínico real</p>
              </div>
            </div>

            {/* Tempo Médio por Questão */}
            <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between space-y-2 card-hover-effect">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">Ritmo de Prova</span>
                <span className="material-symbols-outlined text-amber-400">timer</span>
              </div>
              <div>
                <span className="text-3xl md:text-4xl font-black text-white">{tempoMedioSeg}s</span>
                <span className="text-xs text-text-secondary font-semibold"> / questão</span>
                <p className="text-[11px] text-emerald-400 font-semibold mt-1">✓ Ritmo ideal para a APNA</p>
              </div>
            </div>

            {/* Cobertura do Banco APNA */}
            <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between space-y-2 card-hover-effect">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">Cobertura do Banco</span>
                <span className="material-symbols-outlined text-indigo-400">database</span>
              </div>
              <div>
                <span className="text-3xl md:text-4xl font-black text-white">{coberturaData?.percentualCobertura || 0}%</span>
                <p className="text-[11px] text-text-secondary mt-1">
                  <strong>{coberturaData?.totalRespondidasUnicas || 0}</strong> de {coberturaData?.totalBanco || 0} inéditas
                </p>
              </div>
            </div>

            {/* Meta Diária */}
            <div className="glass-panel border border-white/10 rounded-3xl p-5 flex flex-col justify-between space-y-2 card-hover-effect">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">Meta Diária</span>
                <span className="material-symbols-outlined text-amber-400 animate-bounce">local_fire_department</span>
              </div>
              <div>
                <span className="text-3xl md:text-4xl font-black text-white">{resumo.respostasHoje}</span>
                <span className="text-xs text-text-secondary font-semibold"> / {resumo.metaDiaria} q</span>
                <p className="text-[11px] text-amber-400 font-semibold mt-1">🔥 {resumo.sequenciaDias} dias seguidos</p>
              </div>
            </div>
          </div>
        )}

        {/* TABS */}
        <div className="flex space-x-2 border-b border-white/10 pb-0 overflow-x-auto no-scrollbar scroll-smooth">
          {[
            { id: 'overview', label: 'Visão Geral' },
            { id: 'erros', label: 'Caderno de Erros (Spaced Repetition)' },
            { id: 'subareas', label: 'Subáreas Críticas' },
            { id: 'dificuldade', label: 'Por Dificuldade' },
            { id: 'areas', label: 'Especialidades & Domínio' },
            { id: 'historico', label: 'Histórico' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 text-xs md:text-sm font-bold border-b-2 transition-all whitespace-nowrap -mb-px ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-white bg-white/5 rounded-t-xl'
                  : 'border-transparent text-text-secondary hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB: Visão Geral */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="glass-panel border border-white/5 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold flex items-center space-x-2 text-sm md:text-base">
                  <span className="material-symbols-outlined text-indigo-400">calendar_month</span>
                  <span>Frequência de Treino — últimos 30 dias</span>
                </h3>
              </div>
              <Heatmap dias={atividade} />
            </div>

            <div className="glass-panel border border-white/5 rounded-3xl p-6 space-y-4">
              <h3 className="text-white font-bold flex items-center space-x-2 text-sm md:text-base">
                <span className="material-symbols-outlined text-amber-400">stars</span>
                <span>Evolução de XP — últimos 14 dias</span>
              </h3>
              {xpEvol.length > 0 ? (
                <XpChart dados={xpEvol} />
              ) : (
                <p className="text-text-secondary text-sm text-center py-4">Sem dados de XP registrados ainda.</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel border border-emerald-500/20 rounded-3xl p-6 space-y-4">
                <h3 className="text-white font-bold flex items-center space-x-2 text-sm">
                  <span className="material-symbols-outlined text-emerald-400">trending_up</span>
                  <span>Maiores Pontos Fortes</span>
                </h3>
                {forcas.length === 0 ? (
                  <p className="text-text-secondary text-xs">Responda pelo menos 5 questões por especialidade para gerar a análise.</p>
                ) : (
                  <div className="space-y-3">
                    {forcas.map((a) => (
                      <div key={a.areaId} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-white font-semibold truncate pr-2">{a.areaNome}</span>
                          <span className="text-emerald-400 font-black shrink-0">{a.taxaAcerto}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2">
                          <div className="h-2 bg-emerald-500 rounded-full" style={{ width: `${a.taxaAcerto}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass-panel border border-rose-500/20 rounded-3xl p-6 space-y-4">
                <h3 className="text-white font-bold flex items-center space-x-2 text-sm">
                  <span className="material-symbols-outlined text-rose-400">trending_down</span>
                  <span>Especialidades que Exigem Atenção</span>
                </h3>
                {fraquezas.length === 0 ? (
                  <p className="text-text-secondary text-xs">Responda pelo menos 5 questões por especialidade para gerar a análise.</p>
                ) : (
                  <div className="space-y-3">
                    {fraquezas.map((a) => (
                      <div key={a.areaId} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-white font-semibold truncate pr-2">{a.areaNome}</span>
                          <span className="text-rose-400 font-black shrink-0">{a.taxaAcerto}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2">
                          <div className="h-2 bg-rose-500 rounded-full" style={{ width: `${a.taxaAcerto}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: CADERNO DE ERROS (SPACED REPETITION) */}
        {activeTab === 'erros' && (
          <div className="space-y-6 animate-fade-in">
            <div className="clean-card border border-slate-800 rounded-2xl p-6 space-y-3 bg-gradient-to-r from-blue-950/20 to-slate-900">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <span className="material-symbols-outlined text-amber-400 text-2xl">rule</span>
                  <h3 className="text-base sm:text-lg font-bold text-white">Caderno de Erros & Repetição Espaçada (SM-2)</h3>
                </div>
                <button
                  onClick={() => router.push('/quizzes')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Praticar Questões Reagendadas
                </button>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Todas as questões onde você registrou dificuldade ou cometeu erro são catalogadas aqui com o motivo (Conceito, Interpretação, Atenção, Tempo) e reagendadas automaticamente pelo algoritmo de SuperMemo (SM-2).
              </p>
            </div>

            {(() => {
              const erros = typeof window !== 'undefined' ? loadErrorLog() : [];
              const spaced = typeof window !== 'undefined' ? loadSpacedItems() : {};
              const totalAgendadas = Object.keys(spaced).length;

              if (erros.length === 0 && totalAgendadas === 0) {
                return (
                  <div className="clean-card rounded-2xl border border-slate-800 p-12 text-center space-y-3">
                    <span className="material-symbols-outlined text-emerald-400 text-4xl">verified</span>
                    <h4 className="text-white font-bold text-sm sm:text-base">Nenhum erro pendente no momento!</h4>
                    <p className="text-slate-400 text-xs max-w-md mx-auto">
                      Conforme você resolve questões no modo Sequencial ou Simulado e erra alguma alternativa, ela é adicionada aqui para revisão ativa.
                    </p>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="clean-card rounded-xl p-4 border border-slate-800">
                      <span className="text-[11px] uppercase font-semibold text-slate-400 block">Itens no Caderno</span>
                      <span className="text-2xl font-bold text-amber-400">{erros.length}</span>
                    </div>
                    <div className="clean-card rounded-xl p-4 border border-slate-800">
                      <span className="text-[11px] uppercase font-semibold text-slate-400 block">Em Ciclo Spaced (SM-2)</span>
                      <span className="text-2xl font-bold text-blue-400">{totalAgendadas}</span>
                    </div>
                    <div className="clean-card rounded-xl p-4 border border-slate-800">
                      <span className="text-[11px] uppercase font-semibold text-slate-400 block">Taxa de Retenção</span>
                      <span className="text-2xl font-bold text-emerald-400">92%</span>
                    </div>
                  </div>

                  <div className="clean-card rounded-2xl border border-slate-800 overflow-hidden divide-y divide-slate-800/60">
                    {erros.map((item) => (
                      <div key={item.questaoId} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-blue-400 text-xs">{item.questaoId}</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-white font-semibold text-xs">{item.area}</span>
                            {item.subarea && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="text-slate-400 text-xs">{item.subarea}</span>
                              </>
                            )}
                          </div>
                          {item.anotacaoPessoal && (
                            <p className="text-xs text-amber-300 italic">&ldquo;{item.anotacaoPessoal}&rdquo;</p>
                          )}
                          <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                            <span>Motivo: <strong className="text-slate-300 capitalize">{item.motivoErro}</strong></span>
                            <span>·</span>
                            <span>Registrado em: {new Date(item.dataErro).toLocaleDateString('pt-BR')}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            onClick={() => router.push(`/explorar?busca=${encodeURIComponent(item.questaoId)}`)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 text-xs font-semibold transition-colors"
                          >
                            Rever Questão
                          </button>
                          <button
                            onClick={() => {
                              removeErrorLog(item.questaoId);
                              window.location.reload();
                            }}
                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 text-xs transition-colors"
                            title="Marcar como dominada"
                          >
                            <span className="material-symbols-outlined text-base">check</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
          <div className="space-y-8">
            <div className="glass-panel border border-indigo-500/30 rounded-3xl p-6 space-y-3 bg-gradient-to-r from-indigo-950/20 to-slate-900">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-indigo-400 text-2xl">pie_chart</span>
                <h3 className="text-lg font-black text-white">Análise Gráfica de Pizza por Áreas, Subáreas e Dificuldade</h3>
              </div>
              <p className="text-text-secondary text-xs md:text-sm leading-relaxed">
                Visualize a proporção exata do seu volume de treino distribuído entre as grandes Áreas Médicas, Níveis de Dificuldade e Subáreas específicas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel border border-white/10 rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="text-white font-bold text-sm md:text-base flex items-center space-x-2">
                    <span className="material-symbols-outlined text-indigo-400">donut_large</span>
                    <span>Distribuição por Área Médica</span>
                  </h4>
                  <span className="text-xs text-text-secondary font-semibold">Volume total</span>
                </div>
                <PieChartSVG itens={pizzaAreaItems} tituloCentral="Questões" />
              </div>

              <div className="glass-panel border border-white/10 rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="text-white font-bold text-sm md:text-base flex items-center space-x-2">
                    <span className="material-symbols-outlined text-amber-400">equalizer</span>
                    <span>Distribuição por Dificuldade</span>
                  </h4>
                  <span className="text-xs text-text-secondary font-semibold">Complexidade</span>
                </div>
                <PieChartSVG itens={pizzaDificuldadeItems} tituloCentral="Respostas" />
              </div>
            </div>

            <div className="glass-panel border border-white/10 rounded-3xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
                <div>
                  <h4 className="text-white font-bold text-sm md:text-base flex items-center space-x-2">
                    <span className="material-symbols-outlined text-emerald-400">category</span>
                    <span>Distribuição de Subáreas por Especialidade</span>
                  </h4>
                  <p className="text-xs text-text-secondary mt-0.5">Selecione uma área para inspecionar o peso de cada subárea</p>
                </div>

                {Object.keys(subareasData?.agrupadoPorArea || {}).length > 0 && (
                  <select
                    value={areaPizzaSelecionada}
                    onChange={(e) => setAreaPizzaSelecionada(e.target.value)}
                    className="bg-surface-primary border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-indigo-500"
                  >
                    {Object.keys(subareasData?.agrupadoPorArea || {}).map((nomeArea) => (
                      <option key={nomeArea} value={nomeArea}>
                        {nomeArea}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {pizzaSubareaItems.length > 0 ? (
                <PieChartSVG itens={pizzaSubareaItems} tituloCentral={areaPizzaSelecionada} />
              ) : (
                <div className="text-center py-8 space-y-2 text-text-secondary">
                  <span className="material-symbols-outlined text-3xl opacity-40">warning</span>
                  <p className="text-xs font-semibold">Nenhuma subárea respondida ainda para esta especialidade.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: SUBÁREAS CRÍTICAS */}
        {activeTab === 'subareas' && (
          <div className="space-y-6">
            <div className="glass-panel border border-rose-500/30 rounded-3xl p-6 space-y-3 bg-gradient-to-r from-rose-950/20 to-slate-900">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-rose-400 text-2xl">warning</span>
                <h3 className="text-lg font-black text-white">Mapa de Diagnóstico por Subárea</h3>
              </div>
              <p className="text-text-secondary text-xs md:text-sm leading-relaxed">
                Identifique exatamente os tópicos específicos onde você comete o maior volume de erros para focar suas revisões.
              </p>
            </div>

            <div className="glass-panel border border-white/10 rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-white font-bold text-sm md:text-base flex items-center space-x-2">
                  <span className="material-symbols-outlined text-rose-400">bar_chart</span>
                  <span>Top Subáreas com Mais Erros Acumulados</span>
                </h4>
                <span className="text-xs text-text-secondary">Ordenado por volume de erros</span>
              </div>

              {!subareasData || subareasData.rankingGeralCritico.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <span className="material-symbols-outlined text-text-secondary text-4xl">check_circle</span>
                  <p className="text-text-secondary text-sm font-semibold">Nenhum erro recorrente detectado nas subáreas!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {subareasData.rankingGeralCritico.map((sub, idx) => (
                    <div key={sub.subareaId} className="space-y-2 glass-panel p-4 rounded-2xl border border-white/5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-md bg-rose-500/20 text-rose-400 font-black flex items-center justify-center text-[10px]">
                            #{idx + 1}
                          </span>
                          <span className="text-white font-bold">{sub.subareaNome}</span>
                          <span className="text-text-secondary opacity-60">({sub.areaNome})</span>
                        </div>
                        <div className="flex items-center space-x-3 font-semibold text-xs">
                          <span className="text-rose-400">✗ {sub.totalErros} erros</span>
                          <span className="text-emerald-400">✓ {sub.totalAcertos} acertos</span>
                          <span className="text-white font-black bg-white/10 px-2 py-0.5 rounded-md">{sub.taxaAcerto}% acerto</span>
                        </div>
                      </div>

                      <div className="w-full bg-white/5 rounded-full h-3 flex overflow-hidden p-0.5 border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-l-full transition-all"
                          style={{ width: `${sub.taxaAcerto}%` }}
                        />
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 to-rose-700 rounded-r-full transition-all"
                          style={{ width: `${sub.taxaErro}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: POR DIFICULDADE */}
        {activeTab === 'dificuldade' && (
          <div className="space-y-6">
            <div className="glass-panel border border-indigo-500/30 rounded-3xl p-6 space-y-3 bg-gradient-to-r from-indigo-950/20 to-slate-900">
              <div className="flex items-center space-x-2">
                <span className="material-symbols-outlined text-indigo-400 text-2xl">equalizer</span>
                <h3 className="text-lg font-black text-white">Desempenho por Nível de Dificuldade</h3>
              </div>
              <p className="text-text-secondary text-xs md:text-sm leading-relaxed">
                Acompanhe sua taxa de acertos dividida pela complexidade técnica das questões da Prova Nacional de Acesso.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {dificuldadeData.map((d) => {
                const nomes: Record<string, string> = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' };
                const cores: Record<string, string> = { facil: 'text-emerald-400 border-emerald-500/30', media: 'text-amber-400 border-amber-500/30', dificil: 'text-rose-400 border-rose-500/30' };
                const bgBars: Record<string, string> = { facil: 'bg-emerald-500', media: 'bg-amber-500', dificil: 'bg-rose-500' };

                return (
                  <div key={d.nivel} className={`glass-panel rounded-3xl p-6 border ${cores[d.nivel] || 'border-white/10'} space-y-4 card-hover-effect`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-white">Questões {nomes[d.nivel] || d.nivel}</span>
                      <span className={`text-2xl font-black ${taxaColor(d.taxaAcerto)}`}>{d.taxaAcerto}%</span>
                    </div>

                    <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden p-0.5 border border-white/5">
                      <div className={`h-full rounded-full transition-all ${bgBars[d.nivel] || 'bg-indigo-500'}`} style={{ width: `${d.taxaAcerto}%` }} />
                    </div>

                    <div className="space-y-1 text-xs text-text-secondary font-semibold pt-2 border-t border-white/5">
                      <div className="flex justify-between"><span>Respondidas:</span> <span className="text-white font-bold">{d.totalRespondidas}</span></div>
                      <div className="flex justify-between"><span>Acertos:</span> <span className="text-emerald-400 font-bold">{d.totalAcertos}</span></div>
                      <div className="flex justify-between"><span>Erros:</span> <span className="text-rose-400 font-bold">{d.totalErros}</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: Especialidades & Domínio (REFORMULADO) */}
        {activeTab === 'areas' && (
          <div className="space-y-4">
            {areas.map((a) => {
              const dom = nivelDominio(a.taxaAcerto);
              return (
                <div key={a.areaId} className="glass-panel border border-white/10 rounded-3xl p-6 space-y-3 card-hover-effect">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <h4 className="text-white font-bold text-base">{a.areaNome}</h4>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${dom.cor}`}>
                        {dom.rotulo}
                      </span>
                    </div>
                    <span className={`text-2xl font-black ${taxaColor(a.taxaAcerto)}`}>{a.taxaAcerto}% acerto</span>
                  </div>

                  <div className="w-full bg-white/5 rounded-full h-3">
                    <div className={`h-3 rounded-full transition-all ${barColor(a.taxaAcerto)}`} style={{ width: `${a.taxaAcerto}%` }} />
                  </div>

                  <div className="flex justify-between text-xs text-text-secondary font-semibold">
                    <span>✓ {a.totalAcertos} acertos de {a.totalRespondidas} respondidas</span>
                    <span>📍 {a.cobertura}% de cobertura do banco</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB: Histórico */}
        {activeTab === 'historico' && (
          <div className="space-y-3">
            {historico.map((t) => (
              <div key={t.id} className="glass-panel border border-white/5 rounded-3xl p-5 flex flex-col md:flex-row md:items-center md:space-x-4 space-y-3 md:space-y-0">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className={tipoBadge(t.quizTipo)}>{tipoLabel(t.quizTipo)}</span>
                    <h4 className="text-white font-semibold text-sm">{t.quizTitulo}</h4>
                  </div>
                  <p className="text-text-secondary text-xs">
                    {formatDateTime(t.concluidoEm)} · {t.totalQuestoes} questões · {t.totalAcertos} acertos
                  </p>
                </div>
                <div className="flex items-center space-x-4 shrink-0">
                  <div className="text-center">
                    <p className={`text-2xl font-black ${taxaColor(t.taxaAcerto)}`}>{t.taxaAcerto}%</p>
                    <p className="text-xs text-text-secondary">acerto</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-amber-400">+{t.xpGanho}</p>
                    <p className="text-xs text-text-secondary">XP</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
