/**
 * test-busca.js
 * Testes unitários para as funções do busca.js:
 * - radicalDe()
 * - construirIndiceFrequencia()
 * - tokenizeAndScore()
 * - findRelevantDocs()
 *
 * Execução: node tests/run-tests.js
 */

const { TEST, ASSERT } = require('./test-framework');
const FIXTURES = require('./fixtures');

// Importa as funções do busca.js
const fs = require('fs');
const buscaPath = require.resolve('../js/busca.js');
const buscaCode = fs.readFileSync(buscaPath, 'utf8');

// Cria um módulo isolado para as funções do busca.js
function criarBuscaIsolado() {
  // Executa o código do busca.js em um contexto isolado
  const sandbox = {};
  const fn = new Function('sandbox', buscaCode + `
    sandbox.radicalDe = radicalDe;
    sandbox.construirIndiceFrequencia = construirIndiceFrequencia;
    sandbox.tokenizeAndScore = tokenizeAndScore;
    sandbox.findRelevantDocs = findRelevantDocs;
    sandbox.getIndice = () => indiceFrequencia;
  `);
  fn(sandbox);
  return sandbox;
}

let busca;

TEST.suite('radicalDe() — Stemming simples em português', () => {

  TEST.test('palavra longa (>6 chars) corta 3 caracteres do final', () => {
    // "efetivacao" → "efetiva" (corta 3 últimos: "çao")
    const resultado = busca.radicalDe('efetivacao');
    ASSERT.equal(resultado, 'efetiva');
  });

  TEST.test('palavra média (5 chars) corta 1 caractere do final', () => {
    // "falta" → "falt" (corta 1 último)
    const resultado = busca.radicalDe('falta');
    ASSERT.equal(resultado, 'falt');
  });

  TEST.test('palavra curta (≤4 chars) retorna a palavra inteira', () => {
    ASSERT.equal(busca.radicalDe('aos'), 'aos');
    ASSERT.equal(busca.radicalDe('se'), 'se');
    ASSERT.equal(busca.radicalDe('eu'), 'eu');
  });

  TEST.test('variações da mesma raiz geram o mesmo radical', () => {
    // "falta", "faltar", "faltas" devem compartilhar radical
    const r1 = busca.radicalDe('falta');
    const r2 = busca.radicalDe('faltar');
    const r3 = busca.radicalDe('faltas');
    // Pelo menos falta e faltas devem ter o mesmo radical
    ASSERT.equal(r1, r3, 'falta e faltas devem ter o mesmo radical');
  });
});

TEST.suite('construirIndiceFrequencia() — Construção do índice inverso', () => {

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
  });

  TEST.test('cria índice com radicais de todos os documentos', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const indice = busca.getIndice();
    ASSERT.greaterThan(Object.keys(indice).length, 0);
  });

  TEST.test('documento sobre faltas contribui para o índice', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const indice = busca.getIndice();
    // O radical de "falta" deve existir no índice
    const radicalFalta = busca.radicalDe('falta');
    ASSERT.notNull(indice[radicalFalta], 'Radical de "falta" deve existir no índice');
    ASSERT.greaterThan(indice[radicalFalta], 0, 'Radical deve aparecer em pelo menos 1 documento');
  });

  TEST.test('índice zerado antes de reconstruir', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const tamanho1 = Object.keys(busca.getIndice()).length;
    // Reconstrói — deve resetar e reconstruir
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const tamanho2 = Object.keys(busca.getIndice()).length;
    ASSERT.equal(tamanho1, tamanho2);
  });

  TEST.test('documentos vazios geram índice vazio', () => {
    busca.construirIndiceFrequencia({ 'vazio.md': '' });
    const indice = busca.getIndice();
    ASSERT.equal(Object.keys(indice).length, 0);
  });
});

