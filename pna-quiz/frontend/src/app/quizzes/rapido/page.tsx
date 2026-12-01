'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { ArrowLeft, FlaskConical, Maximize2 } from 'lucide-react';
import Navigation from '@/components/Navigation';
import ReferenceValuesModal from '@/components/ReferenceValuesModal';
import ClinicalExplanationView from '@/components/ClinicalExplanationView';
import FlashcardBuilderCard from '@/components/FlashcardBuilderCard';
import ThemeMasteryPrompt from '@/components/ThemeMasteryPrompt';
import AskProfessorModal from '@/components/AskProfessorModal';
import {
  addErrorLog,
  recordQuestionPerformance,
  sortQuestionsBySmartPriority,
  evaluateQuestionMastery,
  loadSpacedItems,
  QuestionMastery,
} from '@/utils/spacedRepetition';

/* ─── Tipos ──────────────────────────────────────────────────── */
interface Alternativa { letra: string; texto: string; }
interface Questao {
  id: string;
  numero?: number;
  enunciado: string;
  respostaCorreta: string;
  explicacao?: string;
  nivelDeDificuldade?: string;
  area?: string;
  subarea?: string;
  alternativas: Alternativa[];
}

type Fase = 'selecionando' | 'confirmando' | 'revelado';

interface Stats { respondidas: number; acertos: number; erros: number; }

/* ─── Utilitário: Shuffle Fisher-Yates ───────────────────────── */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ─── Utilitário: Carregar questões com tripla redundância ───────────── */
async function carregarBanco(): Promise<Questao[]> {
  const normalizar = (lista: any[]) => {
    return lista.map((q: any) => {
      let alts: Alternativa[] = [];
      if (Array.isArray(q.alternativas)) {
        alts = q.alternativas.map((a: any) => ({ letra: a.letra, texto: a.texto }));
      } else if (q.alternativas && typeof q.alternativas === 'object') {
        alts = Object.entries(q.alternativas).map(([letra, texto]) => ({
          letra,
          texto: String(texto ?? ''),
        }));
      }

      return {
        id: String(q.id),
        numero: q.numero,
        enunciado: q.enunciado,
        respostaCorreta: q.respostaCorreta || q.resposta_correta,
        explicacao: q.explicacao,
        nivelDeDificuldade: q.nivelDeDificuldade || q.nivel_de_dificuldade || q.dificuldade || 'média',
        area: q.area || q.subarea?.capitulo?.area?.nome || '',
        subarea: q.subarea?.nome || (typeof q.subarea === 'string' ? q.subarea : ''),
        alternativas: alts,
      };
    });
  };

  // 1. Tentar rota busca do backend oficial apenas quando em localhost HTTP
  const isLocalHttp =
    typeof window !== 'undefined' &&
    window.location.protocol === 'http:' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isLocalHttp) {
    try {
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 1800);
      const res = await fetch('http://localhost:3001/api/questoes/busca?limite=5073', { signal: controller.signal });
      clearTimeout(tid);
      if (res.ok) {
        const data = await res.json();
        const lista = data.itens || data;
        if (Array.isArray(lista) && lista.length > 0 && Array.isArray(lista[0]?.alternativas)) {
          return normalizar(lista);
        }
      }
    } catch {}
  }

  // 2. Rota interna Next.js (funciona em qualquer domínio/túnel HTTPS)
  try {
    const res = await fetch('/api/questoes?limit=5073');
    if (res.ok) {
      const data = await res.json();
      const lista = Array.isArray(data) ? data : (data.data || data.questoes || []);
      if (lista.length > 0) return normalizar(lista);
    }
  } catch {}

  // 3. Fallback estático direto no public
  try {
    const res = await fetch('/questoes.json');
    if (res.ok) {
      const data = await res.json();
      const lista = Array.isArray(data) ? data : (data.data || data.questoes || []);
      if (lista.length > 0) return normalizar(lista);
    }
  } catch {}

  return [];
}

