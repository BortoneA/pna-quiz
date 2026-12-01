import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY não configurada no servidor (.env.local).' },
        { status: 500 }
      );
    }

    const model = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4.1-flash-1017';
    const body = await request.json();
    const { questao, respostaUsuario, messages } = body as {
      questao?: {
        enunciado?: string;
        opcoes?: Record<string, string> | Array<{ letra?: string; texto?: string }>;
        respostaCorreta?: string;
        explicacao?: string;
        area?: string;
        subarea?: string;
        dificuldade?: string;
      };
      respostaUsuario?: string | null;
      messages?: ChatMessage[];
    };

    if (!questao?.enunciado || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Dados da questão ou mensagens em falta.' },
        { status: 400 }
      );
    }

    let opcoesTexto = '';
    if (Array.isArray(questao.opcoes)) {
      opcoesTexto = questao.opcoes
        .map((o, idx) => `${o.letra || String.fromCharCode(65 + idx)}) ${o.texto || ''}`)
        .join('\n');
    } else if (questao.opcoes && typeof questao.opcoes === 'object') {
      opcoesTexto = Object.entries(questao.opcoes)
        .map(([k, v]) => `${k}) ${v}`)
        .join('\n');
    }

    const systemPrompt = `És um Professor de Medicina especialista na Prova Nacional de Acesso (PNA) em Portugal.
O aluno acabou de responder a uma questão e tem dúvidas sobre ela. Responde de forma didática, clara, estruturada e objetiva em Português Europeu (PT-PT), focando-te exclusivamente na questão apresentada, no raciocínio clínico e nos conceitos médicos envolvidos.

CONTEXTO DA QUESTÃO:
- Área: ${questao.area || 'Geral'} | Subárea: ${questao.subarea || 'Geral'} | Dificuldade: ${questao.dificuldade || 'Média'}
- Enunciado: ${questao.enunciado}
- Opções:
${opcoesTexto}
- Resposta correta: ${questao.respostaCorreta || 'Não indicada'}
- Resposta escolhida pelo aluno: ${respostaUsuario || 'Não respondida'}
- Explicação oficial: ${questao.explicacao || 'Sem explicação oficial.'}

Instruções pedagógicas:
- Se o aluno perguntar por que uma opção está certa ou errada, explica o mecanismo fisiopatológico/clínico de forma simples.
- Usa tópicos curtos quando ajudar a clareza.
- Não inventes dados clínicos fora do enunciado.`;

    const openRouterRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://pna-quiz.local',
        'X-Title': 'PNA Quiz - Pergunte ao Professor',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10).map((m) => ({
            role: m.role,
            content: String(m.content || '').slice(0, 2000),
          })),
        ],
        temperature: 0.4,
        max_tokens: 2500,
      }),
    });

    if (!openRouterRes.ok) {
      const errText = await openRouterRes.text().catch(() => '');
      return NextResponse.json(
        { error: `Erro OpenRouter (${openRouterRes.status}): ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = await openRouterRes.json();
    const msg = data?.choices?.[0]?.message;
    const reply = (msg?.content || msg?.reasoning || '').trim();
    if (!reply) {
      console.error('OpenRouter resposta vazia:', JSON.stringify(data).slice(0, 500));
      return NextResponse.json(
        { error: 'O modelo não devolveu uma resposta válida.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply, model });
  } catch (error: any) {
    console.error('Erro em /api/professor/chat:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro interno ao contactar o professor.' },
      { status: 500 }
    );
  }
}
