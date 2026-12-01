const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'banco_questoes_pna_recategorizado_4a_edicao.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8')).questoes;

console.log('=== BUSCA POR ERROS DE DIGITAÇÃO / OCR ESPECÍFICOS NO SHARD 4 ===\n');

for (let i = 3000; i <= 3999; i++) {
  const q = db[i];
  if (!q) continue;
  const text = q.enunciado;

  // Letra grega perdida (ex: -glutamil, -fetoproteina, -hCG sem beta/alfa)
  const greekMissing = text.match(/(?<!\w)(?:[?–-]\s*fetoproteína|[?–-]\s*glutamil|\bcoriónica humana\b|[?–-]\s*hCG)(?!\w)/gi);
  if (greekMissing) {
    console.log(`[${q.id} - ${i}] Possível caractere grego perdido:`, greekMissing, '-> Contexto:', text.substring(Math.max(0, text.indexOf(greekMissing[0]) - 20), text.indexOf(greekMissing[0]) + 40));
  }

  // Crase errônea no meio de palavras (ex: paràmetros)
  const wrongGrave = text.match(/\b\w*[èìòùà]\w*\b/gi);
  if (wrongGrave) {
    // filtrar crases legítimas em palavras ou locuções ("à", "às", "àquela", "àquilo")
    const filtered = wrongGrave.filter(w => !/^(à|às|àquele|àquela|àqueles|àquelas|àquilo)$/i.test(w));
    if (filtered.length > 0) {
      console.log(`[${q.id} - ${i}] Acento grave errôneo em palavra:`, filtered);
    }
  }

  // Consoantes duplicadas errôneas em português (ll, ff, mm, tt não usuais)
  const doubleConsonants = text.match(/\b\w*(?:[bcdfghjklmnpqrstvwxyz])\1\w*\b/gi);
  if (doubleConsonants) {
    // filtrar termos médicos ou estrangeiros válidos (rr, ss são normais; addison, fallot, mallory, guillain, etc.)
    const suspicious = doubleConsonants.filter(w => {
      const lower = w.toLowerCase();
      if (/^(rr|ss)/.test(lower)) return false;
      // permitir termos médicos com duplo: mallory, fallot, addison, bell, guillain, barré, budd, chiari, wilson, graves, brenner, etc.
      if (/(addison|fallot|mallory|guillain|barr|budd|chiari|wilson|graves|brenner|trousseau|cushing|potter|papp|glisson|henle|purkinje|brown|séguard|brudzinski|sternberg|kell|zellweger|still|crohn|hodgkin|bowen|ebstein|osler|parkinson|huntington|kaposi|tour|peutz|jeghers|paget|haller|colles|duchenne|becker|hirschsprung|apgar|durham|popper|capp|teller|somogyi|menell|cannula|stensen|barrett|wallenberg|spallanzani|whipple|sjogren|sjögren|toll|gammaglobulina|null)/i.test(lower)) return false;
      // se tem rr ou ss apenas, ok
      const withoutRrSs = lower.replace(/rr/g, '').replace(/ss/g, '');
      return /([bcdfghjklmnpqrstvwxyz])\1/.test(withoutRrSs);
    });
    if (suspicious.length > 0) {
      console.log(`[${q.id} - ${i}] Consoante duplicada suspeita:`, suspicious);
    }
  }

  // Verbos com digitação bizarra (ex: refereiu, decidu, etc.)
  if (/\b(?:refereiu|decidu|apresentou-se|pedidu)\b/i.test(text)) {
    console.log(`[${q.id} - ${i}] Verbo com grafia anômala encontrado.`);
  }
}
