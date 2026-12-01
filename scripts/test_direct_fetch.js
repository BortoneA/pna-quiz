const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
}

async function testFetch() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  console.log('Testando fetch direto com timeout de 8s...');
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Responda apenas: OK' }] }]
      }),
      signal: AbortSignal.timeout(8000)
    });
    console.log('Status HTTP:', res.status);
    const data = await res.json();
    console.log('Resposta:', JSON.stringify(data).slice(0, 200));
  } catch (e) {
    console.log('Erro no fetch:', e.name, e.message);
  }
}

testFetch();