/* ═══════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════ */
export default function QuizRapidoPage() {
  /* ── Estado do banco ─────────────────────────── */
  const [banco, setBanco] = useState<Questao[]>([]);
  const [fila, setFila] = useState<Questao[]>([]);      // questões ainda não respondidas
  const [carregandoBanco, setCarregandoBanco] = useState(true);
  const [erroApi, setErroApi] = useState(false);

  /* ── Estado da sessão ───────────────────────── */
  const [iniciado, setIniciado] = useState(false);
  const [areaSelecionada, setAreaSelecionada] = useState('');
  const [dificuldadeSelecionada, setDificuldadeSelecionada] = useState('');

  /* ── Questão Atual ──────────────────────────── */
  const [questaoAtual, setQuestaoAtual] = useState<Questao | null>(null);
  const [fase, setFase] = useState<Fase>('selecionando');
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [riscadas, setRiscadas] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState<Stats>({ respondidas: 0, acertos: 0, erros: 0 });
  const [shakeErro, setShakeErro] = useState(false);
  const [encerrado, setEncerrado] = useState(false);

  /* ── Caderno de Erros ───────────────────────── */
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [motivoErro, setMotivoErro] = useState<'conceito' | 'interpretacao' | 'atencao' | 'tempo' | 'chute'>('conceito');
  const [anotacao, setAnotacao] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  /* ── UI ─────────────────────────────────────── */
  const [modoZen, setModoZen] = useState(false);
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [dominioAtual, setDominioAtual] = useState<QuestionMastery | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  /* ── Áreas disponíveis para filtro ─────────── */
  const areas = React.useMemo(() => {
    const set = new Set(banco.map(q => q.area).filter(Boolean));
    return Array.from(set).sort();
  }, [banco]);

  /* ── 1. Carregar banco na montagem ───────────────── */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const areaParam = params.get('area');
      if (areaParam) setAreaSelecionada(areaParam);
    }
    setCarregandoBanco(true);
    carregarBanco().then(qs => {
      if (qs.length === 0) setErroApi(true);
      setBanco(qs);
      setCarregandoBanco(false);
    });
  }, []);

  /* ── 2. Iniciar Sessão ─────────────────────── */
  const handleIniciar = () => {
    let filtradas = [...banco];
    if (areaSelecionada) filtradas = filtradas.filter(q => q.area === areaSelecionada);
    if (dificuldadeSelecionada) filtradas = filtradas.filter(q => q.nivelDeDificuldade === dificuldadeSelecionada);
    if (filtradas.length === 0) return alert('Nenhuma questão encontrada com esses filtros.');
    const priorizadas = sortQuestionsBySmartPriority(filtradas);
    const primeira = priorizadas[0];
    setFila(priorizadas.slice(1));
    setQuestaoAtual(primeira);
    setDominioAtual(evaluateQuestionMastery(primeira.id, loadSpacedItems()[primeira.id]));
    setFase('selecionando');
    setSelecionada(null);
    setRiscadas({});
    setStats({ respondidas: 0, acertos: 0, erros: 0 });
    setEncerrado(false);
    setIniciado(true);
    startTimeRef.current = Date.now();
  };

  /* ── 3. Próxima Questão ──────────────────────── */
  const proximaQuestao = useCallback(() => {
    if (fila.length === 0) {
      setEncerrado(true);
      setQuestaoAtual(null);
      setDominioAtual(null);
      return;
    }
    const [proxima, ...resto] = fila;
    setQuestaoAtual(proxima);
    setDominioAtual(evaluateQuestionMastery(proxima.id, loadSpacedItems()[proxima.id]));
    setFila(resto);
    setFase('selecionando');
    setSelecionada(null);
    setRiscadas({});
    setShowErrorModal(false);
    setAnotacao('');
    startTimeRef.current = Date.now();
  }, [fila]);

  /* ── 4. Selecionar Alternativa ───────────────── */
  const handleSelecionar = (letra: string) => {
    if (fase === 'revelado') return;
    setSelecionada(letra);
    setFase('confirmando');
  };

  /* ── 5. Confirmar Resposta ───────────────────── */
  const handleConfirmar = () => {
    if (!questaoAtual || !selecionada) return;
    const correta = selecionada === questaoAtual.respostaCorreta;
    const tempoSeg = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const result = recordQuestionPerformance(
      questaoAtual.id,
      correta,
      selecionada,
      questaoAtual.respostaCorreta,
      tempoSeg,
      { area: questaoAtual.area, subarea: questaoAtual.subarea, dificuldade: questaoAtual.nivelDeDificuldade }
    );
    setDominioAtual(result.mastery);
    setFase('revelado');
    setStats(prev => ({
      respondidas: prev.respondidas + 1,
      acertos: correta ? prev.acertos + 1 : prev.acertos,
      erros: correta ? prev.erros : prev.erros + 1,
    }));
    if (correta) {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#10B981', '#3B82F6', '#F59E0B'] });
    } else {
      setShakeErro(true);
      setTimeout(() => setShakeErro(false), 500);
      setShowErrorModal(true);
    }
  };

  /* ── 6. Salvar no Caderno de Erros ──────────── */
  const handleSalvarErro = () => {
    if (!questaoAtual) return;
    addErrorLog({
      questaoId: questaoAtual.id,
      questaoNumero: questaoAtual.numero || 0,
      area: questaoAtual.area || 'Clínica Geral',
      subarea: questaoAtual.subarea || '',
      dificuldade: questaoAtual.nivelDeDificuldade || 'média',
      motivoErro,
      anotacaoPessoal: anotacao,
      dataErro: new Date().toISOString(),
    });
    setShowErrorModal(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  /* ── 7. Atalhos de Teclado ───────────────────── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      const key = e.key.toUpperCase();
      if (key === 'Z') { e.preventDefault(); setModoZen(p => !p); return; }
      if (e.altKey && key === 'R') { e.preventDefault(); setRefModalOpen(p => !p); return; }
      if (fase !== 'revelado' && questaoAtual) {
        const letras = ['A', 'B', 'C', 'D', 'E'];
        let idx = -1;
        if (['1','2','3','4','5'].includes(key)) idx = Number(key) - 1;
        else if (letras.includes(key)) idx = letras.indexOf(key);
        if (idx >= 0 && idx < questaoAtual.alternativas.length) {
          e.preventDefault();
          handleSelecionar(questaoAtual.alternativas[idx].letra);
          return;
        }
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (fase === 'confirmando') handleConfirmar();
        else if (fase === 'revelado') proximaQuestao();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fase, questaoAtual, proximaQuestao]);

  /* ════════════════════════════════════════════════
     RENDER
  ═══════════════════════════════════════════════════ */

  /* ── Tela de Loading do banco ─────────────────── */
  if (carregandoBanco) {
    return (
      <div className="min-h-screen bg-[#05070B] flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <span className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin inline-block" />
            <p className="text-xs text-slate-400">Carregando banco de questões...</p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Tela de Seleção (antes de iniciar) ────────── */
  if (!iniciado) {
    return (
      <div className="min-h-screen bg-[#05070B] text-slate-100 pb-28 md:pb-16">
        <Navigation />
        <main className="max-w-2xl mx-auto px-3.5 sm:px-4 py-5 sm:py-8 space-y-5 sm:space-y-6 animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="material-symbols-outlined text-blue-400 text-2xl">flash_on</span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Quiz Rápido</h1>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/40">Sem Repetição</span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm pl-8">
              Questões aleatórias, uma a uma, com registo automático no Caderno de Erros.
              {banco.length > 0 && <span className="text-slate-500"> · {banco.length.toLocaleString('pt-BR')} questões disponíveis</span>}
            </p>
          </div>

          {erroApi && (
            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-700/40 text-amber-300 text-xs">
              ⚠️ Banco de questões não está acessível via API. Certifique-se que o backend está a correr.
            </div>
          )}

          <div className="clean-card rounded-2xl border border-slate-800 p-6 space-y-5">
            <h2 className="text-sm font-bold text-white">Configurar Sessão</h2>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Especialidade Clínica</label>
                <select
                  value={areaSelecionada}
                  onChange={e => setAreaSelecionada(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[44px]"
                >
                  <option value="">Todas as especialidades</option>
                  {areas.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Dificuldade</label>
                <select
                  value={dificuldadeSelecionada}
                  onChange={e => setDificuldadeSelecionada(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[44px]"
                >
                  <option value="">Todas as dificuldades</option>
                  <option value="fácil">Fácil</option>
                  <option value="média">Média</option>
                  <option value="difícil">Difícil</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleIniciar}
              disabled={banco.length === 0}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-900/30"
            >
              <span className="material-symbols-outlined text-lg">play_arrow</span>
              <span>Iniciar Quiz Rápido</span>
            </button>
          </div>

          {/* Atalhos */}
          <div className="clean-card rounded-2xl border border-slate-800 p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Atalhos de Teclado</h3>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              {[
                ['1–5 ou A–E', 'Selecionar alternativa'],
                ['Enter / Espaço', 'Confirmar / Avançar'],
                ['Z', 'Modo Zen (foco total)'],
                ['Alt+R', 'Valores de referência'],
                ['Botão direito', 'Riscar alternativa'],
              ].map(([key, desc]) => (
                <div key={key} className="flex items-center space-x-2">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-slate-300 text-[10px]">{key}</kbd>
                  <span>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ── Tela de Encerramento ──────────────────────── */
  if (encerrado) {
    const pct = stats.respondidas > 0 ? Math.round((stats.acertos / stats.respondidas) * 100) : 0;
    return (
      <div className="min-h-screen bg-[#05070B] text-slate-100 flex flex-col">
        <Navigation />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full clean-card rounded-2xl border border-slate-800 p-8 text-center space-y-5">
            <span className="material-symbols-outlined text-5xl text-emerald-400">task_alt</span>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">Sessão Concluída!</h2>
              <p className="text-xs text-slate-400">Todas as questões desta sessão foram respondidas.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-800">
                <div className="text-2xl font-bold text-white">{stats.respondidas}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Total</div>
              </div>
              <div className="bg-emerald-950/40 rounded-xl p-3 border border-emerald-800/40">
                <div className="text-2xl font-bold text-emerald-400">{stats.acertos}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Acertos</div>
              </div>
              <div className="bg-rose-950/40 rounded-xl p-3 border border-rose-800/40">
                <div className="text-2xl font-bold text-rose-400">{stats.erros}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Erros</div>
              </div>
            </div>
            <div className="text-3xl font-black text-white">{pct}%</div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => { setIniciado(false); setEncerrado(false); }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all"
              >
                Nova Sessão
              </button>
              <Link
                href="/desempenho"
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl text-sm transition-all border border-slate-700 text-center"
              >
                Caderno de Erros
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ── Tela de Questão ───────────────────────────── */
  if (!questaoAtual) return null;

  return (
    <div className={`min-h-screen ${modoZen ? 'bg-[#03050A]' : 'bg-[#05070B]'} text-slate-100 flex flex-col transition-colors`}>
      <ReferenceValuesModal isOpen={refModalOpen} onClose={() => setRefModalOpen(false)} />

      {/* ─── BARRA SUPERIOR ───────────────────── */}
      {!modoZen && (
        <header className="px-4 sm:px-8 h-14 bg-[#060911]/85 backdrop-blur-2xl border-b border-white/[0.06] flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-2.5 min-w-0">
            <button
              onClick={() => setIniciado(false)}
              className="w-9 h-9 sm:w-auto sm:px-3 sm:py-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs text-slate-300 hover:text-white flex items-center justify-center space-x-1 shrink-0 active:scale-95 transition-all p-0"
              aria-label="Encerrar"
            >
              <ArrowLeft className="w-[18px] h-[18px]" />
              <span className="hidden sm:inline font-medium">Encerrar</span>
            </button>
            <span className="text-[15px] font-bold text-white truncate">Quiz Rápido</span>
            <span className="hidden sm:inline text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/25 shrink-0">
              {fila.length} restantes
            </span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Placar */}
            <div className="flex items-center space-x-1.5 text-xs font-mono bg-white/[0.05] border border-white/[0.08] px-3 py-1.5 rounded-full">
              <span className="text-emerald-400 font-bold">{stats.acertos}✓</span>
              <span className="text-slate-600">/</span>
              <span className="text-rose-400 font-bold">{stats.erros}✗</span>
            </div>
            <button
              onClick={() => setRefModalOpen(true)}
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 hover:text-blue-300 active:scale-95 flex items-center justify-center transition-all p-0"
              title="Valores de Referência (Alt+R)"
              aria-label="Valores de Referência"
            >
              <FlaskConical className="w-[18px] h-[18px]" />
            </button>
            <button
              onClick={() => setModoZen(true)}
              className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 hover:text-white items-center justify-center transition-all p-0"
              title="Modo Zen (Z)"
            >
              <Maximize2 className="w-[17px] h-[17px]" />
            </button>
          </div>
        </header>
      )}

      {modoZen && (
        <button
          onClick={() => setModoZen(false)}
          className="fixed top-4 right-4 z-40 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 hover:text-white backdrop-blur-md flex items-center space-x-1.5 shadow-xl"
        >
          <span className="material-symbols-outlined text-sm">fullscreen_exit</span>
          <span>Sair Zen</span>
        </button>
      )}

      {/* ─── CORPO DA QUESTÃO ─────────────────── */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-3.5 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-32">
        {/* Barra de progresso e acurácia da sessão */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Sessão: <strong className="text-white">{stats.respondidas}</strong> respondidas</span>
            <span>
              Acurácia:{' '}
              <strong className={stats.respondidas > 0 && stats.acertos / stats.respondidas >= 0.7 ? 'text-emerald-400' : 'text-blue-400'}>
                {stats.respondidas > 0 ? Math.round((stats.acertos / stats.respondidas) * 100) : 0}%
              </strong>
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(4, stats.respondidas * 5))}%` }}
            />
          </div>
        </div>

        <div className={`space-y-4 sm:space-y-5 ${shakeErro ? 'animate-shake' : 'animate-fade-in'}`}>

          {/* Meta da questão */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center flex-wrap gap-1.5 min-w-0">
              {questaoAtual.area && (
                <span className="text-slate-400 font-medium truncate max-w-[180px] sm:max-w-xs">{questaoAtual.area}</span>
              )}
              {questaoAtual.subarea && (
                <>
                  <span className="text-slate-700 shrink-0">/</span>
                  <span className="text-slate-500 truncate max-w-[140px] sm:max-w-xs">{questaoAtual.subarea}</span>
                </>
              )}
            </div>
            <div className="flex items-center space-x-1.5 shrink-0">
              {dominioAtual && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${
                  dominioAtual.level === 'dominada'
                    ? 'bg-purple-950/70 text-purple-300 border-purple-700/50'
                    : dominioAtual.level === 'consolidada'
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50'
                    : dominioAtual.level === 'aprendendo'
                    ? 'bg-blue-950/70 text-blue-300 border-blue-700/50'
                    : dominioAtual.level === 'fragil'
                    ? 'bg-rose-950/70 text-rose-300 border-rose-700/50'
                    : 'bg-slate-900 text-slate-400 border-slate-700/60'
                }`}>
                  {dominioAtual.level === 'nao_vista' ? 'Nova' : `${dominioAtual.label} · ${dominioAtual.score}%`}
                </span>
              )}
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase shrink-0 ${
                questaoAtual.nivelDeDificuldade === 'fácil'
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                  : questaoAtual.nivelDeDificuldade === 'difícil'
                  ? 'bg-rose-950 text-rose-400 border border-rose-800/40'
                  : 'bg-amber-950 text-amber-400 border border-amber-800/40'
              }`}>
                {questaoAtual.nivelDeDificuldade || 'média'}
              </span>
            </div>
          </div>

          {/* Enunciado */}
          <div className="clean-card rounded-2xl p-4 sm:p-6 border border-slate-800">
            <p className="text-white text-[15px] sm:text-[0.95rem] leading-[1.65] font-medium selection:bg-blue-600 break-words [overflow-wrap:anywhere] text-justify hyphens-auto">
              {questaoAtual.enunciado}
            </p>
          </div>

          {/* Dica de atalhos (Desktop vs Mobile) */}
          <div className="hidden sm:flex items-center justify-between text-[11px] text-slate-600 px-1">
            <span>Use <kbd className="px-1 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-slate-500 text-[10px]">1–5</kbd> para selecionar</span>
            <span>Botão direito para <span className="line-through text-slate-500">riscar</span></span>
          </div>
          <div className="flex sm:hidden items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Toque na opção para selecionar</span>
            <span>Toque em <span className="text-slate-400 font-semibold">✕</span> para riscar</span>
          </div>

          {/* Alternativas */}
          <div className="space-y-2.5">
            {questaoAtual.alternativas.map((alt) => {
              const isSelected = selecionada === alt.letra;
              const isRiscada = riscadas[alt.letra];
              const revelado = fase === 'revelado';
              const isCorreta = revelado && alt.letra === questaoAtual.respostaCorreta;
              const isErradaEscolhida = revelado && isSelected && alt.letra !== questaoAtual.respostaCorreta;

              return (
                <div
                  key={alt.letra}
                  role="button"
                  tabIndex={revelado ? -1 : 0}
                  onClick={() => !revelado && handleSelecionar(alt.letra)}
                  onKeyDown={(e) => {
                    if (!revelado && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleSelecionar(alt.letra);
                    }
                  }}
                  onContextMenu={(e) => { e.preventDefault(); if (fase !== 'revelado') setRiscadas(p => ({ ...p, [alt.letra]: !p[alt.letra] })); }}
                  className={`w-full flex items-start gap-2.5 sm:gap-3 p-3.5 sm:p-4 rounded-xl border text-left text-[14px] sm:text-sm transition-all overflow-hidden select-none ${
                    revelado ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  } ${
                    isCorreta
                      ? 'bg-emerald-950/40 border-emerald-500/70 text-emerald-200'
                      : isErradaEscolhida
                      ? 'bg-rose-950/40 border-rose-500/70 text-rose-200'
                      : isSelected
                      ? 'bg-blue-600/15 border-blue-500 text-white'
                      : isRiscada
                      ? 'opacity-35 bg-slate-900/40 border-slate-800/40 text-slate-500 line-through'
                      : 'clean-card border-slate-800/80 text-slate-300 hover:border-slate-700 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {/* Letra */}
                  <span className={`w-7 h-7 min-w-[1.75rem] rounded-lg flex items-center justify-center shrink-0 font-bold text-sm mt-0.5 ${
                    isCorreta ? 'bg-emerald-500 text-black'
                    : isErradaEscolhida ? 'bg-rose-500 text-white'
                    : isSelected ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400'
                  }`}>
                    {alt.letra}
                  </span>

                  {/* Texto — min-w-0 + break-words garantem quebra de linha */}
                  <span className="flex-1 min-w-0 leading-relaxed break-words [overflow-wrap:anywhere]">{alt.texto}</span>

                  {/* Botão riscar mobile */}
                  {!revelado && (
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); setRiscadas(p => ({ ...p, [alt.letra]: !p[alt.letra] })); }}
                      aria-label={`Riscar alternativa ${alt.letra}`}
                      className={`shrink-0 self-start min-w-[32px] min-h-[32px] flex items-center justify-center text-xs rounded-lg border transition-colors ${
                        isRiscada
                          ? 'bg-slate-700 border-slate-600 text-slate-200'
                          : 'border-slate-800/70 bg-slate-900/50 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {isRiscada ? '↩' : '✕'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Explicação & Revisão Clínica Completa */}
          {fase === 'revelado' && questaoAtual.explicacao && (
            <div className="space-y-4">
              {dominioAtual && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-outlined text-blue-400 text-base">neurology</span>
                    <span className="text-slate-300 font-medium">
                      Domínio Inteligente: <strong className="text-white">{dominioAtual.score}% ({dominioAtual.label})</strong>
                    </span>
                    {dominioAtual.recoveredFromError && (
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50 text-[10px] font-bold">
                        Erro Superado!
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Próxima revisão em <strong className="text-blue-300">{dominioAtual.intervalDays}d</strong> · Retenção {dominioAtual.retention}%
                  </span>
                </div>
              )}

              <ClinicalExplanationView
                explicacao={questaoAtual.explicacao}
                respostaCorreta={questaoAtual.respostaCorreta}
                alternativas={questaoAtual.alternativas}
              />

              <FlashcardBuilderCard
                key={questaoAtual.id}
                questaoId={questaoAtual.id}
                enunciado={questaoAtual.enunciado}
                respostaCorreta={questaoAtual.respostaCorreta}
                textoRespostaCorreta={
                  questaoAtual.alternativas.find((a) => a.letra === questaoAtual.respostaCorreta)?.texto
                }
                explicacao={questaoAtual.explicacao}
                area={questaoAtual.area}
                subarea={questaoAtual.subarea}
              />

              <ThemeMasteryPrompt
                key={`theme-${questaoAtual.id}`}
                questaoId={questaoAtual.id}
                area={questaoAtual.area}
                subarea={questaoAtual.subarea}
              />

              <AskProfessorModal
                questao={{
                  id: questaoAtual.id,
                  enunciado: questaoAtual.enunciado,
                  opcoes: questaoAtual.alternativas,
                  respostaCorreta: questaoAtual.respostaCorreta,
                  explicacao: questaoAtual.explicacao,
                  area: questaoAtual.area,
                  subarea: questaoAtual.subarea,
                  dificuldade: questaoAtual.dificuldade,
                }}
                respostaUsuario={respostaSelecionada}
              />

              {/* Caderno de Erros inline */}
              {showErrorModal && (
                <div className="clean-card rounded-2xl border border-amber-900/40 bg-slate-900/70 p-5 space-y-3.5 shadow-lg animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400 flex items-center space-x-1.5">
                      <span className="material-symbols-outlined text-sm">bookmark_add</span>
                      <span>Registar no Caderno de Erros</span>
                    </span>
                    <button onClick={() => setShowErrorModal(false)} className="text-slate-500 hover:text-slate-300 text-sm">✕</button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'conceito', label: 'Conceito' },
                      { id: 'interpretacao', label: 'Interpretação' },
                      { id: 'atencao', label: 'Atenção' },
                      { id: 'tempo', label: 'Tempo' },
                      { id: 'chute', label: 'Chute' },
                    ].map(m => (
                      <button
                        key={m.id}
                        onClick={() => setMotivoErro(m.id as any)}
                        className={`p-2 rounded-lg border text-center text-[11px] font-medium transition-all ${
                          motivoErro === m.id
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Anotação de revisão..."
                      value={anotacao}
                      onChange={e => setAnotacao(e.target.value)}
                      className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={handleSalvarErro}
                      className="shrink-0 px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ─── RODAPÉ FIXO ──────────────────────── */}
      <footer className="fixed bottom-0 left-0 right-0 clean-nav border-t border-slate-800/80 px-4 sm:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-40 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 hidden sm:block">
            {fase === 'selecionando' && 'Selecione uma alternativa'}
            {fase === 'confirmando' && 'Pressione Enter para confirmar'}
            {fase === 'revelado' && 'Pressione Espaço para avançar'}
          </span>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            {fase === 'confirmando' && (
              <button
                onClick={handleConfirmar}
                className="flex-1 sm:flex-none px-6 py-3 sm:py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <span>Confirmar</span>
                <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-blue-700 text-[10px] font-mono">ENTER</kbd>
              </button>
            )}
            {fase === 'revelado' && (
              <button
                onClick={proximaQuestao}
                className="flex-1 sm:flex-none px-6 py-3 sm:py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <span>Próxima</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
                <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-emerald-700 text-[10px] font-mono">ESC</kbd>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Toast Caderno de Erros */}
      {savedToast && (
        <div className="fixed bottom-20 right-4 z-50 flex items-center space-x-2 bg-slate-900 border border-amber-500/40 text-amber-300 px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md animate-fade-in text-xs font-semibold">
          <span className="material-symbols-outlined text-base text-amber-400">check_circle</span>
          <span>Adicionado ao Caderno de Erros!</span>
        </div>
      )}
    </div>
  );
}
