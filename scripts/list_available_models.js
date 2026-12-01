const fs = require('fs');
const path = require('path');

const sdkPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', 'node_modules', '@google', 'genai');
const { GoogleGenAI } = require(sdkPath);

const envPath = path.resolve(__dirname, '..', 'pna-quiz', 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.trim().startsWith('GEMINI_API_KEY=')) {
    apiKey = line.trim().split('=')[1].replace(/["']/g, '').trim();
  }
}

const ai = new GoogleGenAI({ apiKey });

async function list() {
  try {
    const pager = await ai.models.list();
    const names = [];
    for await (const m of pager) {
      names.push(m.name);
    }
    console.log('Available models count:', names.length);
    console.log('Sample models:', names.filter(x => x.includes('flash')).slice(0, 15));
  } catch (e) {
    console.error('List error:', e.message);
  }
}

list();
