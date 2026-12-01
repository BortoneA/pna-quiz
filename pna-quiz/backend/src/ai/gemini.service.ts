import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleGenAI } from '@google/genai';

export interface OrtografiaResult {
  enunciadoOriginal: string;
  enunciadoCorrigido: string;
  alteracoesRealizadas: string[];
}

export interface ExplicacaoResult {
  grandeArea: string;
  subarea: string;
  especialidade?: string;
  temaAbordado: string;
  explicacaoCorreta?: string;
  analiseDistratores?: Record<string, string>;
  textoCompletoFormatado: string;
}

@Injectable()
export class GeminiService {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(apiKeyOverride?: string): GoogleGenAI {
    const apiKey = apiKeyOverride?.trim() || process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new BadRequestException(
        'Chave da API do Google Gemini não configurada. Defina GEMINI_API_KEY no arquivo .env ou informe-a na solicitação.',
      );
    }
    return new GoogleGenAI({ apiKey });
  }

  private getModelName(modelOverride?: string): string {
    return modelOverride?.trim() || process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  }

  // Corrigir ortografia do enunciado sem alterar dados médicos
  async corrigirOrtografia(
    questaoId?: string,
    enunciadoParam?: string,
    apiKeyOverride?: string,
    modelOverride?: string,
  ): Promise<OrtografiaResult> {
    let enunciadoOriginal = enunciadoParam?.trim();

    if (questaoId && !enunciadoOriginal) {
      const q = await this.prisma.questao.findUnique({ where: { id: questaoId } });
      if (!q) {
        throw new BadRequestException(`Questão com ID ${questaoId} não encontrada.`);
      }
      enunciadoOriginal = q.enunciado;
    }

    if (!enunciadoOriginal) {
      throw new BadRequestException('Enunciado não fornecido para correção.');
    }

    const ai = this.getClient(apiKeyOverride);
    const model = this.getModelName(modelOverride);

    const prompt = `Você é um revisor de texto e especialista na Prova Nacional de Acesso (PNA) de Portugal.
Sua única tarefa é revisar e corrigir a ortografia, acentuação, pontuação, concordância gramatical e limpar artefatos de digitalização/OCR (como quebras de linha indevidas, hífens quebrados, caracteres corrompidos) do enunciado da questão médica abaixo.

REGRAS CRÍTICAS E INVIOLÁVEIS:
1. NÃO altere o conteúdo clínico, o diagnóstico, os sinais vitais, dosagens, valores de exames, idades, sexo ou tempo de evolução.
2. NÃO adicione novas informações e NÃO resuma o texto.
3. Respeite os termos médicos técnicos na norma culta em Português (padrão PNA / Portugal, ex: "clónus", "pressão arterial", "sintomas", "débito").
4. Se o texto já estiver correto, mantenha o enunciado exatamente idêntico.

Responda APENAS em JSON no formato:
{
  "enunciadoCorrigido": "texto completo revisado",
  "alteracoesRealizadas": ["descrição curta da alteração 1", "descrição curta da alteração 2"]
}

ENUNCIADO ORIGINAL:
"""
${enunciadoOriginal}
"""`;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const responseText = response.text?.trim() || '{}';
      const parsed = JSON.parse(responseText);

      return {
        enunciadoOriginal,
        enunciadoCorrigido: parsed.enunciadoCorrigido || enunciadoOriginal,
        alteracoesRealizadas: Array.isArray(parsed.alteracoesRealizadas) ? parsed.alteracoesRealizadas : [],
      };
    } catch (err: any) {
      throw new InternalServerErrorException(
        `Erro ao consultar a API do Gemini: ${err.message || 'Falha na comunicação com o modelo.'}`,
      );
    }
  }

  // Gerar explicação médica estruturada da questão
  async gerarExplicacao(
    questaoId: string,
    apiKeyOverride?: string,
    modelOverride?: string,
  ): Promise<ExplicacaoResult> {
    const q = await this.prisma.questao.findUnique({
      where: { id: questaoId },
      include: {
        alternativas: { orderBy: { letra: 'asc' } },
        subarea: {
          include: {
            capitulo: {
              include: { area: true },
            },
          },
        },
      },
    });

    if (!q) {
      throw new BadRequestException(`Questão com ID ${questaoId} não encontrada.`);
    }

    const altCorreta = q.alternativas.find((a) => a.letra === q.respostaCorreta);
    const textoAltCorreta = altCorreta?.texto || '';

    const alternativasFormatadas = q.alternativas
      .map((alt) => `${alt.letra}) ${alt.texto}`)
      .join('\n');

    const areaSugerida = q.subarea?.capitulo?.area?.nome || '';
    const subareaSugerida = q.subarea?.nome || q.subarea?.capitulo?.nome || '';
    const temaSugerido = q.doencaOuConjunto || '';

    const ai = this.getClient(apiKeyOverride);
    const model = this.getModelName(modelOverride);

    const prompt = `Você é um médico preceptor e consultor sênior da Prova Nacional de Acesso (PNA - Portugal) e dos Manuais APNA 4ª Edição.
Com base nos dados oficiais da questão fornecida a seguir, elabore uma explicação pedagógica de alto nível clínico rigorosamente no modelo padronizado abaixo.

DADOS DA QUESTÃO:
- ID: ${q.id}
- Grande área sugerida: ${areaSugerida || 'Deduzir pelo caso clínico'}
- Especialidade/Subárea sugerida: ${subareaSugerida || 'Deduzir pelo caso clínico'}
- Subtema/Tema sugerido: ${temaSugerido || 'Deduzir pelo caso clínico'}
- Enunciado:
"""
${q.enunciado}
"""

- Alternativas:
${alternativasFormatadas}

- GABARITO OFICIAL (Resposta Correta): ${q.respostaCorreta}) ${textoAltCorreta}

DIRETRIZES OBRIGATÓRIAS:
1. O gabarito oficial informado (${q.respostaCorreta}) é a resposta correta e incontestável. NUNCA a contradiga.
2. Respeite a terminologia e ortografia em Português de Portugal (ex.: "colagénio", "trombocitopénica", "défice", "sintomas", "clónus", "manifestações hemorrágicas").
3. A explicação DEVE seguir ESTRITAMENTE o modelo de 5 seções estruturadas a seguir:

MODELO EXATO DE RESPOSTA:
Resposta correta: ${q.respostaCorreta} — ${textoAltCorreta}

1. Identificação da questão

Grande área: [Grande área médica, ex: Medicina Interna, Cirurgia Geral, Pediatria, etc.]

Especialidade: [Especialidade médica específica, ex: Hematologia, Neurologia, etc.]

Subtema: [Subtema e patologia central abordada]

2. Raciocínio clínico

[Explicação clara e aprofundada da fisiopatologia e do raciocínio diagnóstico principal em 2 a 4 parágrafos]

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| [Achado 1 do enunciado] | [Interpretação clínica e raciocínio] |
| [Achado 2 do enunciado] | [Interpretação clínica e raciocínio] |
| [Achado 3 do enunciado] | [Interpretação clínica e raciocínio] |
| [Achado ou exame negativo] | [Porque afasta diagnósticos diferenciais] |

3. Porque estão erradas as outras alternativas?

[Para CADA uma das alternativas de A até E, em ordem cronológica de letras:]
A) [Texto da alternativa A]: [Explicação detalhada e fundamentada de porque está incorreta ou inaplicável]
B) [Texto da alternativa B]: [Explicação detalhada...]
(E para a alternativa correta ${q.respostaCorreta}: "${q.respostaCorreta}) ${textoAltCorreta}: correta. [Síntese justificativa fundamentando a resposta]")

4. O que estudar para a PNA?
Alta relevância para revisão

[Nome da Doença/Tema] — pontos essenciais

| Característica | [Nome da Doença/Tema] |
| :--- | :--- |
| [Fator etiológico / Mecanismo celular] | [...] |
| [Fisiopatologia / Órgãos afetados] | [...] |
| [Manifestações clínicas / Estigmas] | [...] |
| [Exames complementares / Diagnóstico] | [...] |
| [Abordagem terapêutica de 1ª linha] | [...] |

Diagnóstico diferencial que vale a pena memorizar:

| Défice / Patologia | Manifestação clássica |
| :--- | :--- |
| [Diferencial 1] | [Manifestação clássica / Sinal patognomónico] |
| [Diferencial 2] | [Manifestação clássica / Sinal patognomónico] |
| [Diferencial 3] | [Manifestação clássica / Sinal patognomónico] |
| [Diferencial 4] | [Manifestação clássica / Sinal patognomónico] |

5. Insight para a prova

Associação que deves memorizar:

[Achado 1] + [Achado 2] + [Achado 3] + [Achado 4] = [DIAGNÓSTICO / CONDUTA FINAL].

[Parágrafo explicativo da diferença clínica crucial, prevenindo erros comuns da banca examinadora.]

Dica PNA: [Dica prática, mnemónica ou atalho mental de alta rentabilidade para a prova PNA.]

Responda ESTRITAMENTE em formato JSON com o seguinte formato:
{
  "grandeArea": "Nome da grande área médica",
  "especialidade": "Nome da especialidade médica",
  "subtema": "Nome do subtema e doença",
  "textoCompletoFormatado": "O texto completo integral da resposta formatado exatamente como especificado no modelo acima, incluindo todas as 5 seções, tabelas em Markdown e cabeçalhos."
}`;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text?.trim() || '{}';
      const parsed = JSON.parse(responseText);

      const grandeArea = parsed.grandeArea || areaSugerida || 'Medicina Interna';
      const especialidade = parsed.especialidade || subareaSugerida || 'Geral';
      const subtema = parsed.subtema || temaSugerido || 'Caso Clínico';
      const textoCompletoFormatado = parsed.textoCompletoFormatado?.trim() || '';

      return {
        grandeArea,
        subarea: especialidade,
        especialidade,
        temaAbordado: subtema,
        textoCompletoFormatado,
      };
    } catch (err: any) {
      throw new InternalServerErrorException(
        `Erro ao consultar a API do Gemini: ${err.message || 'Falha na comunicação com o modelo.'}`,
      );
    }
  }
}
