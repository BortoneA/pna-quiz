import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function getFirestoreAdmin() {
  const rootDir = path.resolve(process.cwd(), '..', '..');
  const keyCandidates = [
    path.join(rootDir, 'scripts', 'serviceAccountKey.json'),
    path.join(rootDir, 'serviceAccountKey.json'),
    path.join(rootDir, 'pna-quiz', 'serviceAccountKey.json'),
  ];

  const keyPath = keyCandidates.find((p) => fs.existsSync(p));
  if (!keyPath) {
    throw new Error('serviceAccountKey.json não encontrado.');
  }

  const adminPath = path.join(rootDir, 'scripts', 'node_modules', 'firebase-admin');
  const nodeRequire = eval('require') as NodeRequire;
  const admin = nodeRequire(fs.existsSync(adminPath) ? adminPath : 'firebase-admin');

  const firstInit = !admin.apps.length;
  if (firstInit) {
    const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  const db = admin.firestore();
  if (firstInit) {
    db.settings({ ignoreUndefinedProperties: true });
  }
  return { db, admin };
}

export async function GET() {
  try {
    const { db } = getFirestoreAdmin();
    const docSnap = await db.collection('progresso_usuario').doc('principal').get();
    if (!docSnap.exists) {
      return NextResponse.json({ spacedItems: {}, errorLog: [], xpTotal: 0, nivelAtual: 1 });
    }
    const data = docSnap.data() || {};
    return NextResponse.json({
      spacedItems: data.spacedItems || {},
      errorLog: data.errorLog || [],
      flashcards: data.flashcards || [],
      revisionTopics: data.revisionTopics || [],
      xpTotal: data.xpTotal || 0,
      nivelAtual: data.nivelAtual || 1,
      sequenciaDias: data.sequenciaDias || 0,
      maiorSequencia: data.maiorSequencia || 0,
      totalRespostas: data.totalRespostas || 0,
      totalAcertos: data.totalAcertos || 0,
      atualizadoEm: data.atualizadoEm ? data.atualizadoEm.toDate?.()?.toISOString?.() || null : null,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Falha ao consultar Firestore' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const localSpaced: Record<string, any> | undefined = body.spacedItems;
    const localErrors: any[] | undefined = Array.isArray(body.errorLog) ? body.errorLog : undefined;
    const localFlashcards: any[] | undefined = Array.isArray(body.flashcards) ? body.flashcards : undefined;
    const localRevisionTopics: any[] | undefined = Array.isArray(body.revisionTopics) ? body.revisionTopics : undefined;

    const { db, admin } = getFirestoreAdmin();
    const docRef = db.collection('progresso_usuario').doc('principal');
    const existingSnap = await docRef.get();
    const existingData = existingSnap.exists ? existingSnap.data() || {} : {};
    const cloudSpaced: Record<string, any> = existingData.spacedItems || {};

    // Mesclar itens de domínio mantendo o histórico mais completo/recente por questão
    const mergedSpaced: Record<string, any> = { ...cloudSpaced };
    if (localSpaced) {
      for (const [qId, item] of Object.entries(localSpaced)) {
        const cloudItem = cloudSpaced[qId];
        if (!cloudItem) {
          mergedSpaced[qId] = item;
        } else {
          const localLen = Array.isArray(item?.history) ? item.history.length : 0;
          const cloudLen = Array.isArray(cloudItem?.history) ? cloudItem.history.length : 0;
          const localDate = item?.lastReviewedDate || '';
          const cloudDate = cloudItem?.lastReviewedDate || '';
          if (localLen > cloudLen || (localLen === cloudLen && localDate > cloudDate)) {
            mergedSpaced[qId] = item;
          }
        }
      }
    }

    // Mesclar flashcards Anki mantendo o histórico de revisões mais completo por ID
    const cloudFlashcards: any[] = Array.isArray(existingData.flashcards) ? existingData.flashcards : [];
    const fcMap = new Map<string, any>();
    for (const c of cloudFlashcards) {
      if (c?.id) fcMap.set(c.id, c);
    }
    if (localFlashcards) {
      for (const lc of localFlashcards) {
        if (!lc?.id) continue;
        const cc = fcMap.get(lc.id);
        if (!cc) {
          fcMap.set(lc.id, lc);
        } else {
          const lLen = Array.isArray(lc.reviewHistory) ? lc.reviewHistory.length : 0;
          const cLen = Array.isArray(cc.reviewHistory) ? cc.reviewHistory.length : 0;
          if (lLen >= cLen) fcMap.set(lc.id, lc);
        }
      }
    }
    const mergedFlashcards = Array.from(fcMap.values());

    // Calcular totais a partir do histórico mesclado
    let totalRespostas = 0;
    let totalAcertos = 0;
    for (const item of Object.values(mergedSpaced)) {
      for (const h of item?.history || []) {
        totalRespostas += 1;
        if (h.grade >= 3) totalAcertos += 1;
      }
    }

    const xpCalculado = Math.max(existingData.xpTotal || 0, totalAcertos * 25 + (totalRespostas - totalAcertos) * 5);
    const nivelCalculado = Math.max(existingData.nivelAtual || 1, Math.floor(Math.sqrt(xpCalculado / 100)) + 1);

    const finalErrors = localErrors !== undefined ? localErrors.slice(0, 500) : existingData.errorLog || [];
    const finalRevisionTopics = localRevisionTopics !== undefined ? localRevisionTopics : existingData.revisionTopics || [];

    await docRef.set(
      {
        spacedItems: mergedSpaced,
        errorLog: finalErrors,
        flashcards: mergedFlashcards,
        revisionTopics: finalRevisionTopics,
        totalRespostas,
        totalAcertos,
        xpTotal: xpCalculado,
        nivelAtual: nivelCalculado,
        atualizadoEm: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({
      ok: true,
      spacedItems: mergedSpaced,
      errorLog: finalErrors,
      flashcards: mergedFlashcards,
      revisionTopics: finalRevisionTopics,
      totalRespostas,
      totalAcertos,
      xpTotal: xpCalculado,
      nivelAtual: nivelCalculado,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Falha ao sincronizar com Firestore' }, { status: 500 });
  }
}
