import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CATALOGO_CONQUISTAS, ConquistaCatalogoItem } from './conquistas.catalogo';

@Injectable()
export class ProgressoService {
  constructor(private readonly prisma: PrismaService) {}

  // Retorna o XP necessário para alcançar o nível N
  getXpNecessarioParaNivel(nivel: number): number {
    if (nivel <= 1) return 0;
    return Math.round(100 * Math.pow(nivel, 1.45));
  }

  // Calcula o nível com base no XP acumulado
  getNivelPorXp(xp: bigint): number {
    let nivel = 1;
    for (let n = 1; n <= 100; n++) {
      const xpReq = this.getXpParaNivelAcumulado(n);
      if (xp >= BigInt(xpReq)) {
        nivel = n;
      } else {
        break;
      }
    }
    return nivel;
  }

  // Retorna o XP acumulado necessário para chegar ao nível N (soma dos XPs de todos os níveis anteriores)
  getXpParaNivelAcumulado(nivel: number): number {
    let totalXp = 0;
    for (let i = 1; i < nivel; i++) {
      totalXp += this.getXpNecessarioParaNivel(i);
    }
    return totalXp;
  }

  // Conceder XP de forma idempotente
  async concederXp(
    tipoEvento: string,
    xpPontos: number,
    chaveIdempotencia: string,
    detalhes?: any,
  ) {
    // 1. Verificar se o evento de XP já foi processado
    const eventoExistente = await this.prisma.xpEvento.findUnique({
      where: { chaveIdempotencia },
    });

    if (eventoExistente) {
      return { duplicado: true, xpGanho: 0 };
    }

    // 2. Criar o evento de XP e atualizar o progresso geral em uma transação atômica
    const result = await this.prisma.$transaction(async (tx) => {
      // Registrar evento
      const novoEvento = await tx.xpEvento.create({
        data: {
          chaveIdempotencia,
          tipoEvento,
          xpPontos,
          detalhes,
        },
      });

      // Buscar progresso geral atual (ou criar se não existir)
      let progresso = await tx.progressoGeral.findUnique({
        where: { id: 1 },
      });

      if (!progresso) {
        progresso = await tx.progressoGeral.create({
          data: {
            id: 1,
            xpTotal: 0,
            nivelAtual: 1,
            metaDiariaQuestoes: 20,
          },
        });
      }

      const novoXpTotal = progresso.xpTotal + BigInt(xpPontos);
      const novoNivel = this.getNivelPorXp(novoXpTotal);
      const subiuNivel = novoNivel > progresso.nivelAtual;

      // Atualizar progresso geral
      const progressoAtualizado = await tx.progressoGeral.update({
        where: { id: 1 },
        data: {
          xpTotal: novoXpTotal,
          nivelAtual: novoNivel,
          ultimoDiaEstudo: new Date(),
        },
      });

      return {
        novoEvento,
        progresso: progressoAtualizado,
        subiuNivel,
        nivelAntigo: progresso.nivelAtual,
        nivelNovo: novoNivel,
      };
    });

    // 3. Verificar se novas conquistas foram desbloqueadas
    await this.verificarConquistas(result.progresso.xpTotal);

    return {
      duplicado: false,
      xpGanho: xpPontos,
      xpTotal: result.progresso.xpTotal.toString(),
      nivelAtual: result.progresso.nivelAtual,
      subiuNivel: result.subiuNivel,
      nivelNovo: result.nivelNovo,
    };
  }

  // Lista completa de Conquistas do PNA Quiz (210 conquistas)
  private readonly CATALOGO_CONQUISTAS: ConquistaCatalogoItem[] = CATALOGO_CONQUISTAS;

