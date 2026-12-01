'use client';

import React, { useState } from 'react';

export interface ClinicalExplanationProps {
  explicacao: string;
  respostaCorreta: string;
  alternativas?: { letra: string; texto: string }[] | Record<string, string>;
  className?: string;
  defaultTab?: 'distratores' | 'correta' | 'todas';
}

interface ParsedSection {
  id: string;
  number?: string;
  title: string;
  content: string;
}

interface AlternativeReview {
  letra: string;
  titulo?: string;
  explicacao: string;
  isCorreta: boolean;
}

// Utilitário de parsing e renderização tipográfica em Markdown
function renderMarkdownInline(text: string): React.ReactNode {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function parseMarkdownTable(tableLines: string[]): React.ReactNode {
  if (tableLines.length < 2) return null;
  const headerLine = tableLines[0];
  const dataLines = tableLines.slice(2);

  const headers = headerLine
    .split('|')
    .map((h) => h.trim())
    .filter((h) => h.length > 0);

  return (
    <div className="overflow-x-auto my-3 rounded-xl border border-slate-700/60 bg-[#0A0E17]/80 shadow-sm">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-slate-700/70 bg-slate-800/50 text-blue-400 font-bold uppercase tracking-wider">
            {headers.map((h, i) => (
              <th key={i} className="py-2.5 px-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80 text-slate-300">
          {dataLines.map((row, rIdx) => {
            const cells = row
              .split('|')
              .map((c) => c.trim())
              .filter((_, idx, arr) => idx > 0 && idx < arr.length);

            return (
              <tr key={rIdx} className="hover:bg-slate-800/30 transition-colors">
                {cells.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2 px-3 leading-relaxed font-normal">
                    {renderMarkdownInline(cell)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Extrai a Seção 3 e decompõe linha a linha cada alternativa com robustez total
function extractAlternativesFromSection3(sec3Text: string, correctLetter: string): AlternativeReview[] {
  const lines = sec3Text.split('\n');
  const items: AlternativeReview[] = [];
  let current: AlternativeReview | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.toLowerCase().includes('porque estão erradas') ||
      trimmed.toLowerCase().includes('por que estão erradas') ||
      trimmed.toLowerCase().includes('porque as outras')
    ) {
      continue;
    }

    // Padrão de agrupamento ex: B, C, D e E)
    const multiMatch = trimmed.match(/^(?:[•\-*]\s*)?(?:\*\*)?([A-E](?:\s*,\s*[A-E])*\s*(?:e\s*[A-E])?)\)(.*)$/i);
    // Padrão de alternativa individual: A), A:, - A), - **A)**, • A (texto):
    const singleMatch = trimmed.match(/^(?:[•\-*]\s*)?(?:\*\*)?([A-E])(?:\)|\:|\s*[-–—]|\s*\([^\)]+\)|\*\*)?\s*(?:\*\*)?\s*:?\s*(.*)$/i);

    if (multiMatch) {
      if (current) items.push(current);
      current = {
        letra: multiMatch[1].toUpperCase(),
        titulo: `Alternativas ${multiMatch[1].toUpperCase()}`,
        explicacao: multiMatch[2].trim(),
        isCorreta: false,
      };
    } else if (singleMatch && singleMatch[1]) {
      if (current) items.push(current);
      const letter = singleMatch[1].toUpperCase();
      const rawText = singleMatch[2] ? singleMatch[2].trim() : '';

      let titulo = '';
      let explicacao = rawText;
      const colonIdx = rawText.indexOf(':');
      if (colonIdx > 0 && colonIdx < 120) {
        titulo = rawText.slice(0, colonIdx).replace(/^\*+|\*+$/g, '').trim();
        explicacao = rawText.slice(colonIdx + 1).trim();
      }

      current = {
        letra: letter,
        titulo,
        explicacao,
        isCorreta: letter === (correctLetter || '').toUpperCase() || explicacao.toLowerCase().includes('correta'),
      };
    } else if (current) {
      current.explicacao += ' ' + trimmed;
    }
  }

  if (current) items.push(current);
  return items;
}

// Parser completo do formato oficial PNA em 5 seções
export function parsePnaExplanation(
  text: string,
  respostaCorreta: string
): {
  sections: ParsedSection[];
  distratores: AlternativeReview[];
  raciocinioClinico: string;
  insights: string[];
} {
  const sections: ParsedSection[] = [];
  let distratores: AlternativeReview[] = [];
  let raciocinioClinico = '';
  const insights: string[] = [];

  if (!text) {
    return { sections, distratores, raciocinioClinico, insights };
  }

  // Identificação robusta dos limites de cada seção canônica
  const pattern = /(?:^|\n)(?:##\s*|###\s*)?(?:(1)\.\s*([^\n]+)|(2)\.\s*([^\n]+)|(3)\.\s*([^\n]+)|(4)\.\s*([^\n]+)|(5)\.\s*([^\n]+))\n([\s\S]*?)(?=(?:\n(?:##\s*|###\s*)?[1-5]\.\s+|$))/gi;
  let m: RegExpExecArray | null;

  while ((m = pattern.exec(text)) !== null) {
    const num = m[1] || m[3] || m[5] || m[7] || m[9] || '';
    const title = (m[2] || m[4] || m[6] || m[8] || m[10] || '').trim();
    const content = (m[11] || '').trim();

    sections.push({
      id: `sec-${num}`,
      number: num,
      title,
      content,
    });

    if (num === '2') {
      raciocinioClinico = content;
    }

    if (num === '3') {
      distratores = extractAlternativesFromSection3(content, respostaCorreta);
    }

    if (num === '5' || content.toLowerCase().includes('dica pna:') || content.toLowerCase().includes('associação')) {
      insights.push(content);
    }
  }

  // Fallback caso a regex de seção não tenha separado
  if (distratores.length === 0) {
    const startIdx = text.search(/(?:^|\n)(?:##\s*|###\s*)?3\.\s*(?:Porque|Por\s*que|An[áa]lise)/i);
    if (startIdx !== -1) {
      const sub = text.slice(startIdx);
      const endIdx = sub.search(/(?:^|\n)(?:##\s*|###\s*)?4\.\s*/i);
      const sec3Text = endIdx !== -1 ? sub.slice(0, endIdx) : sub;
      distratores = extractAlternativesFromSection3(sec3Text, respostaCorreta);
    }
  }

  return { sections, distratores, raciocinioClinico, insights };
}

export default function ClinicalExplanationView({
  explicacao,
  respostaCorreta,
  alternativas,
  className = '',
  defaultTab = 'distratores',
}: ClinicalExplanationProps) {
  const [activeTab, setActiveTab] = useState<'distratores' | 'correta' | 'todas'>(defaultTab);

  if (!explicacao) {
    return (
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 italic">
        Nenhuma justificação clínica registrada para esta questão.
      </div>
    );
  }

  const { sections, distratores, raciocinioClinico } = parsePnaExplanation(explicacao, respostaCorreta);

  const renderRichText = (content: string) => {
    const lines = content.split('\n');
    const nodes: React.ReactNode[] = [];
    let tableBuffer: string[] = [];
    let inTable = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        inTable = true;
        tableBuffer.push(trimmed);
        continue;
      } else if (inTable) {
        nodes.push(<React.Fragment key={`tbl-${i}`}>{parseMarkdownTable(tableBuffer)}</React.Fragment>);
        tableBuffer = [];
        inTable = false;
      }

      if (!trimmed) {
        nodes.push(<div key={`spc-${i}`} className="h-2" />);
        continue;
      }

      if (
        trimmed.toLowerCase().startsWith('dica pna:') ||
        trimmed.toLowerCase().startsWith('associação que deves memorizar:') ||
        trimmed.toLowerCase().startsWith('insight para a prova')
      ) {
        nodes.push(
          <div
            key={`insight-${i}`}
            className="my-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed"
          >
            <div className="flex items-center space-x-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px] mb-1">
              <span className="material-symbols-outlined text-base">lightbulb</span>
              <span>Dica / Insight PNA</span>
            </div>
            <p className="font-medium text-white/95 text-justify hyphens-auto">{renderMarkdownInline(trimmed)}</p>
          </div>
        );
        continue;
      }

      if (trimmed.startsWith('### ') || trimmed.startsWith('#### ')) {
        nodes.push(
          <h5 key={`h-${i}`} className="font-bold text-white text-xs sm:text-sm mt-3 mb-1">
            {trimmed.replace(/^#+\s*/, '')}
          </h5>
        );
        continue;
      }

      nodes.push(
        <p key={`p-${i}`} className="text-[13px] sm:text-sm text-slate-300 leading-relaxed font-normal break-words [overflow-wrap:anywhere] text-justify hyphens-auto">
          {renderMarkdownInline(trimmed)}
        </p>
      );
    }

    if (inTable && tableBuffer.length > 0) {
      nodes.push(<React.Fragment key="tbl-final">{parseMarkdownTable(tableBuffer)}</React.Fragment>);
    }

    return nodes;
  };

  const alternativaCorretaObj = distratores.find(
    (d) => d.letra === respostaCorreta.toUpperCase() || d.isCorreta
  );
  const distratoresErrados = distratores.filter(
    (d) => d.letra !== respostaCorreta.toUpperCase() && !d.isCorreta
  );

  return (
    <div className={`clean-card rounded-2xl p-3.5 sm:p-6 border border-slate-800 space-y-4 sm:space-y-5 animate-fade-in bg-[#0D1220] ${className}`}>
      {/* ─── CABEÇALHO DO PAINEL DE REVISÃO ─────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-800 pb-3.5 sm:pb-4">
        <div className="flex items-start sm:items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <span className="material-symbols-outlined text-lg">fact_check</span>
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">Revisão Clínica & Análise das Alternativas</h3>
            <p className="text-[11px] text-slate-400 leading-snug mt-0.5">Porque cada alternativa está certa ou errada segundo a PNA</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0 self-start sm:self-auto">
          <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/70 px-2.5 sm:px-3 py-1 rounded-lg border border-emerald-800/50 flex items-center space-x-1.5 shadow-sm">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            <span>Opção Correta: {respostaCorreta.toUpperCase()}</span>
          </span>
        </div>
      </div>

      {/* ─── TABS DE NAVEGAÇÃO DA REVISÃO ─────────────────────────────── */}
      <div className="grid grid-cols-3 sm:flex sm:items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 text-[11px] sm:text-xs">
        <button
          onClick={() => setActiveTab('distratores')}
          className={`flex items-center justify-center sm:justify-start space-x-1 sm:space-x-1.5 px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-lg font-semibold transition-all min-w-0 ${
            activeTab === 'distratores'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <span className="material-symbols-outlined text-sm shrink-0">cancel</span>
          <span className="sm:hidden truncate">Erradas {distratoresErrados.length > 0 && `(${distratoresErrados.length})`}</span>
          <span className="hidden sm:inline">Porque as Erradas Estão Erradas {distratoresErrados.length > 0 && `(${distratoresErrados.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('correta')}
          className={`flex items-center justify-center sm:justify-start space-x-1 sm:space-x-1.5 px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-lg font-semibold transition-all min-w-0 ${
            activeTab === 'correta'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <span className="material-symbols-outlined text-sm shrink-0">check_circle</span>
          <span className="sm:hidden truncate">Correta ({respostaCorreta.toUpperCase()})</span>
          <span className="hidden sm:inline">Por Que a Correta ({respostaCorreta.toUpperCase()}) Está Certa</span>
        </button>

        <button
          onClick={() => setActiveTab('todas')}
          className={`flex items-center justify-center sm:justify-start space-x-1 sm:space-x-1.5 px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-lg font-medium transition-all min-w-0 ${
            activeTab === 'todas'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <span className="material-symbols-outlined text-sm shrink-0">menu_book</span>
          <span className="sm:hidden truncate">5 Seções</span>
          <span className="hidden sm:inline">Visão Completa em 5 Seções</span>
        </button>
      </div>

      {/* ─── ABA 1: PORQUE AS ERRADAS ESTÃO ERRADAS (DISTRATORES) ───── */}
      {activeTab === 'distratores' && (
        <div className="space-y-3 sm:space-y-4 animate-fade-in">
          <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-3 sm:p-3.5 text-xs text-rose-300 flex items-start space-x-2.5">
            <span className="material-symbols-outlined text-rose-400 text-base shrink-0 mt-0.5">flaky</span>
            <div className="leading-relaxed min-w-0">
              <strong className="block text-rose-200 mb-0.5">Dissecação Crítica das Opções Incorretas:</strong>
              Veja o motivo de exclusão de cada alternativa para identificar padrões como contraindicações ocultas,
              intervenções prematuras e termos absolutos.
            </div>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {distratoresErrados.map((item) => (
              <div
                key={item.letra}
                className="rounded-xl border border-rose-900/40 bg-gradient-to-r from-rose-950/30 to-[#0F1422] p-3.5 sm:p-4 text-[13px] sm:text-sm space-y-2 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start space-x-2 font-bold text-rose-300 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {item.letra}
                    </span>
                    <span className="text-white leading-snug break-words">
                      {item.titulo ? renderMarkdownInline(item.titulo) : `Alternativa ${item.letra}`}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800/50 shrink-0 mt-0.5">
                    Incorreta
                  </span>
                </div>
                <div className="text-slate-300 leading-relaxed pl-0 sm:pl-8 font-normal break-words text-justify hyphens-auto">
                  {renderMarkdownInline(item.explicacao)}
                </div>
              </div>
            ))}

            {/* Alternativa Correta incluída ao final para contraste e síntese */}
            {alternativaCorretaObj && (
              <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-slate-800">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-2">
                  Em contraste, por que a opção {alternativaCorretaObj.letra} é o gabarito:
                </span>
                <div className="rounded-xl border border-emerald-800/40 bg-gradient-to-r from-emerald-950/30 to-[#0F1422] p-3.5 sm:p-4 text-[13px] sm:text-sm space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-2 font-bold text-emerald-300 min-w-0 flex-1">
                      <span className="w-6 h-6 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        {alternativaCorretaObj.letra}
                      </span>
                      <span className="text-white leading-snug break-words">
                        {alternativaCorretaObj.titulo
                          ? renderMarkdownInline(alternativaCorretaObj.titulo)
                          : `Alternativa ${alternativaCorretaObj.letra}`}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50 shrink-0 mt-0.5">
                      Correta
                    </span>
                  </div>
                  <div className="text-slate-300 leading-relaxed pl-0 sm:pl-8 font-normal break-words text-justify hyphens-auto">
                    {renderMarkdownInline(alternativaCorretaObj.explicacao)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── ABA 2: POR QUE A CORRETA ESTÁ CERTA ──────────────────────── */}
      {activeTab === 'correta' && (
        <div className="space-y-4 animate-fade-in">
          <div className="rounded-xl border border-emerald-800/50 bg-gradient-to-r from-emerald-950/40 to-[#0E1526] p-3.5 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5 text-emerald-400">
                <span className="material-symbols-outlined text-2xl shrink-0">verified</span>
                <div>
                  <h4 className="font-bold text-sm sm:text-base text-white">
                    Gabarito Oficial: Opção {respostaCorreta.toUpperCase()}
                  </h4>
                  <span className="text-[11px] text-emerald-300/80">Conduta ou diagnóstico baseado nas diretrizes da PNA</span>
                </div>
              </div>
            </div>

            {alternativaCorretaObj && (
              <div className="bg-emerald-950/30 rounded-xl p-3.5 sm:p-4 border border-emerald-800/40 text-[13px] sm:text-sm text-emerald-200/90 leading-relaxed font-medium break-words text-justify hyphens-auto">
                {renderMarkdownInline(alternativaCorretaObj.explicacao)}
              </div>
            )}

            {raciocinioClinico && (
              <div className="pt-3 border-t border-emerald-900/40 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Raciocínio Clínico e Fisiopatologia
                </span>
                <div className="space-y-2 text-slate-300">{renderRichText(raciocinioClinico)}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── ABA 3: VISÃO COMPLETA (5 SEÇÕES OFICIAIS) ───────────────── */}
      {activeTab === 'todas' && (
        <div className="space-y-4 sm:space-y-5 animate-fade-in">
          {sections.length > 0 ? (
            sections.map((sec) => {
              const isSection3 = sec.number === '3' || sec.title.toLowerCase().includes('erradas');
              const isSection2 = sec.number === '2';

              return (
                <div
                  key={sec.id}
                  className={`rounded-xl border p-3.5 sm:p-5 space-y-3 ${
                    isSection3
                      ? 'border-amber-900/40 bg-[#101524]'
                      : isSection2
                      ? 'border-blue-900/30 bg-[#0E1322]'
                      : 'border-slate-800/80 bg-slate-900/30'
                  }`}
                >
                  <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/70">
                    <span className="w-5 h-5 rounded-md bg-blue-600/20 text-blue-400 font-bold text-xs flex items-center justify-center shrink-0">
                      {sec.number || '§'}
                    </span>
                    <h4 className="font-bold text-xs sm:text-sm text-white leading-snug">{sec.title}</h4>
                    {isSection3 && (
                      <span className="hidden sm:inline text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800/40 ml-auto shrink-0">
                        Análise de Erros
                      </span>
                    )}
                  </div>

                  {isSection3 && distratores.length > 0 ? (
                    <div className="space-y-2.5 pt-1">
                      {distratores.map((d) => (
                        <div
                          key={d.letra}
                          className={`p-3 rounded-lg border text-[13px] sm:text-sm leading-relaxed ${
                            d.isCorreta
                              ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                              : 'bg-slate-900/60 border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="flex items-start space-x-2">
                            <span
                              className={`w-5 h-5 rounded font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                                d.isCorreta ? 'bg-emerald-500 text-black' : 'bg-rose-950 text-rose-300 border border-rose-800/40'
                              }`}
                            >
                              {d.letra}
                            </span>
                            <div className="flex-1 min-w-0 break-words text-justify hyphens-auto">
                              {d.titulo && (
                                <strong className={`block mb-0.5 ${d.isCorreta ? 'text-emerald-300' : 'text-rose-300'}`}>
                                  {d.titulo}
                                </strong>
                              )}
                              <span>{renderMarkdownInline(d.explicacao)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">{renderRichText(sec.content)}</div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="space-y-3">{renderRichText(explicacao)}</div>
          )}
        </div>
      )}
    </div>
  );
}
