// Reduz uma palavra a um radical aproximado, cortando sufixos comuns
// do português. Não é um stemmer linguisticamente completo, mas resolve
// os casos mais comuns (verbo vs substantivo, singular vs plural).
function radicalDe(palavra) {
  // Corta os 2-3 últimos caracteres se a palavra for longa o suficiente,
  // capturando a raiz compartilhada entre variações (falta/faltar/faltas)
  if (palavra.length > 6) return palavra.slice(0, palavra.length - 3);
  if (palavra.length > 4) return palavra.slice(0, palavra.length - 1);
  return palavra;
}

let indiceFrequencia = {};

function construirIndiceFrequencia(loadedDocs) {
  indiceFrequencia = {};
  const documentos = Object.entries(loadedDocs);

  documentos.forEach(([name, content]) => {
    const palavras = content.toLowerCase().match(/[a-zà-ú]{3,}/g) || [];
    const radicaisUnicos = new Set(palavras.map(radicalDe));
    radicaisUnicos.forEach(radical => {
      indiceFrequencia[radical] = (indiceFrequencia[radical] || 0) + 1;
    });
  });
}

function tokenizeAndScore(text, query, fileName, totalDocs) {
  const queryTerms = query.toLowerCase()
    .split(/\s+/)
    .map(t => t.replace(/[^a-zà-ú]/g, '')) // remove pontuação tipo ( ) ?
    .filter(term => term.length > 2);
  if (queryTerms.length === 0) return 0;

  let score = 0;
  const textLower = text.toLowerCase();
  const palavrasDoTexto = textLower.match(/[a-zà-ú]{3,}/g) || [];
  const fileNameLower = fileName.toLowerCase().replace(/[-_.]/g, ' ');

  queryTerms.forEach(term => {
    const radicalTermo = radicalDe(term);

    // Conta quantas palavras do texto compartilham o mesmo radical
    const ocorrencias = palavrasDoTexto.filter(p => radicalDe(p) === radicalTermo).length;

    if (ocorrencias > 0) {
      const docsComEsseRadical = indiceFrequencia[radicalTermo] || 1;
      const pesoRaridade = totalDocs / docsComEsseRadical;
      score += ocorrencias * pesoRaridade;
    }
    if (fileNameLower.includes(radicalTermo)) {
      score += 5;
    }
  });
  return score;
}

function findRelevantDocs(loadedDocs, query) {
  const totalDocs = Object.keys(loadedDocs).length;

  const scoredDocs = Object.entries(loadedDocs).map(([name, content]) => {
    return { name, content, score: tokenizeAndScore(content, query, name, totalDocs) };
  });

  console.log('Pontuação por documento:', scoredDocs.map(d => ({ name: d.name, score: d.score.toFixed(1) })));

  return scoredDocs
    .filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}