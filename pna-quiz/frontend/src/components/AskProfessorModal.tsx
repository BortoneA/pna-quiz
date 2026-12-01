'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AskProfessorModalProps {
  questao: {
    id?: string | number;
    enunciado: string;
    opcoes?: Record<string, string> | Array<{ letra?: string; texto?: string }>;
    respostaCorreta?: string;
    explicacao?: string;
    area?: string;
    subarea?: string;
    dificuldade?: string;
  };
  respostaUsuario?: string | null;
}

const QUICK_PROMPTS = [
  'Por que a resposta correta é esta?',
  'Qual o diagnóstico diferencial principal?',
  'Resume o conceito-chave desta questão.',
];

export default function AskProfessorModal({ questao, respostaUsuario }: AskProfessorModalProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Resetar chat quando mudar de questão
  useEffect(() => {
    setMessages([]);
    setInput('');
    setError(null);
    setOpen(false);
  }, [questao?.id, questao?.enunciado]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/professor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questao,
          respostaUsuario,
          messages: nextMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Não foi possível obter resposta do professor.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err: any) {
      setError(err?.message || 'Erro ao comunicar com o professor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white text-sm font-bold shadow-sm transition"
        >
          <span>🎓</span>
          <span>Pergunte ao Professor</span>
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-xl bg-slate-900 border border-slate-700 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[88vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabeçalho */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 bg-slate-950/60">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                  <span>🎓</span>
                  <span>Professor PNA (IA)</span>
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  {questao.area || 'Geral'}
                  {questao.subarea ? ` • ${questao.subarea}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold transition"
                aria-label="Fechar chat"
              >
                ✕
              </button>
            </div>

            {/* Mensagens */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-indigo-950/50 border border-indigo-800/50 text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Olá! Estou a ver esta questão contigo. Escreve a tua dúvida abaixo ou escolhe uma pergunta rápida:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs sm:text-sm bg-slate-800 text-slate-400 border border-slate-700 animate-pulse">
                    O professor está a preparar a explicação...
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
                  {error}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escreve a tua dúvida sobre esta questão..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs sm:text-sm font-bold transition shrink-0"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
