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
console.log('API Key prefix:', apiKey.slice(0, 10));

const ai = new GoogleGenAI({ apiKey });

async function test() {
  const modelsToTest = [
    'gemini-3.8-flash',
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
  ];

  for (const model of modelsToTest) {
    try {
      console.log(`Testing model: ${model}...`);
      const res = await ai.models.generateContent({
        model: model,
        contents: 'Olá! Responda apenas "OK".'
      });
      console.log(`SUCCESS with ${model}:`, res.text.trim());
      return model;
    } catch (err) {
      console.log(`FAILED with ${model}:`, err.message);
    }
  }
}

test();
