'use client';

import React, { useState, useEffect } from 'react';
import {
  ExplicacaoResponse,
  salvarAlteracoesQuestao,
  setStoredGeminiApiKey,
  getStoredGeminiApiKey,
  getStoredGeminiModel,
  setStoredGeminiModel,
} from '@/utils/api';

interface Alternativa {
  letra: string;
  texto: string;
}

interface ExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  questaoId: string;
  enunciado: string;
  alternativas: Alternativa[];
  respostaCorreta: string;
  explicacaoAtual?: string | null;
  explicacaoGerada: ExplicacaoResponse | null;
  carregando: boolean;
  erro: string | null;
  onSalvarSucesso: (novaExplicacao: string) => void;
  onRegenerar: (novaKey?: string, novoModel?: string) => void;
}

// Renderizador visual elegante para o modelo de 5 seções da PNA
function FormattedExplanation({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let tableBuffer: string[] = [];
  let inTable = false;

  const flushTable = (key: string) => {
    if (tableBuffer.length < 2) {
      tableBuffer = [];
      inTable = false;
      return;
    }

    const headerLine = tableBuffer[0];
    const dataLines = tableBuffer.slice(2); // Pula a linha separadora |--|--|

    const headers = headerLine
      .split('|')
      .map((h) => h.trim())
      .filter((h) => h.length > 0);

    elements.push(
      <div key={key} className="overflow-x-auto my-3 rounded-2xl border border-surface-accent bg-surface-primary/70 shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-surface-accent bg-surface-accent/40 text-brand-indigo font-bold uppercase tracking-wider">
              {headers.map((h, i) => (
                <th key={i} className="py-2.5 px-3.5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-accent/50 text-white/90">
            {dataLines.map((row, rIdx) => {
              const cells = row
                .split('|')
                .map((c) => c.trim())
                .filter((_, idx, arr) => idx > 0 && idx < arr.length);

              return (
                <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                  {cells.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2 px-3.5 leading-relaxed font-medium">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );

    tableBuffer = [];
    inTable = false;
  };

  const renderInline = (str: string) => {
    // Transforma **negrito** em tag <strong>
    const parts = str.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="text-white font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Verificação de Tabela Markdown
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true;
      tableBuffer.push(trimmed);
      continue;
    } else if (inTable) {
      flushTable(`table-${i}`);
    }

    if (!trimmed) {
      elements.push(<div key={`spacer-${i}`} className="h-2" />);
      continue;
    }

    // Banner da Resposta Correta
    if (trimmed.toLowerCase().startsWith('resposta correta:')) {
      elements.push(
        <div
          key={`correct-${i}`}
          className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 p-3.5 rounded-2xl flex items-center space-x-2.5 font-bold text-xs sm:text-sm my-2 shadow-sm"
        >
          <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
          <span>{renderInline(trimmed)}</span>
        </div>
      );
      continue;
    }

    // Títulos de Seção (1., 2., 3., 4., 5.)
    const sectionMatch = trimmed.match(/^([1-5]\.\s+)(.+)$/);
    if (sectionMatch) {
      const num = sectionMatch[1].trim();
      const title = sectionMatch[2].trim();

      elements.push(
        <div
          key={`sec-${i}`}
          className="flex items-center space-x-2 pt-4 pb-1 border-b border-surface-accent/80 text-white font-black text-sm sm:text-base"
        >
          <span className="w-6 h-6 rounded-lg bg-brand-indigo/30 text-brand-indigo text-xs flex items-center justify-center font-black">
            {num.replace('.', '')}
          </span>
          <span className="text-brand-indigo">{title}</span>
        </div>
      );
      continue;
    }

    // Destaque Dica PNA ou Associação para Memorizar
    if (trimmed.toLowerCase().includes('dica pna:') || trimmed.toLowerCase().includes('associação que deves memorizar:')) {
      elements.push(
        <div
          key={`insight-${i}`}
          className="bg-amber-500/10 border border-amber-500/30 text-amber-200 p-3.5 rounded-2xl my-2 text-xs sm:text-sm leading-relaxed"
        >
          <div className="flex items-center space-x-1.5 text-amber-400 font-black text-xs uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-base">lightbulb</span>
            <span>Destaque PNA</span>
          </div>
          <p className="font-medium text-white/95">{renderInline(trimmed)}</p>
        </div>
      );
      continue;
    }

    // Itens de Alternativas A), B), C), D), E)
    const altItemMatch = trimmed.match(/^([A-E]\))\s*(.+)$/i);
    if (altItemMatch) {
      const letra = altItemMatch[1];
      const resto = altItemMatch[2];
      const isCorreta = resto.toLowerCase().includes('correta');

      elements.push(
        <div
          key={`alt-${i}`}
          className={`p-3 rounded-xl border text-xs sm:text-sm leading-relaxed my-1.5 transition-all ${
            isCorreta
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100'
              : 'bg-surface-primary/60 border-surface-accent/60 text-text-secondary'
          }`}
        >
          <span className={`font-black mr-1.5 ${isCorreta ? 'text-emerald-400' : 'text-white'}`}>
            {letra}
          </span>
          <span>{renderInline(resto)}</span>
        </div>
      );
      continue;
    }

    // Linha comum / Parágrafo
    elements.push(
      <p key={`p-${i}`} className="text-white/90 text-xs sm:text-sm leading-relaxed font-medium">
        {renderInline(trimmed)}
      </p>
    );
  }

  if (inTable) {
    flushTable('table-end');
  }

  return <div className="space-y-1.5">{elements}</div>;
}

export default function ExplanationModal({
  isOpen,
  onClose,
  questaoId,
  enunciado,
  alternativas,
  respostaCorreta,
  explicacaoAtual,
  explicacaoGerada,
  carregando,
  erro,
  onSalvarSucesso,
  onRegenerar,
}: ExplanationModalProps) {
  const [textoCompleto, setTextoCompleto] = useState('');
  const [modoEdicao, setModoEdicao] = useState<'estruturado' | 'markdown'>('estruturado');
  const [salvando, setSalvando] = useState(false);
  const [chaveApiKey, setChaveApiKey] = useState('');
  const [mostrarCampoKey, setMostrarCampoKey] = useState(false);
  const [modeloSelecionado, setModeloSelecionado] = useState('gemini-3.1-flash-lite');

  useEffect(() => {
    setModeloSelecionado(getStoredGeminiModel());
  }, [isOpen]);

  useEffect(() => {
    if (explicacaoGerada?.textoCompletoFormatado) {
      setTextoCompleto(explicacaoGerada.textoCompletoFormatado);
    } else if (explicacaoAtual) {
      setTextoCompleto(explicacaoAtual);
    } else {
      setTextoCompleto('');
    }
  }, [explicacaoGerada, explicacaoAtual]);

  useEffect(() => {
    setChaveApiKey(getStoredGeminiApiKey());
    if (erro && (erro.toLowerCase().includes('chave') || erro.toLowerCase().includes('gemini_api_key') || erro.toLowerCase().includes('key'))) {
      setMostrarCampoKey(true);
    }
  }, [erro, isOpen]);

  if (!isOpen) return null;

  const handleSalvarKey = () => {
    setStoredGeminiApiKey(chaveApiKey);
    onRegenerar(chaveApiKey, modeloSelecionado);
  };

  const handleMudarModelo = (novoModelo: string) => {
    setModeloSelecionado(novoModelo);
    setStoredGeminiModel(novoModelo);
    onRegenerar(chaveApiKey, novoModelo);
  };

  const handleAprovar = async () => {
    if (!textoCompleto.trim()) return;
    setSalvando(true);
    try {
      await salvarAlteracoesQuestao(questaoId, {
        explicacao: textoCompleto.trim(),
      });
      onSalvarSucesso(textoCompleto.trim());
      onClose();
    } catch (err: any) {
      alert(err.message || 'Erro ao gravar explicação no banco de dados.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-card border border-surface-accent rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-surface-accent bg-surface-primary/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-indigo/15 border border-brand-indigo/30 flex items-center justify-center text-brand-indigo">
              <span className="material-symbols-outlined text-2xl">neurology</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-black text-white">Criar Explicação PNA (Modelo Padrão)</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo border border-brand-indigo/30">
                  {questaoId}
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  Gabarito: {respostaCorreta}
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Raciocínio clínico, pistas fundamentais, análise de distratores, tabelas de revisão e insights.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Seletor de Modelo Gemini */}
            <select
              value={modeloSelecionado}
              onChange={(e) => handleMudarModelo(e.target.value)}
              disabled={carregando}
              className="bg-surface-primary border border-surface-accent text-brand-indigo text-[11px] font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-brand-indigo cursor-pointer"
              title="Selecione o modelo do Gemini"
            >
              <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite (Rápido)</option>
              <option value="gemini-3.8-flash">Gemini 3.8 Flash</option>
              <option value="gemini-3.6-flash">Gemini 3.6 Flash</option>
              <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Preview</option>
              <option value="gemini-flash-latest">Gemini Flash Latest</option>
            </select>

            {/* Alternador de Modo */}
            <div className="hidden sm:flex bg-surface-primary p-1 rounded-xl border border-surface-accent text-xs">
              <button
                onClick={() => setModoEdicao('estruturado')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  modoEdicao === 'estruturado' ? 'bg-brand-indigo text-white shadow' : 'text-text-secondary hover:text-white'
                }`}
              >
                Visualizar
              </button>
              <button
                onClick={() => setModoEdicao('markdown')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  modoEdicao === 'markdown' ? 'bg-brand-indigo text-white shadow' : 'text-text-secondary hover:text-white'
                }`}
              >
                Editar Texto
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl text-text-secondary hover:text-white hover:bg-surface-accent flex items-center justify-center transition-all"
              aria-label="Fechar modal"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Conteúdo com rolagem */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {/* Seção de inserção de chave se faltar */}
          {(mostrarCampoKey || erro) && (
            <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-2xl space-y-3">
              <div className="flex items-start space-x-2.5 text-rose-300 text-xs font-semibold">
                <span className="material-symbols-outlined text-base shrink-0 mt-0.5">warning</span>
                <span className="flex-1">{erro || 'Chave da API do Google Gemini requerida.'}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="password"
                  placeholder="Cole sua chave da API do Google AI Studio (AQ... ou AIza...)"
                  value={chaveApiKey}
                  onChange={(e) => setChaveApiKey(e.target.value)}
                  className="flex-1 bg-surface-primary border border-surface-accent rounded-xl px-3 py-2 text-xs text-white placeholder-text-secondary focus:outline-none focus:border-brand-indigo"
                />
                <button
                  onClick={handleSalvarKey}
                  disabled={!chaveApiKey.trim() || carregando}
                  className="bg-brand-indigo hover:bg-brand-indigo/90 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center justify-center space-x-1"
                >
                  <span className="material-symbols-outlined text-sm">key</span>
                  <span>Salvar Chave & Gerar</span>
                </button>
              </div>
            </div>
          )}

          {carregando ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3 text-center">
              <div className="w-12 h-12 border-4 border-brand-indigo/20 border-t-brand-indigo rounded-full animate-spin"></div>
              <p className="text-white text-base font-bold">Gerando Explicação no Modelo PNA...</p>
              <p className="text-xs text-text-secondary max-w-md">
                Estruturando identificação, raciocínio clínico com tabela de pistas, análise detalhada dos distratores, tópicos essenciais e insights da prova.
              </p>
            </div>
          ) : modoEdicao === 'estruturado' && textoCompleto ? (
            /* Visualização Formatada com Tabelas e Destaques */
            <div className="bg-surface-primary/40 border border-surface-accent/70 rounded-3xl p-5 sm:p-6 shadow-inner">
              <FormattedExplanation text={textoCompleto} />
            </div>
          ) : (
            /* Modo Markdown / Edição Completa */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center space-x-1">
                  <span className="material-symbols-outlined text-sm">edit_document</span>
                  <span>Texto da Explicação Consolidada (Editável)</span>
                </label>
                <span className="text-[11px] text-text-secondary">
                  Este texto será gravado diretamente no campo <code className="text-brand-indigo">explicacao</code> da questão.
                </span>
              </div>
              <textarea
                value={textoCompleto}
                onChange={(e) => setTextoCompleto(e.target.value)}
                rows={18}
                className="w-full bg-surface-primary border border-surface-accent rounded-2xl p-4 text-xs sm:text-sm text-white font-mono leading-relaxed focus:outline-none focus:border-brand-indigo resize-none"
                placeholder="A explicação gerada aparecerá aqui para você editar..."
              />
            </div>
          )}

        </div>

        {/* Rodapé com botões de ação */}
        <div className="p-4 sm:p-5 border-t border-surface-accent bg-surface-primary/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onRegenerar(chaveApiKey, modeloSelecionado)}
              disabled={carregando || salvando}
              className="text-xs font-bold text-text-secondary hover:text-white px-3 py-2 rounded-xl hover:bg-surface-accent flex items-center space-x-1 transition-all"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
              <span>Regenerar com IA</span>
            </button>
            <button
              onClick={() => setMostrarCampoKey(!mostrarCampoKey)}
              className="text-xs font-bold text-text-secondary hover:text-white px-3 py-2 rounded-xl hover:bg-surface-accent flex items-center space-x-1 transition-all"
            >
              <span className="material-symbols-outlined text-sm">key</span>
              <span>Configurar Chave Gemini</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              disabled={salvando}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-text-secondary hover:text-white hover:bg-surface-accent transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleAprovar}
              disabled={carregando || salvando || !textoCompleto.trim()}
              className="bg-brand-indigo hover:bg-brand-indigo/90 disabled:opacity-40 disabled:pointer-events-none text-white font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-brand-indigo/25 flex items-center space-x-1.5"
            >
              <span className="material-symbols-outlined text-base">save</span>
              <span>{salvando ? 'Gravando no Banco...' : 'Aprovar e Gravar Explicação'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
