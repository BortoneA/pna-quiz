const fs = require('fs');
const path = require('path');

// Try loading @google/genai from backend node_modules
let GoogleGenAI;
try {
  ({ GoogleGenAI } = require('../pna-quiz/backend/node_modules/@google/genai'));
} catch (e) {
  ({ GoogleGenAI } = require('@google/genai'));
}

// Configuration
const ROOT_DIR = path.resolve(__dirname, '..');
const DB_FILE = path.join(ROOT_DIR, 'banco_questoes_pna_recategorizado_4a_edicao.json');
const BACKUP_FILE = path.join(ROOT_DIR, 'banco_questoes_pna_recategorizado_4a_edicao.backup_explicacoes.json');
const CHECKPOINT_FILE = path.join(ROOT_DIR, 'checkpoint_explicacoes_novas.json');
const ENV_FILE = path.join(ROOT_DIR, 'pna-quiz', 'backend', '.env');

// Parse .env if exists
let apiKey = '';
let modelName = 'gemini-3.8-flash'; // Forçado para 3.8 Flash conforme solicitação do usuário

if (fs.existsSync(ENV_FILE)) {
  const envContent = fs.readFileSync(ENV_FILE, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('GEMINI_API_KEY=')) {
      apiKey = trimmed.split('=')[1].replace(/["']/g, '').trim() || apiKey;
    }
  }
}

const ai = new GoogleGenAI({ apiKey });

// Helper to delay
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Render graphical progress bar
function renderProgressBar(current, total, barLength = 25) {
  const percent = ((current / total) * 100).toFixed(1);
  const filledLength = Math.round((barLength * current) / total);
  const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
  return `[${bar}] ${current}/${total} (${percent}%)`;
}

// Safe atomic file writer
function safeWriteJson(filePath, dataObj) {
  const tmpPath = `${filePath}.tmp_${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(dataObj, null, 2), 'utf8');
  try {
    fs.copyFileSync(tmpPath, filePath);
    fs.unlinkSync(tmpPath);
  } catch (e) {
    try { fs.renameSync(tmpPath, filePath); } catch (_) {}
  }
}

async function callGeminiWithRetry(prompt, retries = 5, baseDelayMs = 2500) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });
      const text = response.text ? response.text.trim() : '{}';
      const parsed = JSON.parse(text);
      if (parsed && parsed.textoCompletoFormatado && parsed.textoCompletoFormatado.length > 500) {
        return parsed.textoCompletoFormatado;
      }
      throw new Error('Resposta incompleta ou sem campo textoCompletoFormatado.');
    } catch (err) {
      const isRateLimit = err.message && (err.message.includes('429') || err.message.includes('RESOURCE_EXHAUSTED') || err.message.includes('Quota'));
      const isHighDemand = err.message && (err.message.includes('503') || err.message.includes('high demand') || err.message.includes('overloaded'));
      
      const waitTime = isRateLimit ? 30000 : (isHighDemand ? 15000 : baseDelayMs * Math.pow(2, attempt - 1));
      console.warn(`  [Aviso][Tentativa ${attempt}/${retries}] ${err.message}. Aguardando ${(waitTime/1000).toFixed(0)}s antes de tentar novamente...`);
      
      if (attempt < retries) {
        await sleep(waitTime);
      } else {
        throw err;
      }
    }
  }
}

function buildPrompt(q) {
  let alternativasStr = '';
  if (Array.isArray(q.alternativas)) {
    alternativasStr = q.alternativas.map((a) => `${a.letra}) ${a.texto}`).join('\n');
  } else if (typeof q.alternativas === 'object' && q.alternativas !== null) {
    alternativasStr = Object.entries(q.alternativas)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}) ${v}`)
      .join('\n');
  }

  const gabaritoLetra = q.resposta_correta || q.respostaCorreta || '';
  let textoAltCorreta = '';
  if (Array.isArray(q.alternativas)) {
    const alt = q.alternativas.find((a) => a.letra === gabaritoLetra);
    if (alt) textoAltCorreta = alt.texto;
  } else if (typeof q.alternativas === 'object' && q.alternativas !== null) {
    textoAltCorreta = q.alternativas[gabaritoLetra] || '';
  }

  const area = q.area || q.grandeArea || 'Medicina Interna';
  const subarea = q.subarea || q.especialidade || 'Geral';
  const tema = q.doenca_ou_conjunto_de_doencas || q.temaAbordado || q.capitulo_nome || 'Caso Clínico';

  return `Você é um médico especialista, preceptor sênior da Prova Nacional de Acesso (PNA - Portugal) e dos Manuais APNA 4ª Edição.
Com base nos dados oficiais da questão fornecida a seguir, elabore uma explicação pedagógica de altíssimo rigor clínico e terminologia médica em Português de Portugal (ex.: "colagénio", "enfarte", "hipertensão arterial", "ecografia", "analítica", "algália", "tosse com expetoração").

DADOS DA QUESTÃO:
- ID: ${q.id}
- Grande área: ${area}
- Especialidade/Subárea: ${subarea}
- Subtema/Tema: ${tema}
- Enunciado:
"""
${q.enunciado}
"""
- Alternativas:
${alternativasStr}
- Gabarito Oficial: ${gabaritoLetra} — ${textoAltCorreta}

ESTRUTURA OBRIGATÓRIA DA RESPOSTA:
A explicação DEVE conter impreterivelmente as 5 seções numeradas exatamente como no modelo a seguir:

Resposta correta: ${gabaritoLetra} — ${textoAltCorreta}

1. Identificação da questão
Grande área: ${area}
Especialidade: ${subarea}
Subtema: [Subtema médico específico abordado pela questão]

2. Raciocínio clínico
[Explicação aprofundada da fisiopatologia, do diagnóstico clínico/laboratorial e do racional que fundamenta a resposta correta, contextualizando a gravidade e epidemiologia.]

Pistas fundamentais do enunciado:

| Achado clínico | Interpretação |
| :--- | :--- |
| [Sintoma / dado 1 do caso] | [Significado fisiopatológico e dedução diagnóstica] |
| [Sintoma / dado 2 do caso] | [Significado fisiopatológico e dedução diagnóstica] |
| [Achado laboratorial / exame] | [Interpretação clínica e exclusão de outras hipóteses] |

3. Porque estão erradas as outras alternativas?
A) [Texto da alternativa A]: [Justificação médica exaustiva explicando por que está errada, referindo fisiopatologia, critérios ou dados do enunciado que a invalidam.]
B) [Texto da alternativa B]: [Justificação médica exaustiva explicando por que está errada...]
C) [Texto da alternativa C]: [Justificação médica exaustiva explicando por que está errada...]
D) [Texto da alternativa D]: [Justificação médica exaustiva explicando por que está errada...]
E) [Texto da alternativa E]: [Se for a correta: "Correta. [Resumo da confirmação definitiva]". Se errada: justificação médica exaustiva...]
*(Nota: inclua todas as letras existentes de A a E, mantendo a que for correta com "Correta." e as outras com a refutação detalhada).*

4. O que estudar para a PNA?
Alta relevância para revisão

[Nome do Tema Principal] — pontos essenciais
| Característica / Parâmetro | Detalhes Clínicos Relevantes para a PNA |
| :--- | :--- |
| [Linha 1] | [Informação de alto rendimento] |
| [Linha 2] | [Informação de alto rendimento] |
| [Linha 3] | [Informação de alto rendimento] |
| [Linha 4] | [Informação de alto rendimento] |

Diagnóstico diferencial que vale a pena memorizar:
| Doença / Condição | Achado Chave Diferencial |
| :--- | :--- |
| [Diagnóstico 1] | [Sinal patognomónico / Exame chave] |
| [Diagnóstico 2] | [Sinal patognomónico / Exame chave] |
| [Diagnóstico 3] | [Sinal patognomónico / Exame chave] |

5. Insight para a prova
Associação que deves memorizar:
[Achado 1] + [Achado 2] + [Achado 3] = [DIAGNÓSTICO / CONDUTA FINAL].

[Parágrafo explicativo da diferença clínica crucial, prevenindo erros comuns da banca examinadora.]

Dica PNA: [Dica prática, mnemónica ou atalho mental de alta rentabilidade para a prova PNA.]

Responda ESTRITAMENTE em formato JSON com o seguinte formato:
{
  "textoCompletoFormatado": "O texto completo integral da resposta formatado exatamente como especificado no modelo acima, incluindo todas as 5 seções, tabelas em Markdown e cabeçalhos."
}`;
}

