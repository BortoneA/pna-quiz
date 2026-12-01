'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navigation from '@/components/Navigation';
import SpellCheckModal from '@/components/SpellCheckModal';
import ExplanationModal from '@/components/ExplanationModal';
import ClinicalExplanationView from '@/components/ClinicalExplanationView';
import {
  apiFetch,
  corrigirOrtografiaComAi,
  gerarExplicacaoComAi,
  OrtografiaResponse,
  ExplicacaoResponse,
} from '@/utils/api';
import Link from 'next/link';

interface Alternativa {
  letra: string;
  texto: string;
}

interface Questao {
  id: string;
  numero: number;
  enunciado: string;
  respostaCorreta: string;
  explicacao: string;
  alternativas: Alternativa[];
}

interface Resposta {
  id: string;
  questaoId: string;
  respostaEscolhida: string;
  correta: boolean;
  tempoRespostaSeg: number;
  questao: Questao;
}

interface Tentativa {
  id: string;
  status: string;
  totalQuestoes: number;
  totalAcertos: number;
  totalErros: number;
  tempoTotalSeg: number;
  xpGanho: number;
  iniciadoEm: string;
  concluidoEm: string;
  respostas: Resposta[];
  quiz?: {
    titulo: string;
  };
}

export default function RevisarTentativa() {
  const { id: tentativaId } = useParams() as { id: string };
  const [tentativa, setTentativa] = useState<Tentativa | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Estados de IA na Revisão
  const [spellCheckTarget, setSpellCheckTarget] = useState<Questao | null>(null);
  const [spellCheckModalOpen, setSpellCheckModalOpen] = useState(false);
  const [spellCheckResult, setSpellCheckResult] = useState<OrtografiaResponse | null>(null);
  const [spellCheckLoading, setSpellCheckLoading] = useState(false);
  const [spellCheckError, setSpellCheckError] = useState<string | null>(null);

  const [explanationTarget, setExplanationTarget] = useState<Questao | null>(null);
  const [explanationModalOpen, setExplanationModalOpen] = useState(false);
  const [explanationResult, setExplanationResult] = useState<ExplicacaoResponse | null>(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);

  const [toast, setToast] = useState<{ mensagem: string; tipo: 'sucesso' | 'erro' } | null>(null);

  const exibirToast = (mensagem: string, tipo: 'sucesso' | 'erro' = 'sucesso') => {
    setToast({ mensagem, tipo });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleAbrirSpellCheck = async (q: Questao) => {
    setSpellCheckTarget(q);
    setSpellCheckResult(null);
    setSpellCheckError(null);
    setSpellCheckLoading(true);
    setSpellCheckModalOpen(true);

    try {
      const res = await corrigirOrtografiaComAi(q.id, q.enunciado);
      setSpellCheckResult(res);
    } catch (err: any) {
      setSpellCheckError(err.message || 'Falha ao processar correção ortográfica.');
    } finally {
      setSpellCheckLoading(false);
    }
  };

  const handleReexecutarSpellCheck = async (chave?: string, model?: string) => {
    if (!spellCheckTarget) return;
    setSpellCheckError(null);
    setSpellCheckLoading(true);

    try {
      const res = await corrigirOrtografiaComAi(spellCheckTarget.id, spellCheckTarget.enunciado, chave, model);
      setSpellCheckResult(res);
    } catch (err: any) {
      setSpellCheckError(err.message || 'Falha ao processar correção ortográfica.');
    } finally {
      setSpellCheckLoading(false);
    }
  };

  const handleAbrirExplicacao = async (q: Questao) => {
    setExplanationTarget(q);
    setExplanationResult(null);
    setExplanationError(null);
    setExplanationLoading(true);
    setExplanationModalOpen(true);

    try {
      const res = await gerarExplicacaoComAi(q.id);
      setExplanationResult(res);
    } catch (err: any) {
      setExplanationError(err.message || 'Falha ao gerar explicação médica.');
    } finally {
      setExplanationLoading(false);
    }
  };

  const handleReexecutarExplicacao = async (chave?: string, model?: string) => {
    if (!explanationTarget) return;
    setExplanationError(null);
    setExplanationLoading(true);

    try {
      const res = await gerarExplicacaoComAi(explanationTarget.id, chave, model);
      setExplanationResult(res);
    } catch (err: any) {
      setExplanationError(err.message || 'Falha ao gerar explicação médica.');
    } finally {
      setExplanationLoading(false);
    }
  };

  const handleAprovarSpellCheck = (enunciadoCorrigido: string) => {
    if (!spellCheckTarget || !tentativa) return;
    setTentativa({
      ...tentativa,
      respostas: tentativa.respostas.map((r) =>
        r.questao.id === spellCheckTarget.id
          ? { ...r, questao: { ...r.questao, enunciado: enunciadoCorrigido } }
          : r
      ),
    });
    setSpellCheckModalOpen(false);
    exibirToast('Enunciado corrigido e salvo no banco de dados com sucesso!');
  };

  const handleAprovarExplicacao = (novaExplicacao: string) => {
    if (!explanationTarget || !tentativa) return;
    setTentativa({
      ...tentativa,
      respostas: tentativa.respostas.map((r) =>
        r.questao.id === explanationTarget.id
          ? { ...r, questao: { ...r.questao, explicacao: novaExplicacao } }
          : r
      ),
    });
    setExplanationModalOpen(false);
    exibirToast('Explicação clínica salva no banco de dados com sucesso!');
  };

  useEffect(() => {
    apiFetch<Tentativa>(`/api/tentativas/${tentativaId}`)
      .then((data) => {
        setTentativa(data);
        setCarregando(false);
      })
      .catch(() => {
        setCarregando(false);
      });
  }, [tentativaId]);

  if (carregando) {
    return (
      <div className="min-h-screen bg-surface-primary flex flex-col justify-center items-center">
        <span className="material-symbols-outlined text-brand-indigo animate-spin text-5xl">
          sync
        </span>
        <p className="mt-4 text-text-secondary text-sm font-medium">Carregando resultado...</p>
      </div>
    );
  }

  if (!tentativa) {
    return (
      <div className="min-h-screen bg-surface-primary pb-24 md:pb-6">
        <Navigation />
        <main className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <span className="material-symbols-outlined text-feedback-danger text-5xl">
            error
          </span>
          <h2 className="text-xl font-bold text-white">Sessão não encontrada</h2>
          <p className="text-text-secondary text-sm">
            Não conseguimos localizar as informações desta tentativa de quiz.
          </p>
          <Link href="/" className="inline-block px-4 py-2 bg-brand-indigo rounded-lg text-white font-semibold text-xs">
            Voltar ao Dashboard
          </Link>
        </main>
      </div>
    );
  }

  // Formatar tempo
  const formatarTempo = (totalSegs: number) => {
    const mins = Math.floor(totalSegs / 60);
    const segs = totalSegs % 60;
    return `${mins}m ${segs}s`;
  };

  const taxaAcerto = Math.round((tentativa.totalAcertos / tentativa.totalQuestoes) * 100);

  return (
    <div className="min-h-screen bg-surface-primary pb-24 md:pb-6">
      <Navigation />

      <main className="max-w-4xl mx-auto px-3.5 sm:px-4 md:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* Banner de Resultados */}
        <section className="bg-surface-card p-4 sm:p-6 md:p-8 rounded-2xl border border-surface-accent space-y-5 sm:space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-black text-white">Resumo do Desempenho</h2>
              <p className="text-text-secondary text-xs md:text-sm font-medium">
                {tentativa.quiz?.titulo || 'Quiz concluído'}
              </p>
            </div>
            <span className="material-symbols-outlined text-feedback-success text-4xl">
              check_circle
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Metrica: Acertos */}
            <div className="bg-surface-primary p-4 rounded-xl border border-surface-accent/60 text-center">
              <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Precisão</span>
              <span className="text-2xl font-black text-white">{taxaAcerto}%</span>
            </div>
            {/* Metrica: Acertos / Total */}
            <div className="bg-surface-primary p-4 rounded-xl border border-surface-accent/60 text-center">
              <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Acertos</span>
              <span className="text-2xl font-black text-white">{tentativa.totalAcertos} / {tentativa.totalQuestoes}</span>
            </div>
            {/* Metrica: Tempo */}
            <div className="bg-surface-primary p-4 rounded-xl border border-surface-accent/60 text-center">
              <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Tempo Total</span>
              <span className="text-2xl font-black text-white">{formatarTempo(tentativa.tempoTotalSeg)}</span>
            </div>
            {/* Metrica: XP */}
            <div className="bg-surface-primary p-4 rounded-xl border border-surface-accent/60 text-center">
              <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">XP Concedido</span>
              <span className="text-2xl font-black text-feedback-success">+{tentativa.xpGanho} XP</span>
            </div>
          </div>

          <div className="flex justify-center">
            <Link
              href="/"
              className="px-6 py-2.5 bg-brand-indigo hover:bg-brand-indigo/90 text-white text-xs font-bold rounded-lg transition-all-custom"
            >
              Voltar ao Painel Geral
            </Link>
          </div>
        </section>

        {/* Revisão de Questão por Questão */}
        <section className="space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <span className="material-symbols-outlined text-text-secondary text-xl">fact_check</span>
            <span>Revisão Detalhada de Questões</span>
          </h3>

          <div className="space-y-6">
            {tentativa.respostas.map((resp, index) => {
              const q = resp.questao;
              return (
                <div key={resp.id} className="bg-surface-card rounded-2xl border border-surface-accent p-4 sm:p-6 space-y-4 shadow-sm">
                  {/* Cabeçalho da questão */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-secondary">
                      Questão {index + 1} de {tentativa.totalQuestoes}
                    </span>
                    <div className="flex items-center flex-wrap gap-2">
                      <button
                        onClick={() => handleAbrirSpellCheck(q)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:text-white bg-amber-950/40 hover:bg-amber-900/60 border border-amber-800/50 rounded-lg flex items-center space-x-1 transition-all active:scale-95"
                        title="Corrigir erros ortográficos sem alterar o sentido clínico"
                      >
                        <span className="material-symbols-outlined text-[13px]">spellcheck</span>
                        <span>Ortografia (IA)</span>
                      </button>

                      <button
                        onClick={() => handleAbrirExplicacao(q)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-indigo-300 hover:text-white bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-800/50 rounded-lg flex items-center space-x-1 transition-all active:scale-95"
                        title="Gerar ou auditar explicação médica no modelo PNA"
                      >
                        <span className="material-symbols-outlined text-[13px]">neurology</span>
                        <span>Explicação PNA (IA)</span>
                      </button>

                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          resp.correta
                            ? 'bg-feedback-success/20 text-feedback-success'
                            : 'bg-feedback-danger/20 text-feedback-danger'
                        }`}
                      >
                        {resp.correta ? 'Acertou' : 'Errou'}
                      </span>
                    </div>
                  </div>

                  {/* Enunciado */}
                  <p className="text-white text-sm md:text-base leading-relaxed font-semibold text-justify hyphens-auto">
                    {q.enunciado}
                  </p>

                  {/* Alternativas */}
                  <div className="space-y-2.5">
                    {q.alternativas.map((alt) => {
                      const isEscolhida = resp.respostaEscolhida === alt.letra;
                      const isCorreta = q.respostaCorreta === alt.letra;
                      
                      let style = 'bg-surface-primary/50 border-surface-accent/60 text-text-secondary';
                      if (isCorreta) {
                        style = 'bg-feedback-success/15 border-feedback-success text-feedback-success font-semibold';
                      } else if (isEscolhida) {
                        style = 'bg-feedback-danger/15 border-feedback-danger text-feedback-danger font-semibold';
                      }

                      return (
                        <div
                          key={alt.letra}
                          className={`flex items-start space-x-3 p-3 border rounded-xl text-xs md:text-sm ${style}`}
                        >
                          <span
                            className={`font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs ${
                              isCorreta
                                ? 'bg-feedback-success text-white'
                                : isEscolhida
                                ? 'bg-feedback-danger text-white'
                                : 'bg-surface-accent text-text-secondary'
                            }`}
                          >
                            {alt.letra}
                          </span>
                          <span className="leading-relaxed">{alt.texto}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explicação Clínica e Análise de Alternativas */}
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Gabarito Oficial e Revisão Clínica
                      </span>
                      <button
                        onClick={() => handleAbrirExplicacao(q)}
                        className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">auto_awesome</span>
                        <span>{q.explicacao ? 'Aprimorar com IA' : 'Gerar Explicação PNA'}</span>
                      </button>
                    </div>
                    {q.explicacao ? (
                      <ClinicalExplanationView
                        explicacao={q.explicacao}
                        respostaCorreta={q.respostaCorreta}
                        alternativas={q.alternativas}
                      />
                    ) : (
                      <div className="p-4 bg-surface-primary/80 border border-surface-accent/70 rounded-xl">
                        <p className="text-text-secondary/60 text-xs italic">
                          Nenhuma explicação cadastrada para esta questão ainda. Clique em "Gerar Explicação PNA" para criar com o Gemini.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Modal de Correção Ortográfica */}
      {spellCheckTarget && (
        <SpellCheckModal
          isOpen={spellCheckModalOpen}
          onClose={() => setSpellCheckModalOpen(false)}
          questaoId={spellCheckTarget.id}
          enunciadoOriginal={spellCheckTarget.enunciado}
          resultado={spellCheckResult}
          loading={spellCheckLoading}
          erro={spellCheckError}
          onReexecutar={handleReexecutarSpellCheck}
          onAprovado={handleAprovarSpellCheck}
        />
      )}

      {/* Modal de Explicação PNA */}
      {explanationTarget && (
        <ExplanationModal
          isOpen={explanationModalOpen}
          onClose={() => setExplanationModalOpen(false)}
          questaoId={explanationTarget.id}
          resultado={explanationResult}
          loading={explanationLoading}
          erro={explanationError}
          onReexecutar={handleReexecutarExplicacao}
          onAprovado={handleAprovarExplicacao}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.tipo === 'sucesso'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/95 border-red-500/50 text-red-200'
          }`}
        >
          <span className="material-symbols-outlined text-base">
            {toast.tipo === 'sucesso' ? 'check_circle' : 'error'}
          </span>
          <span>{toast.mensagem}</span>
        </div>
      )}
    </div>
  );
}
