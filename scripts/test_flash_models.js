const fs = require('fs');
const path = require('path');
const sdkPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', 'node_modules', '@google', 'genai');
const { GoogleGenAI } = require(sdkPath);

const envPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
}

const ai = new GoogleGenAI({ apiKey });

const candidates = [
  'gemini-3.8-flash',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash'
];

async function run() {
  for (const m of candidates) {
    const t0 = Date.now();
    try {
      const res = await ai.models.generateContent({
        model: m,
        contents: 'Responda apenas: OK'
      });
      console.log(`[SUCESSO] Modelo ${m} respondeu em ${Date.now() - t0}ms: ${res.text.trim()}`);
    } catch (e) {
      console.log(`[ERRO] Modelo ${m} falhou: ${e.message}`);
    }
  }
}

run();
