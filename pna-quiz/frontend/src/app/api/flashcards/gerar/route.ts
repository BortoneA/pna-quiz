import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface GeneratedCard {
  temaCentral: string;
  frente: string;
  verso: string;
  dicaClinica: string;
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY não configurada no servidor.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { questaoId, enunciado, respostaCorreta, textoRespostaCorreta, explicacao, area, subarea } = body;

    if (!enunciado) {
      return NextResponse.json({ error: 'Enunciado da questão é obrigatório.' }, { status: 400 });
    }

    const model = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4.1-flash-1017';

    const prompt = `És um professor especialista na Prova Nacional de Acesso (PNA - Portugal).
Com base na questão médica abaixo e na sua explicação, cria 2 flashcards de alto rendimento estilo Anki sobre os TEMAS CENTRAIS cobrados na questão (diagnóstico, critério, exame de 1.ª linha ou conduta terapêutica).

Regras obrigatórias:
1. Usa Português Europeu médico rigoroso (ex.: enfarte, terapêutica, défice, ecografia, doente).
2. Cada flashcard deve ser direto, objetivo e memorizável:
   - "temaCentral": nome curto do conceito-chave (máx. 6 palavras).
   - "frente": pergunta clínica objetiva ou gatilho de decisão (máx. 2 frases).
   - "verso": resposta direta, precisa e baseada em evidências (máx. 3 frases).
   - "dicaClinica": regra mnemónica ou armadilha clássica de prova (1 frase).
3. Responde EXCLUSIVAMENTE com um JSON válido no formato:
{
  "flashcards": [
    {
      "temaCentral": "...",
      "frente": "...",
      "verso": "...",
      "dicaClinica": "..."
    }
  ]
}

Dados da questão (${questaoId || 'PNA'} | ${area || 'Medicina'} / ${subarea || 'Geral'}):
Enunciado: ${String(enunciado).slice(0, 1400)}
Resposta Correta: ${respostaCorreta || ''} — ${textoRespostaCorreta || ''}
Resumo da Explicação: ${String(explicacao || '').slice(0, 2200)}`;

    const callOpenRouter = async (selectedModel: string) => {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://pnaquiz.app',
          'X-Title': 'PNA Quiz 4a Edicao',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: 'system',
              content: 'Responde sempre apenas em JSON válido, sem markdown extra fora do objeto JSON.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 750,
          response_format: { type: 'json_object' },
        }),
      });
      return res;
    };

    const parseFlashcardsJson = (rawContent: string): GeneratedCard[] => {
      const cleaned = rawContent
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const tryParse = (str: string): GeneratedCard[] | null => {
        try {
          const obj = JSON.parse(str);
          return Array.isArray(obj?.flashcards) ? obj.flashcards.slice(0, 3) : null;
        } catch {
          return null;
        }
      };

      let cards = tryParse(cleaned);
      if (cards && cards.length > 0) return cards;

      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        cards = tryParse(match[0]);
        if (cards && cards.length > 0) return cards;

        // Tentar limpar vírgulas sobrando e quebras de linha literais
        const sanitized = match[0]
          .replace(/,\s*([\]}])/g, '$1')
          .replace(/\r?\n/g, ' ');
        cards = tryParse(sanitized);
        if (cards && cards.length > 0) return cards;
      }

      return [];
    };

    let response = await callOpenRouter(model);
    let completion = response.ok ? await response.json() : null;
    let flashcards = completion
      ? parseFlashcardsJson(completion?.choices?.[0]?.message?.content || '{}')
      : [];

    if (flashcards.length === 0) {
      // Fallback automático para Gemini 2.5 Flash Lite se falhar ou vier JSON inválido
      response = await callOpenRouter('google/gemini-2.5-flash-lite');
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        return NextResponse.json(
          { error: `Erro OpenRouter (${response.status}): ${errText.slice(0, 200)}` },
          { status: 502 }
        );
      }
      completion = await response.json();
      flashcards = parseFlashcardsJson(completion?.choices?.[0]?.message?.content || '{}');
    }

    if (flashcards.length === 0) {
      return NextResponse.json(
        { error: 'A IA não retornou flashcards válidos. Tente novamente.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      modelUsed: completion?.model || model,
      flashcards,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Erro interno ao gerar flashcards via OpenRouter.' },
      { status: 500 }
    );
  }
}