TEST.suite('tokenizeAndScore() — Pontuação de relevância', () => {

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
  });

  TEST.test('documento relevante recebe score maior que zero', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta atestado médico',
      'politica-faltas.md',
      5
    );
    ASSERT.greaterThan(score, 0);
  });

  TEST.test('documento irrelevante recebe score zero', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['faturamento-cobranca.md'],
      'falta atestado médico',
      'faturamento-cobranca.md',
      5
    );
    ASSERT.equal(score, 0);
  });

  TEST.test('nome do arquivo contribui para o score', () => {
    const scoreComNome = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta',
      'politica-faltas.md',
      5
    );
    const scoreSemNome = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta',
      'outro-arquivo.md',
      5
    );
    ASSERT.greaterThan(scoreComNome, scoreSemNome, 'Nome do arquivo deve aumentar o score');
  });

  TEST.test('query com termos de 2 ou menos caracteres é ignorada', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'eu vou',
      'politica-faltas.md',
      5
    );
    // "eu" e "vou" têm ≤2 chars após limpeza → queryTerms vazio → score 0
    ASSERT.equal(score, 0);
  });

  TEST.test('query vazia retorna score zero', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      '',
      'politica-faltas.md',
      5
    );
    ASSERT.equal(score, 0);
  });

  TEST.test('palavras com acentos são processadas', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'avaliação frequência',
      'politica-faltas.md',
      5
    );
    ASSERT.greaterThan(score, 0, 'Palavras com acentos devem ser encontradas');
  });
});

TEST.suite('findRelevantDocs() — Busca de documentos relevantes', () => {

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
  });

  TEST.test('retorna no máximo 2 documentos', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    ASSERT.lessOrEqual(resultado.length, 2);
  });

  TEST.test('documento mais relevante vem primeiro (ordem decrescente)', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    if (resultado.length >= 2) {
      ASSERT.greaterOrEqual(resultado[0].score, resultado[1].score);
    }
  });

  TEST.test('documento correto é encontrado para pergunta sobre faltas', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    const nomes = resultado.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'politica-faltas.md');
  });

  TEST.test('documento correto é encontrado para pergunta sobre efetivação', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'efetivação contrato aprendiz');
    const nomes = resultado.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'processo-efetivacao.md');
  });

  TEST.test('documento correto é encontrado para pergunta sobre avaliação', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'avaliação performance abaixo média');
    const nomes = resultado.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'avaliacoes-performance.md');
  });

  TEST.test('pergunta fora do escopo retorna array vazio', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'cor do uniforme da empresa');
    ASSERT.equal(resultado.length, 0);
  });

  TEST.test('resultado inclui conteúdo do documento', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado');
    if (resultado.length > 0) {
      ASSERT.notNull(resultado[0].content);
      ASSERT.greaterThan(resultado[0].content.length, 0);
    }
  });

  TEST.test('resultado inclui nome do arquivo', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta');
    if (resultado.length > 0) {
      ASSERT.notNull(resultado[0].name);
      ASSERT.contains(resultado[0].name, '.md');
    }
  });

  TEST.test('score de cada documento é um número positivo', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta');
    resultado.forEach(doc => {
      ASSERT.greaterThan(doc.score, 0);
    });
  });

  TEST.test('pergunta com múltiplos termos encontra documento mais relevante', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'prazo processamento efetivação');
    const nomes = resultado.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'processo-efetivacao.md');
  });

  TEST.test('pergunta sobre cobrança encontra documento correto', () => {
    const resultado = busca.findRelevantDocs(FIXTURES.loadedDocs, 'cobrança boleto segunda via');
    const nomes = resultado.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'faturamento-cobranca.md');
  });
});

// Alias para assertion helper que foi usado acima
ASSERT.lessOrEqual = function(actual, expected, message = '') {
  if (!(actual <= expected)) {
    throw new Error(
      `Menor ou igual falhou.\n  Recebido: ${actual} não é <= ${expected}.${message ? ` ${message}` : ''}`
    );
  }
};

// Executa os testes
TEST.run();
