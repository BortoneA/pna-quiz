const fs = require('fs');
const path = require('path');
const sdkPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', 'node_modules', '@google', 'genai');
const { GoogleGenAI } = require(sdkPath);
const envContent = fs.readFileSync(path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env'), 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
}
const ai = new GoogleGenAI({ apiKey });
async function check() {
  const pager = await ai.models.list();
  const all = [];
  for await (const m of pager) all.push(m.name);
  console.log('Todos com "flash":', all.filter(x => x.includes('flash')));
}
check();
