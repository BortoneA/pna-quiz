'use client';

import React, { useState, useEffect } from 'react';
import {
  OrtografiaResponse,
  salvarAlteracoesQuestao,
  setStoredGeminiApiKey,
  getStoredGeminiApiKey,
  getStoredGeminiModel,
  setStoredGeminiModel,
} from '@/utils/api';

interface SpellCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  questaoId: string;
  enunciadoAtual: string;
  sugestao: OrtografiaResponse | null;
  carregando: boolean;
  erro: string | null;
  onSalvarSucesso: (novoEnunciado: string) => void;
  onReexecutar: (novaKey?: string, novoModel?: string) => void;
}

export default function SpellCheckModal({
  isOpen,
  onClose,
  questaoId,
  enunciadoAtual,
  sugestao,
  carregando,
  erro,
  onSalvarSucesso,
  onReexecutar,
}: SpellCheckModalProps) {
  const [textoEditavel, setTextoEditavel] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [chaveApiKey, setChaveApiKey] = useState('');
  const [mostrarCampoKey, setMostrarCampoKey] = useState(false);
  const [modeloSelecionado, setModeloSelecionado] = useState('gemini-3.1-flash-lite');

  useEffect(() => {
    setModeloSelecionado(getStoredGeminiModel());
  }, [isOpen]);

  const handleMudarModelo = (novoModelo: string) => {
    setModeloSelecionado(novoModelo);
    setStoredGeminiModel(novoModelo);
    onReexecutar(chaveApiKey, novoModelo);
  };

  useEffect(() => {
    if (sugestao?.enunciadoCorrigido) {
      setTextoEditavel(sugestao.enunciadoCorrigido);
    } else {
      setTextoEditavel(enunciadoAtual);
    }
  }, [sugestao, enunciadoAtual]);

  useEffect(() => {
    setChaveApiKey(getStoredGeminiApiKey());
    if (erro && (erro.toLowerCase().includes('chave') || erro.toLowerCase().includes('gemini_api_key') || erro.toLowerCase().includes('key'))) {
      setMostrarCampoKey(true);
    }
  }, [erro, isOpen]);

  if (!isOpen) return null;

  const handleSalvarKey = () => {
    setStoredGeminiApiKey(chaveApiKey);
    onReexecutar(chaveApiKey);
  };

  const handleAprovar = async () => {
    if (!textoEditavel.trim()) return;
    setSalvando(true);
    try {
      await salvarAlteracoesQuestao(questaoId, {
        enunciado: textoEditavel.trim(),
      });
      onSalvarSucesso(textoEditavel.trim());
      onClose();
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar alteração no banco de dados.');
    } finally {
      setSalvando(false);
    }
  };

  const houveAlteracao = textoEditavel.trim() !== enunciadoAtual.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-card border border-surface-accent rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-surface-accent bg-surface-primary/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <span className="material-symbols-outlined text-2xl">spellcheck</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-black text-white">Revisão Ortográfica por IA</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo border border-brand-indigo/30">
                  {questaoId}
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Audite e aprove a sugestão ortográfica antes de atualizar o banco de dados.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <select
              value={modeloSelecionado}
              onChange={(e) => handleMudarModelo(e.target.value)}
              disabled={carregando}
              className="bg-surface-primary border border-surface-accent text-amber-300 text-[11px] font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-amber-400 cursor-pointer"
              title="Selecione o modelo do Gemini"
            >
              <option value="gemini-3.8-flash">Gemini 3.8 Flash (Recomendado)</option>
              <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite (Rápido)</option>
              <option value="gemini-3.6-flash">Gemini 3.6 Flash</option>
              <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Preview</option>
              <option value="gemini-flash-latest">Gemini Flash Latest</option>
            </select>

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
                  placeholder="Cole sua chave da API do Google AI Studio (AIzaSy...)"
                  value={chaveApiKey}
                  onChange={(e) => setChaveApiKey(e.target.value)}
                  className="flex-1 bg-surface-primary border border-surface-accent rounded-xl px-3 py-2 text-xs text-white placeholder-text-secondary focus:outline-none focus:border-amber-400"
                />
                <button
                  onClick={handleSalvarKey}
                  disabled={!chaveApiKey.trim() || carregando}
                  className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center justify-center space-x-1"
                >
                  <span className="material-symbols-outlined text-sm">key</span>
                  <span>Salvar Chave & Tentar Novamente</span>
                </button>
              </div>
            </div>
          )}

          {carregando ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-center">
              <div className="w-10 h-10 border-4 border-amber-500/20 border-t-amber-400 rounded-full animate-spin"></div>
              <p className="text-white text-sm font-bold">Consultando Google AI Studio (Gemini)...</p>
              <p className="text-xs text-text-secondary max-w-md">
                Analisando gramática, acentuação e limpando ruídos de digitalização sem alterar termos clínicos.
              </p>
            </div>
          ) : (
            <>
              {/* Resumo de alterações detectadas */}
              {sugestao?.alteracoesRealizadas && sugestao.alteracoesRealizadas.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 space-y-1.5">
                  <span className="text-[11px] font-black uppercase text-amber-400 tracking-wider flex items-center space-x-1">
                    <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                    <span>Alterações Sugeridas pela IA:</span>
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-xs text-text-secondary">
                    {sugestao.alteracoesRealizadas.map((alt, idx) => (
                      <li key={idx} className="text-text-secondary">
                        <span className="text-white font-medium">{alt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Comparação: Original vs Sugestão */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Texto Original */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center space-x-1">
                    <span className="material-symbols-outlined text-sm">history</span>
                    <span>Enunciado Original no Banco</span>
                  </label>
                  <div className="bg-surface-primary/70 border border-surface-accent rounded-2xl p-4 text-xs sm:text-sm text-text-secondary leading-relaxed h-[240px] overflow-y-auto">
                    {enunciadoAtual}
                  </div>
                </div>

                {/* Texto Sugerido / Editável */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
                      <span className="material-symbols-outlined text-sm">edit_note</span>
                      <span>Proposta com IA (Editável antes de aprovar)</span>
                    </label>
                    {houveAlteracao ? (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Texto Modificado
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-text-secondary bg-white/5 px-2 py-0.5 rounded-full">
                        Idêntico
                      </span>
                    )}
                  </div>
                  <textarea
                    value={textoEditavel}
                    onChange={(e) => setTextoEditavel(e.target.value)}
                    rows={9}
                    className="w-full bg-surface-primary border border-emerald-500/40 rounded-2xl p-4 text-xs sm:text-sm text-white leading-relaxed focus:outline-none focus:border-emerald-400 h-[240px] resize-none"
                    placeholder="Enunciado corrigido..."
                  />
                </div>
              </div>
            </>
          )}

        </div>

        {/* Rodapé com botões de ação */}
        <div className="p-4 sm:p-5 border-t border-surface-accent bg-surface-primary/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onReexecutar()}
              disabled={carregando || salvando}
              className="text-xs font-bold text-text-secondary hover:text-white px-3 py-2 rounded-xl hover:bg-surface-accent flex items-center space-x-1 transition-all"
            >
              <span className="material-symbols-outlined text-sm">sync</span>
              <span>Reanalisar</span>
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
              disabled={carregando || salvando || !textoEditavel.trim() || !houveAlteracao}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:pointer-events-none text-black font-black text-xs px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center space-x-1.5"
            >
              <span className="material-symbols-outlined text-base">check_circle</span>
              <span>{salvando ? 'Salvando no Banco...' : 'Aprovar e Salvar no Banco'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
