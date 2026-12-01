const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
}

const list = [
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest'
];

async function check(m) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'OK' }] }] }),
      signal: AbortSignal.timeout(6000)
    });
    const d = await res.json();
    if (res.status === 200) {
      console.log(`[V] ${m} OK em ${Date.now() - t0}ms`);
      return true;
    } else {
      console.log(`[X] ${m} HTTP ${res.status}:`, d.error?.message);
    }
  } catch (e) {
    console.log(`[X] ${m} falhou: ${e.name} ${e.message}`);
  }
  return false;
}

async function main() {
  for (const m of list) {
    await check(m);
  }
}
main();
