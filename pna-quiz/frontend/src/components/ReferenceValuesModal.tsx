'use client';

import React, { useState } from 'react';
import { VALORES_REFERENCIA_PNA, RefCategory } from '@/utils/valoresReferencia';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReferenceValuesModal({ isOpen, onClose }: Props) {
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todas');

  if (!isOpen) return null;

  const categorias = ['Todas', ...VALORES_REFERENCIA_PNA.map(c => c.categoria)];

  const filtrados = VALORES_REFERENCIA_PNA.map(cat => {
    if (categoriaAtiva !== 'Todas' && cat.categoria !== categoriaAtiva) return null;
    const itens = cat.itens.filter(i => 
      i.parametro.toLowerCase().includes(busca.toLowerCase()) ||
      i.unidade.toLowerCase().includes(busca.toLowerCase()) ||
      cat.categoria.toLowerCase().includes(busca.toLowerCase())
    );
    if (itens.length === 0) return null;
    return { ...cat, itens };
  }).filter(Boolean) as RefCategory[];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl bg-[#0D121D] border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[88vh] overflow-hidden">
        {/* Cabeçalho */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <span className="material-symbols-outlined text-lg">biotechnology</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">Valores de Referência Laboratoriais</h3>
              <p className="text-[11px] text-slate-400">Padrão ACSS / Ordem dos Médicos (PNA 4ª Edição)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors text-sm"
          >
            ✕
          </button>
        </div>

        {/* Barra de Busca e Filtros */}
        <div className="p-4 border-b border-slate-800/80 space-y-3 bg-[#0A0E17]/60">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-500 text-sm">search</span>
            <input
              type="text"
              placeholder="Pesquisar parâmetro, eletrólito ou exame..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex space-x-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
            {categorias.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoriaAtiva(cat)}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all ${
                  categoriaAtiva === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tabela de Parâmetros */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {filtrados.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              Nenhum parâmetro encontrado para &quot;{busca}&quot;.
            </div>
          ) : (
            filtrados.map(cat => (
              <div key={cat.categoria} className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  <span>{cat.categoria}</span>
                </h4>
                <div className="border border-slate-800/80 rounded-xl overflow-hidden divide-y divide-slate-800/60 bg-slate-900/40">
                  {cat.itens.map(item => (
                    <div key={item.parametro} className="flex items-center justify-between p-2.5 sm:px-3 text-xs hover:bg-slate-800/40 transition-colors">
                      <span className="font-medium text-slate-200">{item.parametro}</span>
                      <div className="text-right">
                        <span className="font-bold text-white">{item.intervalo}</span>
                        {item.unidade && <span className="ml-1 text-[11px] text-slate-400 font-mono">{item.unidade}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Rodapé com Dica de Teclado */}
        <div className="p-3 border-t border-slate-800 bg-[#0A0E17] flex items-center justify-between text-[11px] text-slate-500">
          <span>Pressione <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono border border-slate-700">ESC</kbd> para fechar</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
