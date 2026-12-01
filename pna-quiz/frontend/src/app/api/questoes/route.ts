import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  try {
    const filePath = path.join(process.cwd(), 'public', 'questoes.json');
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Ficheiro de questões não encontrado' }, { status: 404 });
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(fileContent);
    const questoes = Array.isArray(data) ? data : (data.questoes || []);

    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined;
    const area = searchParams.get('area');
    const dificuldade = searchParams.get('dificuldade');

    let resultado = questoes;
    if (area) {
      resultado = resultado.filter((q: any) => (q.area || q.subarea?.capitulo?.area?.nome) === area);
    }
    if (dificuldade) {
      resultado = resultado.filter((q: any) => (q.dificuldade || q.nivelDeDificuldade) === dificuldade);
    }

    if (limit && limit > 0) {
      resultado = resultado.slice(0, limit);
    }

    return NextResponse.json(resultado);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Erro interno' }, { status: 500 });
  }
}
