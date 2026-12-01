import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

export const dynamic = 'force-dynamic';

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
  const req = createRequire(import.meta.url);
  const admin = req(fs.existsSync(adminPath) ? adminPath : 'firebase-admin');

  if (!admin.apps.length) {
    const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  const db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });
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
    const localSpaced: Record<string, any> = body.spacedItems || {};
    const localErrors: any[] = Array.isArray(body.errorLog) ? body.errorLog : [];

    const { db, admin } = getFirestoreAdmin();
    const docRef = db.collection('progresso_usuario').doc('principal');
    const existingSnap = await docRef.get();
    const existingData = existingSnap.exists ? existingSnap.data() || {} : {};
    const cloudSpaced: Record<string, any> = existingData.spacedItems || {};

    // Mesclar itens de domínio mantendo o histórico mais completo/recente por questão
    const mergedSpaced: Record<string, any> = { ...cloudSpaced };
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

    await docRef.set(
      {
        spacedItems: mergedSpaced,
        errorLog: localErrors.slice(0, 500),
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
      errorLog: localErrors.slice(0, 500),
      totalRespostas,
      totalAcertos,
      xpTotal: xpCalculado,
      nivelAtual: nivelCalculado,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Falha ao sincronizar com Firestore' }, { status: 500 });
  }
}
