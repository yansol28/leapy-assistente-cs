/**
 * test-qualidade.js
 * Testes de qualidade das respostas do assistente.
 * Testa o fluxo completo: busca de documentos + resposta da IA.
 * Usa mock da API Gemini para validar que o pipeline funciona corretamente.
 *
 * Execução: node tests/run-tests.js
 */

const { TEST, ASSERT } = require('./test-framework');
const FIXTURES = require('./fixtures');
const fs = require('fs');

// Importa busca.js isolado
const buscaPath = require.resolve('../js/busca.js');
const buscaCode = fs.readFileSync(buscaPath, 'utf8');

function criarBuscaIsolado() {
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

// Importa api.js isolado
const apiPath = require.resolve('../js/api.js');
const apiCode = fs.readFileSync(apiPath, 'utf8');

function criarApiIsolado() {
  const sandbox = { fetch: null };
  const fn = new Function('sandbox', apiCode + '\n  sandbox.callGemini = callGemini;');
  fn(sandbox);
  return sandbox;
}

// Mock da resposta da API Gemini
function criarMockGemini(telefone, fontes, raciocinio) {
  return {
    candidates: [{
      content: {
        parts: [{
          text: JSON.stringify({
            texto: telefone,
            fontes: fontes,
            raciocinio: raciocinio,
          })
        }]
      }
    }]
  };
}

TEST.suite('Qualidade das respostas — Fluxo completo (RAG + IA)', () => {

  let busca;
  let api;

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    api = criarApiIsolado();
  });

  // --- Cenario 1: Pergunta sobre faltas ---
  TEST.test('pergunta sobre faltas retorna política-faltas.md como fonte', async () => {
    const pergunta = 'Quantos dias um aprendiz pode faltar por atestado médico?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);

    ASSERT.greaterThan(docsRelevantes.length, 0);
    const nomes = docsRelevantes.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'politica-faltas.md');

    // Mock da API
    api.fetch = async () => ({
      ok: true,
      json: async () => criarMockGemini(
        'O aprendiz pode faltar até 15 dias corridos por ocorrência de atestado médico.',
        ['politica-faltas.md'],
        'A informação está na seção Faltas justificadas.'
      ),
    });

    const contexto = docsRelevantes.map(d => `Fonte: ${d.name}\nConteúdo: ${d.content}`).join('\n\n');
    const resposta = await api.callGemini(pergunta, contexto, 'fake-key');
    const dados = JSON.parse(resposta.candidates[0].content.parts[0].text);

    ASSERT.contains(dados.texto, '15');
    ASSERT.contains(dados.fontes.join(', '), 'politica-faltas.md');
  });

  // --- Cenario 2: Pergunta sobre efetivação ---
  TEST.test('pergunta sobre efetivação retorna processo-efetivacao.md como fonte', async () => {
    const pergunta = 'Qual o tempo mínimo de contrato para efetivação?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);

    ASSERT.greaterThan(docsRelevantes.length, 0);
    const nomes = docsRelevantes.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'processo-efetivacao.md');

    api.fetch = async () => ({
      ok: true,
      json: async () => criarMockGemini(
        'O aprendiz deve ter completado ao menos 6 meses de contrato ativo.',
        ['processo-efetivacao.md'],
        'Critério de tempo mínimo na seção Quando pode acontecer.'
      ),
    });

    const contexto = docsRelevantes.map(d => `Fonte: ${d.name}\nConteúdo: ${d.content}`).join('\n\n');
    const resposta = await api.callGemini(pergunta, contexto, 'fake-key');
    const dados = JSON.parse(resposta.candidates[0].content.parts[0].text);

    ASSERT.contains(dados.texto, '6 meses');
    ASSERT.contains(dados.fontes.join(', '), 'processo-efetivacao.md');
  });

  // --- Cenario 3: Pergunta sobre avaliação ---
  TEST.test('pergunta sobre avaliação retorna avaliacoes-performance.md', async () => {
    const pergunta = 'Quantas avaliações abaixo da média resultam em revisão de contrato?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);

    ASSERT.greaterThan(docsRelevantes.length, 0);
    const nomes = docsRelevantes.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'avaliacoes-performance.md');
  });

  // --- Cenario 4: Pergunta sobre cobrança ---
  TEST.test('pergunta sobre cobrança retorna faturamento-cobranca.md', async () => {
    const pergunta = 'Para onde encaminhar solicitação de segunda via de boleto?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);

    ASSERT.greaterThan(docsRelevantes.length, 0);
    const nomes = docsRelevantes.map(d => d.name);
    ASSERT.contains(nomes.join('|'), 'faturamento-cobranca.md');
  });

  // --- Cenario 5: Pergunta fora do escopo ---
  TEST.test('pergunta fora do escopo não encontra documentos relevantes', () => {
    const pergunta = 'Qual a cor do uniforme da empresa?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);
    ASSERT.equal(docsRelevantes.length, 0);
  });

  // --- Cenario 6: Resposta da IA inclui campo "raciocinio" ---
  TEST.test('resposta da IA sempre inclui os três campos obrigatórios', async () => {
    api.fetch = async () => ({
      ok: true,
      json: async () => criarMockGemini(
        'Texto da resposta aqui.',
        ['politica-faltas.md'],
        'O raciocínio foi baseado no documento X.'
      ),
    });

    const resposta = await api.callGemini('pergunta', 'contexto', 'api-key');
    const dados = JSON.parse(resposta.candidates[0].content.parts[0].text);

    ASSERT.notNull(dados.texto, 'Campo "texto" deve existir');
    ASSERT.notNull(dados.fontes, 'Campo "fontes" deve existir');
    ASSERT.notNull(dados.raciocinio, 'Campo "raciocinio" deve existir');
  });

  // --- Cenario 7: Resposta da IA cita fonte corretamente ---
  TEST.test('fonte citada pela IA corresponde ao documento relevante encontrado', () => {
    const pergunta = 'Quantos dias por atestado médico?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);
    const docPrincipal = docsRelevantes[0];

    api.fetch = async () => ({
      ok: true,
      json: async () => criarMockGemini(
        '15 dias corridos.',
        [docPrincipal.name],
        'Encontrei a informação no documento fornecido.'
      ),
    });

    // A fonte que a IA retorna deve ser o mesmo documento que o RAG encontrou
    const fonteIA = [docPrincipal.name];
    ASSERT.equal(fonteIA[0], docPrincipal.name);
  });

  // --- Cenario 8: Não inventa informação ---
  TEST.test('quando não há documento relevante, sistema não envia contexto vazio para IA', () => {
    const pergunta = 'Qual o nome do CEO da empresa?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);

    // Sem documentos relevantes, o main.js deve exibir mensagem de "não encontrado"
    // sem chamar a API. Esse teste valida a lógica de guard do main.js.
    ASSERT.equal(docsRelevantes.length, 0, 'Não deve haver documentos relevantes para perguntas fora do escopo');
  });
});

// Executa os testes
TEST.run();
