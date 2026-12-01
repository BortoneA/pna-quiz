'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ReferenceValuesModal from '@/components/ReferenceValuesModal';
import { recordQuestionPerformance, addErrorLog } from '@/utils/spacedRepetition';
import { apiFetch } from '@/utils/api';

interface Questao {
  id: string;
  numero: number;
  enunciado: string;
  respostaCorreta?: string;
  explicacao?: string | null;
  alternativas: Array<{ letra: string; texto: string }>;
}

interface Quiz {
  id: string;
  titulo: string;
  descricao: string;
  tipo: string;
  tempoLimiteMin: number;
  questoes: Questao[];
}

interface Tentativa {
  id: string;
  status: string;
}

export default function ResolverQuiz() {
  const router = useRouter();
  const { id: quizId } = useParams() as { id: string };

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [tentativa, setTentativa] = useState<Tentativa | null>(null);
  const [questaoIndex, setQuestaoIndex] = useState(0);
  const [respostasEscolhidas, setRespostasEscolhidas] = useState<{ [key: string]: string }>({});
  
  // Strikethrough e Flags por questão
  const [riscadas, setRiscadas] = useState<Record<string, Record<string, boolean>>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});

  // Modos de Visualização
  const [modoZen, setModoZen] = useState(false);
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [showQuestionGrid, setShowQuestionGrid] = useState(false);

  // Cronômetro Oficial (Regressivo se tempoLimiteMin > 0 ou Progressivo)
  const [segundos, setSegundos] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const questaoStartTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    let montado = true;
    apiFetch<Quiz>(`/api/quizzes/${quizId}`).then(async (q) => {
      if (!montado) return;
      setQuiz(q);
      const tent = await apiFetch<Tentativa>(`/api/quizzes/${quizId}/tentativa`, { method: 'POST' });
      if (!montado) return;
      setTentativa(tent);

      // Iniciar timer
      timerRef.current = setInterval(() => {
        setSegundos((s) => s + 1);
      }, 1000);
    });

    return () => {
      montado = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizId]);

  // Alternar risco (Strikethrough)
  const handleToggleRiscar = (questaoId: string, letra: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setRiscadas(prev => ({
      ...prev,
      [questaoId]: {
        ...(prev[questaoId] || {}),
        [letra]: !(prev[questaoId]?.[letra])
      }
    }));
  };

  const handleToggleFlag = (questaoId: string) => {
    setFlags(prev => ({ ...prev, [questaoId]: !prev[questaoId] }));
  };

  const handleSelectAlternativa = async (questaoId: string, letra: string) => {
    if (!tentativa) return;
    setRespostasEscolhidas((prev) => ({ ...prev, [questaoId]: letra }));

    const tempoGasto = Math.round((Date.now() - questaoStartTimeRef.current) / 1000);
    try {
      await apiFetch(`/api/tentativas/${tentativa.id}/respostas`, {
        method: 'POST',
        body: JSON.stringify({
          questaoId,
          respostaEscolhida: letra,
          tempoRespostaSeg: tempoGasto,
        }),
      });
    } catch (err) {
      console.error('Falha ao gravar resposta:', err);
    }
  };

  const handleProximaQuestao = () => {
    if (!quiz) return;
    if (questaoIndex < quiz.questoes.length - 1) {
      setQuestaoIndex((i) => i + 1);
      questaoStartTimeRef.current = Date.now();
    }
  };

  const handleQuestaoAnterior = () => {
    if (questaoIndex > 0) {
      setQuestaoIndex((i) => i - 1);
      questaoStartTimeRef.current = Date.now();
    }
  };

  const handleFinalizarSimulado = async () => {
    if (!tentativa || !quiz) return;
    
    const respondidasCount = Object.keys(respostasEscolhidas).length;
    const faltam = quiz.questoes.length - respondidasCount;

    let mensagem = 'Deseja finalizar o simulado e computar o seu resultado oficial?';
    if (faltam > 0) {
      mensagem = `Atenção: Você ainda possui ${faltam} questão(ões) sem resposta. Deseja finalizar mesmo assim?`;
    }

    if (!window.confirm(mensagem)) return;
    if (timerRef.current) clearInterval(timerRef.current);

    // Gravar no Spaced Repetition caso haja respostas corretas disponíveis
    for (const q of quiz.questoes) {
      if (q.respostaCorreta) {
        const escolhida = respostasEscolhidas[q.id] || '';
        const correta = escolhida === q.respostaCorreta;
        recordQuestionPerformance(q.id, correta, escolhida, q.respostaCorreta);
        if (!correta && escolhida !== '') {
          addErrorLog({
            questaoId: q.id,
            questaoNumero: q.numero,
            area: 'Simulado Geral PNA',
            subarea: 'Avaliação Cronometrada',
            dificuldade: 'média',
            motivoErro: 'tempo',
            dataErro: new Date().toISOString()
          });
        }
      }
    }

    try {
      await apiFetch<any>(`/api/tentativas/${tentativa.id}/finalizar`, { method: 'POST' });
      router.push(`/quizzes/tentativas/${tentativa.id}`);
    } catch (err: any) {
      alert(err.message || 'Erro ao finalizar simulado.');
    }
  };

  // Atalhos de Teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (!quiz) return;

      const key = e.key.toUpperCase();
      const currentQuestao = quiz.questoes[questaoIndex];

      // Modo Zen
      if (key === 'Z') {
        e.preventDefault();
        setModoZen(prev => !prev);
        return;
      }

      // Valores de Referência Alt+R
      if (e.altKey && key === 'R') {
        e.preventDefault();
        setRefModalOpen(prev => !prev);
        return;
      }

      // Flag (Tecla F)
      if (key === 'F' && currentQuestao) {
        e.preventDefault();
        handleToggleFlag(currentQuestao.id);
        return;
      }

      // Seleção 1-5 ou A-E
      const letras = ['A', 'B', 'C', 'D', 'E'];
      let idx = -1;
      if (['1', '2', '3', '4', '5'].includes(key)) idx = Number(key) - 1;
      else if (letras.includes(key)) idx = letras.indexOf(key);

      if (currentQuestao && idx >= 0 && idx < currentQuestao.alternativas.length) {
        e.preventDefault();
        handleSelectAlternativa(currentQuestao.id, letras[idx]);
        return;
      }

      // Próxima / Anterior
      if (e.key === 'ArrowRight' || key === 'J') {
        e.preventDefault();
        handleProximaQuestao();
      }
      if (e.key === 'ArrowLeft' || key === 'K') {
        e.preventDefault();
        handleQuestaoAnterior();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quiz, questaoIndex]);

  if (!quiz) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex flex-col justify-center items-center text-slate-400 text-xs">
        <span className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></span>
        <span>Carregando simulado oficial...</span>
      </div>
    );
  }

  const currentQuestao = quiz.questoes[questaoIndex];
  const totalQuestoes = quiz.questoes.length;
  const respondidasCount = Object.keys(respostasEscolhidas).length;
  const progressoPorcentagem = Math.round((respondidasCount / totalQuestoes) * 100);

  const formatarTempo = (totalSegs: number) => {
    const mins = Math.floor(totalSegs / 60);
    const segs = totalSegs % 60;
    return `${mins.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`min-h-screen ${modoZen ? 'bg-[#06090F]' : 'bg-[#0A0E17]'} text-slate-100 flex flex-col justify-between transition-colors`}>
      <ReferenceValuesModal isOpen={refModalOpen} onClose={() => setRefModalOpen(false)} />

      {/* ─── TOPO DO SIMULADO OFICIAL ───────────────────────────────── */}
      {!modoZen && (
        <header className="px-4 sm:px-8 py-3.5 clean-nav border-b border-slate-800 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (window.confirm('Deseja pausar ou sair do simulado? O tempo continuará salvo.')) {
                  router.push('/quizzes');
                }
              }}
              className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              <span className="hidden sm:inline">Pausar</span>
            </button>
            <span className="text-slate-600">|</span>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">{quiz.titulo}</h1>
              <span className="text-[11px] text-slate-400">
                Questão {questaoIndex + 1} de {totalQuestoes} ({respondidasCount} respondidas)
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            {/* Mapa Rápido de Questões */}
            <button
              onClick={() => setShowQuestionGrid(!showQuestionGrid)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center space-x-1"
              title="Grade de navegação de questões"
            >
              <span className="material-symbols-outlined text-sm">grid_view</span>
              <span className="hidden sm:inline">Mapa ({respondidasCount}/{totalQuestoes})</span>
            </button>

            {/* Valores de Referência */}
            <button
              onClick={() => setRefModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-blue-400 flex items-center space-x-1"
              title="Valores de Referência Laboratoriais (Alt+R)"
            >
              <span className="material-symbols-outlined text-sm">biotechnology</span>
              <span className="hidden sm:inline">Valores Ref.</span>
            </button>

            {/* Cronômetro */}
            <div className="flex items-center space-x-1.5 bg-blue-950/70 border border-blue-800/40 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-blue-300">
              <span className="material-symbols-outlined text-sm">timer</span>
              <span>{formatarTempo(segundos)}</span>
            </div>
          </div>
        </header>
      )}

      {/* Grade Flutuante de Questões (Mapa da Prova) */}
      {showQuestionGrid && (
        <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in">
          <div className="bg-[#0D121D] border border-slate-800 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span className="material-symbols-outlined text-blue-400 text-lg">grid_view</span>
                <span>Mapa Geral de Questões do Simulado</span>
              </h3>
              <button
                onClick={() => setShowQuestionGrid(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-5 sm:grid-cols-10 gap-2 p-1">
              {quiz.questoes.map((q, idx) => {
                const isRespondida = !!respostasEscolhidas[q.id];
                const isCurrent = idx === questaoIndex;
                const isFlagged = !!flags[q.id];

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setQuestaoIndex(idx);
                      setShowQuestionGrid(false);
                    }}
                    className={`h-9 rounded-lg text-xs font-bold font-mono transition-all relative flex items-center justify-center ${
                      isCurrent
                        ? 'ring-2 ring-blue-400 bg-blue-600 text-white'
                        : isRespondida
                        ? 'bg-slate-800 border border-slate-700 text-slate-200'
                        : 'bg-slate-900/60 border border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-1 right-1"></span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center space-x-3">
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded bg-slate-800 border border-slate-700"></span>
                  <span>Respondida</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  <span>Sinalizada (Flag)</span>
                </span>
              </div>
              <button
                onClick={() => setShowQuestionGrid(false)}
                className="px-3 py-1 rounded bg-blue-600 text-white font-medium text-xs"
              >
                Continuar Prova
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── ÁREA CENTRAL DA QUESTÃO ─────────────────────────────────── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-5 pb-28 animate-fade-in">
        {/* Barra de Progresso Fina */}
        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
          <div
            className="bg-blue-600 h-full transition-all duration-300"
            style={{ width: `${((questaoIndex + 1) / totalQuestoes) * 100}%` }}
          />
        </div>

        {/* Cabeçalho da Questão */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-mono font-bold text-blue-400 bg-blue-950/80 border border-blue-800/40 px-2.5 py-0.5 rounded-md">
              Item #{questaoIndex + 1}
            </span>
            <span className="text-slate-400 font-mono text-[11px]">{currentQuestao.id}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleToggleFlag(currentQuestao.id)}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                flags[currentQuestao.id]
                  ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="Sinalizar para revisão posterior (F)"
            >
              <span className="material-symbols-outlined text-sm">
                {flags[currentQuestao.id] ? 'bookmark' : 'bookmark_border'}
              </span>
              <span>{flags[currentQuestao.id] ? 'Sinalizada' : 'Marcar (F)'}</span>
            </button>
          </div>
        </div>

        {/* Enunciado */}
        <div className="clean-card rounded-2xl p-4 sm:p-7 border border-slate-800 space-y-3">
          <p className="text-white text-[15px] sm:text-base leading-[1.65] font-medium selection:bg-blue-600 break-words [overflow-wrap:anywhere] text-justify hyphens-auto">
            {currentQuestao.enunciado}
          </p>
        </div>

        {/* Dica de Risco e Atalhos */}
        <div className="hidden sm:flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span>Pressione <kbd className="px-1 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-slate-400">1..5</kbd> para selecionar</span>
          <span>Botão direito do rato para <span className="line-through text-slate-400">eliminar</span> alternativas</span>
        </div>
        <div className="flex sm:hidden items-center justify-between text-[11px] text-slate-500 px-1">
          <span>Toque na opção para selecionar</span>
          <span>Toque em <span className="text-slate-400 font-semibold">✕</span> para riscar</span>
        </div>

        {/* Alternativas */}
        <div className="space-y-2.5">
          {currentQuestao.alternativas.map((alt) => {
            const isEscolhida = respostasEscolhidas[currentQuestao.id] === alt.letra;
            const isRiscada = riscadas[currentQuestao.id]?.[alt.letra];

            return (
              <div
                key={alt.letra}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectAlternativa(currentQuestao.id, alt.letra)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectAlternativa(currentQuestao.id, alt.letra);
                  }
                }}
                onContextMenu={(e) => handleToggleRiscar(currentQuestao.id, alt.letra, e)}
                className={`w-full flex items-start gap-2.5 sm:gap-3.5 p-3.5 sm:p-4 rounded-xl border text-left text-[14px] sm:text-sm transition-all min-h-[52px] relative cursor-pointer active:scale-[0.99] select-none overflow-hidden ${
                  isEscolhida
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                    : isRiscada
                    ? 'opacity-40 bg-slate-900/40 border-slate-800/50 text-slate-500 line-through'
                    : 'clean-card border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span
                  className={`w-7 h-7 min-w-[1.75rem] rounded-lg flex items-center justify-center shrink-0 font-bold text-xs mt-0.5 ${
                    isEscolhida
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {alt.letra}
                </span>

                <span className="flex-1 min-w-0 leading-relaxed break-words">{alt.texto}</span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleRiscar(currentQuestao.id, alt.letra);
                  }}
                  aria-label={`Riscar alternativa ${alt.letra}`}
                  className={`shrink-0 self-start min-w-[32px] min-h-[32px] flex items-center justify-center text-xs rounded-lg border transition-colors ${
                    isRiscada
                      ? 'bg-slate-800 border-slate-700 text-slate-300'
                      : 'border-slate-800/70 bg-slate-900/50 text-slate-500 hover:text-slate-300'
                  }`}
                  title="Eliminar alternativa"
                >
                  {isRiscada ? '↩' : '✕'}
                </button>
              </div>
            );
          })}
        </div>
      </main>

      {/* ─── BARRA DE NAVEGAÇÃO INFERIOR DO SIMULADO ─────────────────── */}
      <footer className="fixed bottom-0 left-0 right-0 clean-nav border-t border-slate-800 px-4 sm:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-30 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            disabled={questaoIndex === 0}
            onClick={handleQuestaoAnterior}
            className="flex items-center space-x-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-[0.99] disabled:opacity-30 rounded-xl text-xs font-semibold text-white transition-all border border-slate-700"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Anterior</span>
            <kbd className="hidden sm:inline text-[10px] text-slate-400 font-mono">K</kbd>
          </button>

          <div className="flex items-center space-x-3">
            {questaoIndex === totalQuestoes - 1 ? (
              <button
                onClick={handleFinalizarSimulado}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] rounded-xl text-xs sm:text-sm font-bold text-white transition-all shadow-md shadow-emerald-900/30 flex items-center space-x-1.5"
              >
                <span className="material-symbols-outlined text-base">check_circle</span>
                <span>Finalizar Simulado Oficial</span>
              </button>
            ) : (
              <button
                onClick={handleProximaQuestao}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] rounded-xl text-xs font-semibold text-white transition-all shadow-md shadow-blue-900/20 flex items-center space-x-1.5"
              >
                <span>Próxima</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                <kbd className="hidden sm:inline text-[10px] text-blue-200 font-mono">J</kbd>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
