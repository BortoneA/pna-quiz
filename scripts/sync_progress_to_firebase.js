const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', 'pna-quiz', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', 'pna-quiz', 'backend', '.env') });

async function initFirebase() {
  const keyPath = path.join(__dirname, 'serviceAccountKey.json');
  if (!fs.existsSync(keyPath)) {
    throw new Error(`Credencial não encontrada em ${keyPath}`);
  }
  const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
  const db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });
  return { db, projectId: serviceAccount.project_id };
}

function getPrisma() {
  const candidates = [
    path.join(__dirname, '..', 'pna-quiz', 'node_modules', '.pnpm', '@prisma+client@5.22.0_prisma@5.22.0', 'node_modules', '@prisma', 'client'),
    path.join(__dirname, '..', 'pna-quiz', 'backend', 'node_modules', '@prisma', 'client'),
    path.join(__dirname, '..', 'pna-quiz', 'node_modules', '@prisma', 'client'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const { PrismaClient } = require(p);
      return new PrismaClient();
    }
  }
  return null;
}

async function main() {
  console.log('\n============================================================');
  console.log('   PNA QUIZ -- SINCRONIZADOR DE PROGRESSO COM FIRESTORE');
  console.log('============================================================\n');

  const { db, projectId } = await initFirebase();
  console.log(`[1/3] Conectado ao Firebase Firestore (Projeto: ${projectId})`);

  const prisma = getPrisma();
  if (!prisma) {
    console.log('[!] Prisma Client não encontrado. Criando documento base de progresso na nuvem.');
    await db.collection('progresso_usuario').doc('principal').set({
      xpTotal: 0,
      nivelAtual: 1,
      sequenciaDias: 0,
      maiorSequencia: 0,
      metaDiariaQuestoes: 20,
      atualizadoEm: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return;
  }

  try {
    console.log('[2/3] Lendo progresso do PostgreSQL...');
    const [progressoGeral, conquistasDesbloqueadas, tentativas, totalRespostas, totalAcertos] = await Promise.all([
      prisma.progressoGeral.findUnique({ where: { id: 1 } }),
      prisma.conquistaDesbloqueada.findMany(),
      prisma.tentativa.findMany({
        include: {
          respostas: {
            select: {
              questaoId: true,
              respostaEscolhida: true,
              correta: true,
              tempoRespostaSeg: true,
              respondidaEm: true,
            },
          },
        },
        orderBy: { iniciadoEm: 'desc' },
        take: 100,
      }),
      prisma.tentativaResposta.count(),
      prisma.tentativaResposta.count({ where: { correta: true } }),
    ]);

    const pgData = progressoGeral || {
      xpTotal: 0n,
      nivelAtual: 1,
      sequenciaDias: 0,
      maiorSequencia: 0,
      metaDiariaQuestoes: 20,
      ultimoDiaEstudo: null,
    };

    console.log(`  -> XP Total: ${pgData.xpTotal.toString()} | Nível: ${pgData.nivelAtual}`);
    console.log(`  -> Respostas: ${totalRespostas} (${totalAcertos} acertos) | Tentativas: ${tentativas.length}`);
    console.log(`  -> Conquistas desbloqueadas: ${conquistasDesbloqueadas.length}`);

    console.log('[3/3] Gravando progresso no Cloud Firestore...');
    const userRef = db.collection('progresso_usuario').doc('principal');
    await userRef.set({
      xpTotal: Number(pgData.xpTotal),
      nivelAtual: pgData.nivelAtual,
      sequenciaDias: pgData.sequenciaDias,
      maiorSequencia: pgData.maiorSequencia,
      metaDiariaQuestoes: pgData.metaDiariaQuestoes,
      ultimoDiaEstudo: pgData.ultimoDiaEstudo ? pgData.ultimoDiaEstudo.toISOString() : null,
      totalRespostas,
      totalAcertos,
      conquistasDesbloqueadasCount: conquistasDesbloqueadas.length,
      atualizadoEm: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    if (conquistasDesbloqueadas.length > 0) {
      const batch = db.batch();
      for (const cd of conquistasDesbloqueadas) {
        const cdRef = userRef.collection('conquistas_desbloqueadas').doc(cd.conquistaCodigo);
        batch.set(cdRef, {
          conquistaCodigo: cd.conquistaCodigo,
          desbloqueadaEm: cd.desbloqueadaEm ? cd.desbloqueadaEm.toISOString() : new Date().toISOString(),
        }, { merge: true });
      }
      await batch.commit();
      console.log(`  -> ${conquistasDesbloqueadas.length} conquistas desbloqueadas sincronizadas.`);
    }

    if (tentativas.length > 0) {
      const batch = db.batch();
      for (const t of tentativas) {
        const tRef = userRef.collection('tentativas').doc(t.id);
        batch.set(tRef, {
          id: t.id,
          quizId: t.quizId,
          status: t.status,
          totalQuestoes: t.totalQuestoes,
          totalAcertos: t.totalAcertos,
          totalErros: t.totalErros,
          tempoTotalSeg: t.tempoTotalSeg,
          xpGanho: t.xpGanho,
          iniciadoEm: t.iniciadoEm ? t.iniciadoEm.toISOString() : null,
          concluidoEm: t.concluidoEm ? t.concluidoEm.toISOString() : null,
          respostas: t.respostas.map((r) => ({
            questaoId: r.questaoId,
            respostaEscolhida: r.respostaEscolhida,
            correta: r.correta,
            tempoRespostaSeg: r.tempoRespostaSeg,
            respondidaEm: r.respondidaEm ? r.respondidaEm.toISOString() : null,
          })),
        }, { merge: true });
      }
      await batch.commit();
      console.log(`  -> ${tentativas.length} tentativas sincronizadas.`);
    }

    await db.collection('metadata').doc('sync_info').set({
      progressoSincronizadoEm: admin.firestore.FieldValue.serverTimestamp(),
      progressoStatus: 'COMPLETO',
    }, { merge: true });

    console.log('\n[✓] Progresso sincronizado com sucesso no Cloud Firestore!\n');
  } catch (err) {
    console.error('[!] Erro ao ler PostgreSQL (banco local pode estar desligado):', err.message);
    await db.collection('progresso_usuario').doc('principal').set({
      atualizadoEm: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    console.log('[✓] Documento base de progresso garantido no Firestore.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