async function main() {
  const args = process.argv.slice(2);
  let limit = Infinity;
  let startIdx = 0;
  let singleId = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit' && args[i + 1]) {
      limit = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--start' && args[i + 1]) {
      startIdx = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--id' && args[i + 1]) {
      singleId = args[i + 1];
      i++;
    }
  }

  console.log('====================================================');
  console.log(' PNA Quiz - Atualizador de Explicações via IA Gemini');
  console.log(' Modelo:', modelName);
  console.log(' Arquivo Alvo:', DB_FILE);
  console.log(' Timestamp:', new Date().toISOString());
  console.log('====================================================\n');

  if (!fs.existsSync(DB_FILE)) {
    console.error(`Erro: Arquivo do banco de dados não encontrado em ${DB_FILE}`);
    process.exit(1);
  }

  // Create initial backup if not exists
  if (!fs.existsSync(BACKUP_FILE)) {
    console.log(`[Backup] Criando backup de segurança em:\n${BACKUP_FILE}...`);
    fs.copyFileSync(DB_FILE, BACKUP_FILE);
    console.log('[Backup] OK!\n');
  }

  // Load checkpoint
  let checkpoint = { doneIds: [], totalUpdated: 0, lastUpdated: null };
  if (fs.existsSync(CHECKPOINT_FILE)) {
    try {
      checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
    } catch (e) {
      console.warn('Checkpoint corrompido, reiniciando checkpoint.');
    }
  }
  const doneSet = new Set(checkpoint.doneIds || []);

  // Load Database
  console.log('Carregando base de dados...');
  const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const questoes = data.questoes || data;
  console.log(`Total de questões no arquivo: ${questoes.length}`);
  console.log(`Já processadas anteriormente: ${doneSet.size} (${((doneSet.size / questoes.length) * 100).toFixed(1)}%)\n`);

  let processedInThisRun = 0;

  for (let i = startIdx; i < questoes.length; i++) {
    if (processedInThisRun >= limit) {
      console.log(`\nLimite de ${limit} questões atingido nesta execução.`);
      break;
    }

    const q = questoes[i];

    if (singleId && q.id !== singleId) {
      continue;
    }

    if (!singleId && doneSet.has(q.id)) {
      continue;
    }

    const currentCount = doneSet.size + 1;
    const progBar = renderProgressBar(currentCount, questoes.length);
    console.log(`\n${progBar}`);
    console.log(`-> Processando: ${q.id} (Nº ${q.numero || i + 1}) com modelo ${modelName}...`);

    const prompt = buildPrompt(q);

    try {
      const startTime = Date.now();
      const novaExplicacao = await callGeminiWithRetry(prompt);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

      // Update question in-memory
      q.explicacao = novaExplicacao;

      // Update checkpoint
      doneSet.add(q.id);
      checkpoint.doneIds = Array.from(doneSet);
      checkpoint.totalUpdated = doneSet.size;
      checkpoint.lastUpdated = {
        id: q.id,
        index: i,
        timestamp: new Date().toISOString(),
      };

      processedInThisRun++;

      console.log(`   ✓ Concluída em ${elapsed}s (${novaExplicacao.length} caracteres).`);

      // Persist after EVERY question safely
      safeWriteJson(DB_FILE, data);
      safeWriteJson(CHECKPOINT_FILE, checkpoint);

      // Brief throttle between calls
      await sleep(1000);
    } catch (err) {
      console.error(`   ✗ Erro persistente na questão ${q.id}: ${err.message}`);
      await sleep(5000);
    }
  }

  console.log('\n====================================================');
  console.log(`Processamento encerrado!`);
  console.log(`Processadas nesta rodada: ${processedInThisRun}`);
  console.log(`Total geral concluído: ${doneSet.size} / ${questoes.length} (${((doneSet.size / questoes.length) * 100).toFixed(2)}%)`);
  console.log('====================================================\n');
}

main().catch((err) => {
  console.error('Falha fatal:', err);
  process.exit(1);
});
