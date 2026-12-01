const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Iniciando sincronização do Banco de Dados PostgreSQL na VPS...');

  // Caminho do JSON de 5.073 questões auditadas
  const jsonPath = path.resolve(__dirname, '../../banco_questoes_pna_recategorizado_4a_edicao.json');
  if (!fs.existsSync(jsonPath)) {
    console.error('❌ Arquivo JSON não encontrado em:', jsonPath);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const questoes = Array.isArray(raw) ? raw : raw.questoes;
  console.log(`📦 Lendo ${questoes.length} questões auditadas...`);

  // Cache para Áreas, Capítulos e Subáreas
  const areasCache = new Map();
  const capitulosCache = new Map();
  const subareasCache = new Map();

  // 1. Processar e garantir Taxonomia (Áreas -> Capítulos -> Subáreas)
  console.log('1️⃣ Sincronizando Taxonomia das 17 Grandes Áreas e Subáreas...');
  for (const q of questoes) {
    const areaNome = q.area || 'Clínica Geral';
    const subareaNome = q.subarea || 'Geral';
    const capituloNome = q.capitulo_nome || areaNome;
    const capituloNum = q.capitulo_numero || 1;
    const subareaCodigo = q.subarea_codigo || '1.1';

    // Área
    if (!areasCache.has(areaNome)) {
      const area = await prisma.area.upsert({
        where: { nome: areaNome },
        update: {},
        create: { nome: areaNome },
      });
      areasCache.set(areaNome, area);
    }
    const area = areasCache.get(areaNome);

    // Capítulo
    const capKey = `${area.id}-${capituloNum}`;
    if (!capitulosCache.has(capKey)) {
      const capitulo = await prisma.capitulo.upsert({
        where: {
          areaId_numero: {
            areaId: area.id,
            numero: capituloNum,
          },
        },
        update: { nome: capituloNome },
        create: {
          areaId: area.id,
          numero: capituloNum,
          nome: capituloNome,
        },
      });
      capitulosCache.set(capKey, capitulo);
    }
    const capitulo = capitulosCache.get(capKey);

    // Subárea
    const subKey = `${capitulo.id}-${subareaCodigo}`;
    if (!subareasCache.has(subKey)) {
      const subarea = await prisma.subarea.upsert({
        where: {
          capituloId_codigo: {
            capituloId: capitulo.id,
            codigo: subareaCodigo,
          },
        },
        update: { nome: subareaNome },
        create: {
          capituloId: capitulo.id,
          codigo: subareaCodigo,
          nome: subareaNome,
        },
      });
      subareasCache.set(subKey, subarea);
    }
  }

  console.log('2️⃣ Sincronizando Questões e Alternativas em lote (Upsert)...');
  let processadas = 0;

  for (const q of questoes) {
    const area = areasCache.get(q.area || 'Clínica Geral');
    const capituloNum = q.capitulo_numero || 1;
    const capitulo = capitulosCache.get(`${area.id}-${capituloNum}`);
    const subarea = subareasCache.get(`${capitulo.id}-${q.subarea_codigo || '1.1'}`);

    // Upsert da questão
    await prisma.questao.upsert({
      where: { id: q.id },
      update: {
        numero: q.numero,
        parte: q.parte,
        anoDaProva: q.ano_da_prova,
        nivelDeDificuldade: q.nivel_de_dificuldade,
        enunciado: q.enunciado,
        respostaCorreta: q.resposta_correta,
        explicacao: q.explicacao,
        doencaOuConjunto: q.doenca_ou_conjunto_de_doencas,
        subareaId: subarea ? subarea.id : null,
        ativa: true,
      },
      create: {
        id: q.id,
        numero: q.numero,
        parte: q.parte,
        anoDaProva: q.ano_da_prova,
        nivelDeDificuldade: q.nivel_de_dificuldade,
        enunciado: q.enunciado,
        respostaCorreta: q.resposta_correta,
        explicacao: q.explicacao,
        doencaOuConjunto: q.doenca_ou_conjunto_de_doencas,
        subareaId: subarea ? subarea.id : null,
        ativa: true,
      },
    });

    // Alternativas
    if (q.alternativas && typeof q.alternativas === 'object') {
      const alts = Array.isArray(q.alternativas)
        ? q.alternativas
        : Object.entries(q.alternativas).map(([letra, texto]) => ({ letra, texto }));

      for (const alt of alts) {
        if (!alt.letra || !alt.texto) continue;
        await prisma.alternativa.upsert({
          where: {
            questaoId_letra: {
              questaoId: q.id,
              letra: alt.letra,
            },
          },
          update: { texto: alt.texto },
          create: {
            questaoId: q.id,
            letra: alt.letra,
            texto: alt.texto,
          },
        });
      }
    }

    processadas++;
    if (processadas % 500 === 0 || processadas === questoes.length) {
      console.log(`  ⏳ Progresso: ${processadas} / ${questoes.length} questões sincronizadas...`);
    }
  }

  console.log('✅ Sincronização em tempo real concluída com sucesso no PostgreSQL!');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
