const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
}

async function testModel(modelName) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
  console.log(`Testando modelo ${modelName}...`);
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Responda apenas: OK' }] }]
      }),
      signal: AbortSignal.timeout(10000)
    });
    const elapsed = Date.now() - t0;
    console.log(`Status HTTP para ${modelName}:`, res.status, `em ${elapsed}ms`);
    const data = await res.json();
    if (res.status === 200) {
      console.log(`Sucesso! Resposta:`, data.candidates[0].content.parts[0].text.trim());
    } else {
      console.log(`Erro da API:`, JSON.stringify(data.error));
    }
  } catch (e) {
    console.log(`Erro no fetch (${modelName}):`, e.name, e.message);
  }
}

async function run() {
  await testModel('gemini-3.8-flash');
  await testModel('gemini-3.5-flash');
}

run();
