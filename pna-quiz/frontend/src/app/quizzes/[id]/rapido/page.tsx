'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import confetti from 'canvas-confetti';
import ReferenceValuesModal from '@/components/ReferenceValuesModal';
import ClinicalExplanationView from '@/components/ClinicalExplanationView';
import FlashcardBuilderCard from '@/components/FlashcardBuilderCard';
import ThemeMasteryPrompt from '@/components/ThemeMasteryPrompt';
import { recordQuestionPerformance, addErrorLog } from '@/utils/spacedRepetition';
import { apiFetch } from '@/utils/api';

interface Alternativa { letra: string; texto: string; }

interface Questao {
  id: string;
  numero: number;
  enunciado: string;
  respostaCorreta: string;
  explicacao: string;
  nivelDeDificuldade?: string;
  subarea?: {
    id: number;
    nome: string;
    capitulo?: {
      id: number;
      nome: string;
      area?: {
        id: number;
        nome: string;
      };
    };
  };
  alternativas: Alternativa[];
}

interface Quiz { id: string; titulo: string; filtroConfig?: any; }
interface Tentativa { id: string; status: string; }
type Fase = 'selecionando' | 'confirmando' | 'revelado';
interface Stats { respondidas: number; acertos: number; erros: number; }

export default function SuperRapido() {
  const router = useRouter();
  const { id: quizId } = useParams() as { id: string };
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [tentativa, setTentativa] = useState<Tentativa | null>(null);

  // Questão e Navegação
  const [questaoAtual, setQuestaoAtual] = useState<Questao | null>(null);
  const [vistasIds, setVistasIds] = useState<string[]>([]);
  const [carregandoQuestao, setCarregandoQuestao] = useState(true);

  // Estados de Interação
  const [fase, setFase] = useState<Fase>('selecionando');
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [riscadas, setRiscadas] = useState<Record<string, boolean>>({});
  const [flagged, setFlagged] = useState(false);
  const [stats, setStats] = useState<Stats>({ respondidas: 0, acertos: 0, erros: 0 });
  const [salvando, setSalvando] = useState(false);
  const [encerrado, setEncerrado] = useState(false);
  const [shakeErro, setShakeErro] = useState(false);

  // Modos de Visualização: Modo Zen e Modal de Valores de Referência
  const [modoZen, setModoZen] = useState(false);
  const [refModalOpen, setRefModalOpen] = useState(false);

  // Feedback do Caderno de Erros
  const [showErrorReasonModal, setShowErrorReasonModal] = useState(false);
  const [selectedErrorReason, setSelectedErrorReason] = useState<'conceito' | 'interpretacao' | 'atencao' | 'tempo' | 'chute'>('conceito');
  const [errorNote, setErrorNote] = useState('');
  const [savedErrorToast, setSavedErrorToast] = useState(false);

  // Tempo de resposta
  const startTimeRef = useRef<number>(Date.now());

  // 1. Carregar Quiz e Tentativa Inicial
  useEffect(() => {
    let montado = true;
    apiFetch<Quiz>(`/api/quizzes/${quizId}`)
      .then(async (q) => {
        if (!montado) return;
        setQuiz(q);
        const tent = await apiFetch<Tentativa>(`/api/quizzes/${quizId}/tentativa`, { method: 'POST' });
        if (montado) setTentativa(tent);
      })
      .catch((err) => console.error('Erro ao inicializar sessão:', err));

    return () => { montado = false; };
  }, [quizId]);

  // 2. Buscar Próxima Questão
  const carregarProxima = useCallback(async (excluirIds: string[]) => {
    setCarregandoQuestao(true);
    setFase('selecionando');
    setSelecionada(null);
    setRiscadas({});
    setFlagged(false);
    setShowErrorReasonModal(false);
    startTimeRef.current = Date.now();

    try {
      const q = await apiFetch<Questao>(
        `/api/quizzes/${quizId}/proxima-questao?excluir=${excluirIds.join(',')}`
      );
      setQuestaoAtual(q);
      setVistasIds((prev) => [...prev, q.id]);
    } catch {
      setEncerrado(true);
    } finally {
      setCarregandoQuestao(false);
    }
  }, [quizId]);

  useEffect(() => {
    if (tentativa && vistasIds.length === 0) {
      carregarProxima([]);
    }
  }, [tentativa, vistasIds.length, carregarProxima]);

  // 3. Alternar risco (Strikethrough) com botão direito ou tecla R
  const handleToggleRiscar = (letra: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (fase === 'revelado') return;
    setRiscadas((prev) => ({ ...prev, [letra]: !prev[letra] }));
  };

  // 4. Selecionar Alternativa
  const handleSelecionar = (letra: string) => {
    if (fase === 'revelado') return;
    setSelecionada(letra);
    setFase('confirmando');
  };

  // 5. Confirmar Resposta e Gravar no Spaced Repetition
  const handleConfirmar = async () => {
    if (!questaoAtual || !tentativa || !selecionada || salvando) return;
    setSalvando(true);

    const correta = selecionada === questaoAtual.respostaCorreta;
    const tempoRespostaSeg = Math.round((Date.now() - startTimeRef.current) / 1000);

    // Gravar no Spaced Repetition (Algoritmo SM-2 SuperMemo)
    recordQuestionPerformance(
      questaoAtual.id,
      correta,
      selecionada,
      questaoAtual.respostaCorreta,
      tempoRespostaSeg
    );

    // Se errou, abre modal sutil para catalogar no Caderno de Erros
    if (!correta) {
      setShowErrorReasonModal(true);
    }

    try {
      await apiFetch(`/api/tentativas/${tentativa.id}/respostas`, {
        method: 'POST',
        body: JSON.stringify({
          questaoId: questaoAtual.id,
          respostaEscolhida: selecionada,
          tempoRespostaSeg,
        }),
      });

      setStats((prev) => ({
        respondidas: prev.respondidas + 1,
        acertos: correta ? prev.acertos + 1 : prev.acertos,
        erros: correta ? prev.erros : prev.erros + 1,
      }));

      setFase('revelado');

      if (correta) {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.8 },
          colors: ['#10B981', '#3B82F6', '#F59E0B'],
        });
      } else {
        setShakeErro(true);
        setTimeout(() => setShakeErro(false), 500);
      }
    } catch (err) {
      console.error('Falha ao gravar resposta:', err);
      setFase('revelado');
    } finally {
      setSalvando(false);
    }
  };

  // 6. Salvar no Caderno de Erros
  const handleSalvarCadernoErros = () => {
    if (!questaoAtual) return;
    addErrorLog({
      questaoId: questaoAtual.id,
      questaoNumero: questaoAtual.numero,
      area: questaoAtual.subarea?.capitulo?.area?.nome || 'Clínica',
      subarea: questaoAtual.subarea?.nome || '',
      dificuldade: questaoAtual.nivelDeDificuldade || 'média',
      motivoErro: selectedErrorReason,
      anotacaoPessoal: errorNote,
      dataErro: new Date().toISOString()
    });
    setShowErrorReasonModal(false);
    setSavedErrorToast(true);
    setTimeout(() => setSavedErrorToast(false), 3000);
  };

  // 7. Atalhos de Teclado Profissionais (Power-User)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Evitar atalhos se estiver digitando em campo de texto
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      const key = e.key.toUpperCase();

      // Tecla Z: Modo Zen
      if (key === 'Z') {
        e.preventDefault();
        setModoZen(prev => !prev);
        return;
      }

      // Tecla R: Abrir modal de valores de referência (quando não houver letra R)
      if (e.altKey && key === 'R') {
        e.preventDefault();
        setRefModalOpen(prev => !prev);
        return;
      }

      // Teclas 1-5 ou A-E para escolher opção
      if (fase !== 'revelado' && questaoAtual) {
        const letras = ['A', 'B', 'C', 'D', 'E'];
        let idx = -1;
        if (['1', '2', '3', '4', '5'].includes(key)) idx = Number(key) - 1;
        else if (letras.includes(key)) idx = letras.indexOf(key);

        if (idx >= 0 && idx < questaoAtual.alternativas.length) {
          e.preventDefault();
          handleSelecionar(letras[idx]);
          return;
        }
      }

      // ENTER ou ESPAÇO: Confirmar ou Avançar
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (fase === 'confirmando') {
          handleConfirmar();
        } else if (fase === 'revelado') {
          carregarProxima(vistasIds);
        }
      }

      // Tecla F: Flag / Sinalizar
      if (key === 'F') {
        e.preventDefault();
        setFlagged(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fase, questaoAtual, vistasIds, carregarProxima]);

  return (
    <div className={`min-h-screen ${modoZen ? 'bg-[#06090F]' : 'bg-[#0A0E17]'} text-slate-100 flex flex-col justify-between transition-colors`}>
      <ReferenceValuesModal isOpen={refModalOpen} onClose={() => setRefModalOpen(false)} />

      {/* ─── BARRA SUPERIOR ────────────────────────────────────────── */}
      {!modoZen && (
        <header className="px-3.5 sm:px-8 py-3 clean-nav border-b border-slate-800 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <button
              onClick={() => router.push('/quizzes')}
              className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 shrink-0 min-h-[36px]"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              <span className="hidden sm:inline">Encerrar Treino</span>
            </button>
            <span className="text-slate-600 shrink-0">|</span>
            <div className="flex items-center space-x-2 min-w-0">
              <span className="text-xs sm:text-sm font-bold text-white truncate">{quiz?.titulo || 'Treino Sequencial'}</span>
              <span className="hidden md:inline text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/40 shrink-0">
                Spaced Repetition Ativo
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Placar de Resolução */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs font-mono bg-slate-900 border border-slate-800 px-2 sm:px-3 py-1 rounded-lg">
              <span className="text-emerald-400 font-bold">{stats.acertos}✓</span>
              <span className="text-slate-600">/</span>
              <span className="text-rose-400 font-bold">{stats.erros}✗</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <span className="hidden sm:inline text-slate-300 font-bold">{stats.respondidas} total</span>
            </div>

            {/* Ações e Atalhos */}
            <button
              onClick={() => setRefModalOpen(true)}
              className="w-9 h-9 sm:w-auto sm:h-auto sm:p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-blue-400 transition-colors flex items-center justify-center"
              title="Valores de Referência (Alt+R)"
            >
              <span className="material-symbols-outlined text-lg">biotechnology</span>
            </button>

            <button
              onClick={() => setModoZen(true)}
              className="hidden sm:flex px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-xs items-center space-x-1"
              title="Modo Zen (Tecla Z)"
            >
              <span className="material-symbols-outlined text-sm">fullscreen</span>
              <span>Modo Zen</span>
              <kbd className="text-[10px] text-slate-500 font-mono">Z</kbd>
            </button>
          </div>
        </header>
      )}

      {/* Botão para Sair do Modo Zen Flutuante */}
      {modoZen && (
        <button
          onClick={() => setModoZen(false)}
          className="fixed top-4 right-4 z-40 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 hover:text-white backdrop-blur-md flex items-center space-x-1.5 shadow-xl"
        >
          <span className="material-symbols-outlined text-sm">fullscreen_exit</span>
          <span>Sair do Modo Zen (Z)</span>
        </button>
      )}

      {/* ─── CORPO PRINCIPAL DA QUESTÃO ───────────────────────────── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6 pb-28">
        {carregandoQuestao ? (
          <div className="py-20 text-center space-y-3">
            <span className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin inline-block"></span>
            <p className="text-xs text-slate-400">Carregando próxima questão selecionada pelo motor clínico...</p>
          </div>
        ) : encerrado || !questaoAtual ? (
          <div className="py-16 text-center space-y-4 clean-card rounded-2xl p-8 border border-slate-800">
            <span className="material-symbols-outlined text-emerald-400 text-5xl">task_alt</span>
            <h2 className="text-xl font-bold text-white">Treino de Hoje Concluído!</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Todas as questões prioritárias para este bloco foram resolvidas. O algoritmo de Spaced Repetition reagendou os seus erros e reforços.
            </p>
            <div className="pt-4 flex justify-center space-x-3">
              <button
                onClick={() => carregarProxima([])}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs"
              >
                Continuar Treinando Questões
              </button>
              <button
                onClick={() => router.push('/desempenho')}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700"
              >
                Ver Relatório de Desempenho
              </button>
            </div>
          </div>
        ) : (
          <div className={`space-y-5 ${shakeErro ? 'animate-shake' : 'animate-fade-in'}`}>
            {/* Faixa de Identificação da Questão */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-blue-400 bg-blue-950/80 border border-blue-800/40 px-2.5 py-0.5 rounded-md">
                  {questaoAtual.id}
                </span>
                <span className="text-slate-400 font-medium">
                  {questaoAtual.subarea?.capitulo?.area?.nome || 'Especialidade Clínica'}
                </span>
                {questaoAtual.subarea?.nome && (
                  <>
                    <span className="text-slate-600">/</span>
                    <span className="text-slate-500 truncate max-w-[220px]">{questaoAtual.subarea.nome}</span>
                  </>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {/* Dificuldade */}
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                  questaoAtual.nivelDeDificuldade === 'fácil'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                    : questaoAtual.nivelDeDificuldade === 'difícil'
                    ? 'bg-rose-950 text-rose-400 border border-rose-800/40'
                    : 'bg-amber-950 text-amber-400 border border-amber-800/40'
                }`}>
                  {questaoAtual.nivelDeDificuldade || 'média'}
                </span>

                {/* Flag / Sinalizador */}
                <button
                  onClick={() => setFlagged(!flagged)}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    flagged ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300'
                  }`}
                  title="Sinalizar questão para revisão (F)"
                >
                  <span className="material-symbols-outlined text-base">
                    {flagged ? 'bookmark' : 'bookmark_border'}
                  </span>
                </button>
              </div>
            </div>

            {/* Enunciado do Caso Clínico */}
            <div className="clean-card rounded-2xl p-4 sm:p-7 border border-slate-800 space-y-3">
              <p className="text-white text-[15px] sm:text-base leading-[1.65] font-medium selection:bg-blue-600 break-words [overflow-wrap:anywhere] text-justify hyphens-auto">
                {questaoAtual.enunciado}
              </p>
            </div>

            {/* Dica de Strikethrough e Atalhos */}
            <div className="hidden sm:flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>Selecione a opção com <kbd className="px-1 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-slate-400">1..5</kbd> ou clique</span>
              <span>Clique com botão direito para <span className="line-through text-slate-400">riscar</span> alternativas</span>
            </div>
            <div className="flex sm:hidden items-center justify-between text-[11px] text-slate-500 px-1">
              <span>Toque na opção para selecionar</span>
              <span>Toque em <span className="text-slate-400 font-semibold">✕</span> para riscar</span>
            </div>

            {/* Lista de Alternativas */}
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
                    onContextMenu={(e) => handleToggleRiscar(alt.letra, e)}
                    className={`w-full flex items-start gap-2.5 sm:gap-3 p-3.5 sm:p-4 rounded-xl border text-left text-[14px] sm:text-sm transition-all min-h-[52px] overflow-hidden select-none ${
                      revelado ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                    } ${
                      isCorreta
                        ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200 shadow-md shadow-emerald-900/10'
                        : isErradaEscolhida
                        ? 'bg-rose-950/40 border-rose-500/80 text-rose-200'
                        : isSelected
                        ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                        : isRiscada
                        ? 'opacity-40 bg-slate-900/40 border-slate-800/50 text-slate-500 line-through'
                        : 'clean-card border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 min-w-[1.75rem] rounded-lg flex items-center justify-center shrink-0 font-bold text-xs mt-0.5 ${
                        isCorreta
                          ? 'bg-emerald-500 text-black'
                          : isErradaEscolhida
                          ? 'bg-rose-500 text-white'
                          : isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {alt.letra}
                    </span>

                    <span className="flex-1 min-w-0 leading-relaxed break-words">{alt.texto}</span>

                    {/* Botão sutil para riscar no Mobile */}
                    {!revelado && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleRiscar(alt.letra);
                        }}
                        className={`shrink-0 self-start min-w-[32px] min-h-[32px] flex items-center justify-center text-xs rounded-lg border transition-colors ${
                          isRiscada
                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                            : 'border-slate-800/70 bg-slate-900/50 text-slate-500 hover:text-slate-300'
                        }`}
                        title="Riscar alternativa eliminada"
                        aria-label={`Riscar alternativa ${alt.letra}`}
                      >
                        {isRiscada ? '↩' : '✕'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Painel de Justificação Clínica Completa (Após Revelar Gabarito) */}
            {fase === 'revelado' && questaoAtual.explicacao && (
              <div className="space-y-4">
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
                  area={questaoAtual.subarea?.capitulo?.area?.nome}
                  subarea={questaoAtual.subarea?.nome}
                />

                <ThemeMasteryPrompt
                  key={`theme-${questaoAtual.id}`}
                  questaoId={questaoAtual.id}
                  area={questaoAtual.subarea?.capitulo?.area?.nome}
                  subarea={questaoAtual.subarea?.nome}
                />

                {/* Modal sutil de Anotação no Caderno de Erros */}
                {showErrorReasonModal && (
                  <div className="clean-card rounded-2xl border border-amber-900/40 bg-slate-900/70 p-5 space-y-3.5 shadow-lg animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 flex items-center space-x-1.5">
                        <span className="material-symbols-outlined text-sm">bookmark_add</span>
                        <span>Registrar no Caderno de Erros</span>
                      </span>
                      <button
                        onClick={() => setShowErrorReasonModal(false)}
                        className="text-slate-500 hover:text-slate-300 text-xs"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      {[
                        { id: 'conceito', label: 'Conceito Teórico' },
                        { id: 'interpretacao', label: 'Interpretação' },
                        { id: 'atencao', label: 'Falta de Atenção' },
                        { id: 'tempo', label: 'Pressão de Tempo' },
                        { id: 'chute', label: 'Chute / Dúvida' }
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setSelectedErrorReason(m.id as any)}
                          className={`p-2 rounded-lg border text-center text-[11px] font-medium transition-all ${
                            selectedErrorReason === m.id
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="Anotação de revisão (ex: rever tabela de KDIGO vs diuréticos)..."
                        value={errorNote}
                        onChange={(e) => setErrorNote(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        onClick={handleSalvarCadernoErros}
                        className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shrink-0"
                      >
                        Salvar Anotação
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ─── BARRA INFERIOR DE CONFIRMAÇÃO E PRÓXIMA ────────────────── */}
      <footer className="fixed bottom-0 left-0 right-0 clean-nav border-t border-slate-800 px-4 sm:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-40 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="text-xs text-slate-400 hidden sm:block">
            {fase === 'selecionando' && 'Selecione uma opção'}
            {fase === 'confirmando' && 'Opção selecionada. Pressione Enter para confirmar.'}
            {fase === 'revelado' && 'Gabarito e justificação disponíveis. Pressione Espaço para avançar.'}
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            {fase === 'confirmando' && (
              <button
                onClick={handleConfirmar}
                disabled={salvando}
                className="w-full sm:w-auto px-7 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-blue-900/30 flex items-center justify-center space-x-2"
              >
                <span>{salvando ? 'Computando...' : 'Confirmar Resposta'}</span>
                <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-blue-700 text-[10px] font-mono text-white">ENTER</kbd>
              </button>
            )}

            {fase === 'revelado' && (
              <button
                onClick={() => carregarProxima(vistasIds)}
                className="w-full sm:w-auto px-7 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-semibold rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-emerald-900/30 flex items-center justify-center space-x-2"
              >
                <span>Próxima Questão</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
                <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-emerald-700 text-[10px] font-mono text-white">ESPAÇO</kbd>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Toast de Confirmação do Caderno de Erros */}
      {savedErrorToast && (
        <div className="fixed bottom-20 right-6 z-50 flex items-center space-x-2 bg-slate-900 border border-amber-500/40 text-amber-300 px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md animate-fade-in text-xs font-semibold">
          <span className="material-symbols-outlined text-base text-amber-400">check_circle</span>
          <span>Adicionado ao Caderno de Erros com sucesso!</span>
        </div>
      )}
    </div>
  );
}
