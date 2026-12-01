'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import { apiFetch } from '@/utils/api';
import { PNA_CANONICAL_AREAS } from '@/utils/pnaData';

interface Area {
  id: number;
  nome: string;
}

export default function Quizzes() {
  const router = useRouter();
  const [areas, setAreas] = useState<Area[]>([]);
  const [titulo, setTitulo] = useState('');
  const [areaSelecionada, setAreaSelecionada] = useState('');
  const [dificuldade, setDificuldade] = useState('');
  const [totalQuestoes, setTotalQuestoes] = useState(20);
  const [carregando, setCarregando] = useState(false);
  const [areaRapido, setAreaRapido] = useState('');
  const [carregandoRapido, setCarregandoRapido] = useState(false);

  useEffect(() => {
    apiFetch<Area[]>('/api/areas')
      .then((data) => {
        if (data && data.length > 0) {
          setAreas(data);
        } else {
          setAreas(PNA_CANONICAL_AREAS.map((a) => ({ id: a.id, nome: a.nome })));
        }
      })
      .catch(() => {
        setAreas(PNA_CANONICAL_AREAS.map((a) => ({ id: a.id, nome: a.nome })));
      });
  }, []);

  const handleCriarSimulado = async () => {
    setCarregando(true);
    try {
      const quiz = await apiFetch<any>('/api/quizzes', {
        method: 'POST',
        body: JSON.stringify({ titulo: 'Simulado Geral PNA (100 Questões)', tipo: 'simulado', tempoLimiteMin: 120 }),
      });
      router.push(`/quizzes/${quiz.id}/resolver`);
    } catch (err: any) {
      alert(err.message || 'Erro ao gerar simulado.');
      setCarregando(false);
    }
  };

  const handleCriarRapido = async () => {
    setCarregandoRapido(true);
    try {
      const config: any = { totalQuestoes: 50 };
      if (areaRapido) config.areaId = Number(areaRapido);
      const quiz = await apiFetch<any>('/api/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          titulo: areaRapido
            ? `Treino Sequencial - ${areas.find((a) => String(a.id) === areaRapido)?.nome || ''}`
            : 'Treino Sequencial - Geral',
          tipo: 'rapido',
          filtroConfig: config,
        }),
      });
      router.push(`/quizzes/${quiz.id}/rapido`);
    } catch (err: any) {
      alert(err.message || 'Erro ao iniciar treino sequencial.');
      setCarregandoRapido(false);
    }
  };

  const handleCriarPersonalizado = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const config: any = { totalQuestoes };
      if (areaSelecionada) config.areaId = Number(areaSelecionada);
      if (dificuldade) config.dificuldade = dificuldade;
      const quiz = await apiFetch<any>('/api/quizzes', {
        method: 'POST',
        body: JSON.stringify({ titulo: titulo || 'Caderno de Treino Personalizado', tipo: 'personalizado', filtroConfig: config }),
      });
      router.push(`/quizzes/${quiz.id}/resolver`);
    } catch (err: any) {
      alert(err.message || 'Erro ao gerar caderno.');
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-slate-100 pb-32 md:pb-16">
      <Navigation />

      <main className="max-w-4xl mx-auto px-3.5 sm:px-6 md:px-8 py-4 sm:py-6 md:py-10 space-y-4 sm:space-y-6 md:space-y-8 animate-fade-in">
        {/* Cabeçalho de Sessão */}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Central de Treino e Simulação</h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Escolha o formato de resolução adequado ao seu objetivo: estudo contínuo 1 a 1, simulado oficial ou bloco customizado.
          </p>
        </div>

        {/* ─── QUIZ RÁPIDO (Nova secção) ─────────────────────────── */}
        <section className="clean-card rounded-2xl border border-blue-900/40 bg-gradient-to-r from-blue-950/40 to-transparent p-4 sm:p-6 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">flash_on</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-base sm:text-lg font-bold text-white">Quiz Rápido</h2>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-600 text-white border border-blue-500/40">Domínio IA</span>
                </div>
                <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                  Questões priorizadas pelo motor inteligente, uma a uma, com registo no Caderno de Erros.
                </p>
              </div>
            </div>
            <Link
              href="/quizzes/rapido"
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-3 sm:py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-900/30 shrink-0 min-h-[44px]"
            >
              <span className="material-symbols-outlined text-base">play_arrow</span>
              <span>Iniciar Quiz Rápido</span>
            </Link>
          </div>
        </section>

        {/* ─── MODO TREINO SEQUENCIAL (1 a 1) ────────────────────────── */}
        <section className="clean-card rounded-2xl border border-slate-800 p-4 sm:p-7 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">flash_on</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-base sm:text-lg font-bold text-white">Treino Sequencial (1 a 1)</h2>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/40">Recomendado</span>
                </div>
                <p className="text-slate-400 text-xs mt-0.5">
                  Resolução contínua de questões com gabarito estruturado em 5 secções e tabela diagnóstica imediatos.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <select
              value={areaRapido}
              onChange={(e) => setAreaRapido(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[44px]"
            >
              <option value="">Todas as 17 Especialidades Clínicas</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.nome}</option>
              ))}
            </select>
            <button
              onClick={handleCriarRapido}
              disabled={carregandoRapido}
              className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-blue-900/20 min-h-[44px]"
            >
              <span className="material-symbols-outlined text-base">play_arrow</span>
              <span>{carregandoRapido ? 'Iniciando...' : 'Iniciar Treino'}</span>
            </button>
          </div>
        </section>

        {/* ─── SIMULADO GERAL ────────────────────────────────────────── */}
        <section className="clean-card rounded-2xl border border-slate-800 p-6 sm:p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">assignment</span>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-white">Simulado Geral Completo PNA</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              100 questões cronometradas distribuídas aleatoriamente por todos os temas oficiais com cronômetro de prova e pontuação consolidada ao final.
            </p>
          </div>
          <button
            onClick={handleCriarSimulado}
            disabled={carregando}
            className="w-full sm:w-auto px-7 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-[0.99] disabled:opacity-50 text-white font-medium rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 mx-auto border border-slate-700 min-h-[44px]"
          >
            <span className="material-symbols-outlined text-base">timer</span>
            <span>{carregando ? 'Preparando...' : 'Iniciar Simulado (100 questões)'}</span>
          </button>
        </section>

        {/* ─── CADERNO PERSONALIZADO ──────────────────────────────────── */}
        <section className="clean-card rounded-2xl border border-slate-800 p-5 sm:p-7 space-y-5">
          <div className="flex items-center space-x-2.5">
            <span className="material-symbols-outlined text-slate-400 text-xl">tune</span>
            <h3 className="text-sm sm:text-base font-bold text-white">Configurar Caderno Personalizado</h3>
          </div>

          <form onSubmit={handleCriarPersonalizado} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-medium text-slate-400 uppercase">Título do Caderno</label>
                <input
                  type="text"
                  placeholder="Ex: Revisão de Síndromes Coronárias"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[42px]"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-medium text-slate-400 uppercase">Quantidade de Questões</label>
                <select
                  value={totalQuestoes}
                  onChange={(e) => setTotalQuestoes(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[42px]"
                >
                  <option value={10}>10 questões (Rápido)</option>
                  <option value={20}>20 questões (Padrão)</option>
                  <option value={50}>50 questões (Aprofundado)</option>
                  <option value={100}>100 questões (Extenso)</option>
                </select>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-medium text-slate-400 uppercase">Especialidade Clínica</label>
                <select
                  value={areaSelecionada}
                  onChange={(e) => setAreaSelecionada(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[42px]"
                >
                  <option value="">Todas as 17 Especialidades</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>{a.nome}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-medium text-slate-400 uppercase">Nível de Dificuldade</label>
                <select
                  value={dificuldade}
                  onChange={(e) => setDificuldade(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-blue-500 min-h-[42px]"
                >
                  <option value="">Todas as Dificuldades</option>
                  <option value="fácil">Fácil</option>
                  <option value="média">Média</option>
                  <option value="difícil">Difícil</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-[0.99] disabled:opacity-50 text-white font-medium rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 border border-slate-700 min-h-[44px]"
            >
              <span className="material-symbols-outlined text-base">build</span>
              <span>{carregando ? 'Gerando Caderno...' : 'Gerar Caderno Personalizado'}</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
