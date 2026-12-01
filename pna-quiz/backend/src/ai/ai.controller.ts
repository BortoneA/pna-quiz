import { Controller, Post, Body, Get, Headers } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Inteligência Artificial (Gemini)')
@Controller('api/ai')
export class AiController {
  constructor(private readonly geminiService: GeminiService) {}

  @Get('status')
  @ApiOperation({ summary: 'Verificar status da integração com a API Gemini' })
  getStatus() {
    const hasKey = !!process.env.GEMINI_API_KEY?.trim();
    const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    return {
      configurado: hasKey,
      modelo: model,
      modelosDisponiveis: [
        { id: 'gemini-3.8-flash', nome: 'Gemini 3.8 Flash (Recomendado - Mais recente)' },
        { id: 'gemini-3.1-flash-lite', nome: 'Gemini 3.1 Flash-Lite (Ultra rápido)' },
        { id: 'gemini-3.6-flash', nome: 'Gemini 3.6 Flash' },
        { id: 'gemini-3.1-pro-preview', nome: 'Gemini 3.1 Pro Preview (Raciocínio clínico profundo)' },
        { id: 'gemini-flash-latest', nome: 'Gemini Flash Latest' },
      ],
    };
  }

  @Post('corrigir-ortografia')
  @ApiOperation({ summary: 'Sugerir correção ortográfica do enunciado sem alterar dados médicos' })
  @ApiResponse({ status: 200, description: 'Correção ortográfica sugerida com sucesso.' })
  corrigirOrtografia(
    @Body() body: { questaoId?: string; enunciado?: string; apiKey?: string; model?: string },
    @Headers('x-gemini-key') headerKey?: string,
  ) {
    const key = body.apiKey || headerKey;
    return this.geminiService.corrigirOrtografia(body.questaoId, body.enunciado, key, body.model);
  }

  @Post('gerar-explicacao')
  @ApiOperation({ summary: 'Gerar explicação médica estruturada no padrão PNA' })
  @ApiResponse({ status: 200, description: 'Explicação gerada com sucesso.' })
  gerarExplicacao(
    @Body() body: { questaoId: string; apiKey?: string; model?: string },
    @Headers('x-gemini-key') headerKey?: string,
  ) {
    const key = body.apiKey || headerKey;
    return this.geminiService.gerarExplicacao(body.questaoId, key, body.model);
  }
}
