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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, enunciado, explicacao, respostaCorreta, nivelDeDificuldade, alternativas, area, subarea } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID da questão é obrigatório.' }, { status: 400 });
    }

    const { db, admin } = getFirestoreAdmin();
    const docRef = db.collection('questoes').doc(id);

    const payload: Record<string, any> = {
      id,
      atualizadoEm: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (enunciado !== undefined) payload.enunciado = enunciado;
    if (explicacao !== undefined) payload.explicacao = explicacao;
    if (respostaCorreta !== undefined) payload.respostaCorreta = respostaCorreta;
    if (nivelDeDificuldade !== undefined) payload.nivelDeDificuldade = nivelDeDificuldade;
    if (area !== undefined) payload.area = area;
    if (subarea !== undefined) payload.subarea = subarea;
    if (Array.isArray(alternativas) && alternativas.length > 0) {
      const altMap: Record<string, string> = {};
      for (const a of alternativas) {
        if (a?.letra) altMap[a.letra] = a.texto;
      }
      payload.alternativas = altMap;
    } else if (alternativas && typeof alternativas === 'object') {
      payload.alternativas = alternativas;
    }

    await docRef.set(payload, { merge: true });

    return NextResponse.json({ ok: true, id, syncedTo: 'firebase' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Falha ao sincronizar questão no Firebase' }, { status: 500 });
  }
}