  private async coletarMetricasUsuario(xpTotal: bigint) {
    const [totalRespostas, totalAcertos, progresso, respostasDetalhadas, tentativasConcluidas] = await Promise.all([
      this.prisma.tentativaResposta.count(),
      this.prisma.tentativaResposta.count({ where: { correta: true } }),
      this.prisma.progressoGeral.findUnique({ where: { id: 1 } }),
      this.prisma.tentativaResposta.findMany({
        select: {
          questaoId: true,
          correta: true,
          questao: {
            select: {
              subarea: {
                select: {
                  capitulo: {
                    select: {
                      area: { select: { nome: true } },
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { respondidaEm: 'asc' },
      }),
      this.prisma.tentativa.findMany({
        where: { status: 'concluido' },
        select: {
          totalQuestoes: true,
          totalAcertos: true,
          quiz: { select: { tipo: true } },
        },
      }),
    ]);

    const sequenciaDias = progresso?.sequenciaDias || 0;
    const maiorSequencia = progresso?.maiorSequencia || 0;
    const nivelAtual = progresso?.nivelAtual || 1;
    const xpNum = Number(xpTotal);

    // Calcular domínio inteligente por questão, erros superados, streak máximo e acertos por área
    const porQuestao = new Map<string, { acertos: number; erros: number; seqAtual: number; jaErrou: boolean }>();
    const porArea = new Map<string, number>();
    let streakAtual = 0;
    let streakMax = 0;

    for (const r of respostasDetalhadas) {
      if (r.correta) {
        streakAtual += 1;
        if (streakAtual > streakMax) streakMax = streakAtual;
      } else {
        streakAtual = 0;
      }

      const prev = porQuestao.get(r.questaoId) || { acertos: 0, erros: 0, seqAtual: 0, jaErrou: false };
      if (r.correta) {
        prev.acertos += 1;
        prev.seqAtual += 1;
      } else {
        prev.erros += 1;
        prev.seqAtual = 0;
        prev.jaErrou = true;
      }
      porQuestao.set(r.questaoId, prev);

      const areaNome = r.questao?.subarea?.capitulo?.area?.nome;
      if (areaNome) {
        porArea.set(areaNome, (porArea.get(areaNome) || 0) + 1);
      }
    }

    let questoesDominadas = 0;
    let questoesConsolidadas = 0;
    let errosSuperados = 0;
    let revisoesEspacadas = 0;

    for (const [, st] of porQuestao) {
      const total = st.acertos + st.erros;
      if (total > 1) revisoesEspacadas += total - 1;
      if (st.seqAtual >= 2 && st.acertos > st.erros) {
        questoesConsolidadas += 1;
      }
      if (st.seqAtual >= 3 || (st.seqAtual >= 2 && st.erros === 0)) {
        questoesDominadas += 1;
      }
      if (st.jaErrou && st.seqAtual >= 2) {
        errosSuperados += 1;
      }
    }

    let simuladosConcluidos = 0;
    let melhorTaxaQuiz = 0;
    for (const t of tentativasConcluidas) {
      if (t.quiz?.tipo === 'simulado' || t.totalQuestoes >= 50) {
        simuladosConcluidos += 1;
      }
      if (t.totalQuestoes >= 10) {
        const taxa = Math.round((t.totalAcertos / t.totalQuestoes) * 100);
        if (taxa > melhorTaxaQuiz) melhorTaxaQuiz = taxa;
      }
    }

    return {
      totalRespostas,
      totalAcertos,
      sequenciaDias,
      maiorSequencia,
      questoesDominadas,
      questoesConsolidadas,
      errosSuperados,
      revisoesEspacadas,
      simuladosConcluidos,
      quizRapidoRespostas: totalRespostas,
      streakAcertos: streakMax,
      nivelAtual,
      xpTotal: xpNum,
      melhorTaxaQuiz,
      porArea,
    };
  }

  private getValorMetrica(metricas: Awaited<ReturnType<ProgressoService['coletarMetricasUsuario']>>, metricKey: string): number {
    if (metricKey.startsWith('area:')) {
      const areaNome = metricKey.slice(5);
      return metricas.porArea.get(areaNome) || 0;
    }
    const val = (metricas as any)[metricKey];
    return typeof val === 'number' ? val : 0;
  }

  // Verificar conquistas qualificadas pelo XP ou progresso (otimizado em lote)
  async verificarConquistas(xpTotal: bigint) {
    // 1. Garantir catálogo sincronizado no banco em lote
    const existentes = await this.prisma.conquista.findMany({ select: { codigo: true } });
    const existentesSet = new Set(existentes.map((e) => e.codigo));
    const faltantes = this.CATALOGO_CONQUISTAS.filter((c) => !existentesSet.has(c.codigo));

    if (faltantes.length > 0) {
      await this.prisma.conquista.createMany({
        data: faltantes.map((c) => ({
          codigo: c.codigo,
          titulo: c.titulo,
          descricao: c.descricao,
          categoria: c.categoria,
          icone: c.icone,
          metaValor: c.metaValor,
          xpRecompensa: c.xpRecompensa,
        })),
        skipDuplicates: true,
      });
    }

    // 2. Avaliar desbloqueios em lote
    const metricas = await this.coletarMetricasUsuario(xpTotal);
    const jaDesbloqueadas = new Set(
      (await this.prisma.conquistaDesbloqueada.findMany({ select: { conquistaCodigo: true } })).map(
        (cd) => cd.conquistaCodigo,
      ),
    );

    const novasDesbloqueadas: ConquistaCatalogoItem[] = [];
    for (const c of this.CATALOGO_CONQUISTAS) {
      if (jaDesbloqueadas.has(c.codigo)) continue;
      const valorAtual = this.getValorMetrica(metricas, c.metricKey);
      if (valorAtual >= c.metaValor) {
        novasDesbloqueadas.push(c);
      }
    }

    if (novasDesbloqueadas.length > 0) {
      await this.prisma.conquistaDesbloqueada.createMany({
        data: novasDesbloqueadas.map((c) => ({ conquistaCodigo: c.codigo })),
        skipDuplicates: true,
      });

      const xpBonusTotal = novasDesbloqueadas.reduce((acc, c) => acc + c.xpRecompensa, 0);
      if (xpBonusTotal > 0) {
        await this.prisma.progressoGeral.update({
          where: { id: 1 },
          data: { xpTotal: { increment: BigInt(xpBonusTotal) } },
        });
      }
    }
  }

  // Consultar o progresso geral e todas as conquistas com avanço parcial
  async getProgresso() {
    let progresso = await this.prisma.progressoGeral.findUnique({
      where: { id: 1 },
    });

    if (!progresso) {
      progresso = await this.prisma.progressoGeral.create({
        data: {
          id: 1,
          xpTotal: 0,
          nivelAtual: 1,
          metaDiariaQuestoes: 20,
        },
      });
    }

    await this.verificarConquistas(progresso.xpTotal);

    // Recarregar progresso após eventuais bônus de conquistas
    progresso = (await this.prisma.progressoGeral.findUnique({ where: { id: 1 } })) || progresso;
    const metricas = await this.coletarMetricasUsuario(progresso.xpTotal);

    const xpTotalNum = Number(progresso.xpTotal);
    const nivelAtual = this.getNivelPorXp(progresso.xpTotal);
    const xpAcumuladoNivelAtual = this.getXpParaNivelAcumulado(nivelAtual);
    const xpNecessarioProximo = this.getXpNecessarioParaNivel(nivelAtual);
    const xpProgressoNivel = Math.max(0, xpTotalNum - xpAcumuladoNivelAtual);

    const desbloqueadasMap = new Map(
      (await this.prisma.conquistaDesbloqueada.findMany()).map((cd) => [cd.conquistaCodigo, cd.desbloqueadaEm]),
    );

    const conquistasDetalhadas = this.CATALOGO_CONQUISTAS.map((c) => {
      const valorBruto = this.getValorMetrica(metricas, c.metricKey);
      const estaDesbloqueada = desbloqueadasMap.has(c.codigo);

      return {
        codigo: c.codigo,
        titulo: c.titulo,
        descricao: c.descricao,
        categoria: c.categoria,
        icone: c.icone,
        metaValor: c.metaValor,
        valorAtual: Math.min(valorBruto, c.metaValor),
        xpRecompensa: c.xpRecompensa,
        desbloqueada: estaDesbloqueada,
        desbloqueadaEm: desbloqueadasMap.get(c.codigo) || null,
        percentual: estaDesbloqueada ? 100 : Math.min(Math.round((valorBruto / c.metaValor) * 100), 100),
      };
    });

    return {
      xpTotal: xpTotalNum,
      nivelAtual,
      xpProgressoNivel,
      xpNecessarioProximo,
      percentualNivel: Math.min(Math.round((xpProgressoNivel / xpNecessarioProximo) * 100), 100),
      sequenciaDias: progresso.sequenciaDias,
      maiorSequencia: progresso.maiorSequencia,
      metaDiariaQuestoes: progresso.metaDiariaQuestoes ?? 20,
      totalDesbloqueadas: desbloqueadasMap.size,
      totalConquistas: this.CATALOGO_CONQUISTAS.length,
      percentualConquistas: Math.round((desbloqueadasMap.size / this.CATALOGO_CONQUISTAS.length) * 100),
      conquistas: conquistasDetalhadas,
    };
  }
}

