/**
 * test-api.js
 * Testes unitários para a função callGemini() do api.js.
 * Usa um mock do fetch para não fazer requisições reais à API.
 *
 * Execução: node tests/run-tests.js
 */

const { TEST, ASSERT } = require('./test-framework');
const FIXTURES = require('./fixtures');
const fs = require('fs');

// Lê o código do api.js
const apiCode = fs.readFileSync(require.resolve('../js/api.js'), 'utf8');

// Cria um contexto isolado para a função callGemini
function criarApiIsolado() {
  const sandbox = {
    fetch: null, // será substituído pelo mock
  };
  const fn = new Function('sandbox', apiCode + '\n  sandbox.callGemini = callGemini;');
  fn(sandbox);
  return sandbox;
}

TEST.suite('callGemini() — Integração com API Gemini (com mock)', () => {

  let api;

  TEST.beforeEach(() => {
    api = criarApiIsolado();
  });

  TEST.test('retorna resposta quando API responde com sucesso', async () => {
    const mockResponse = {
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              texto: 'O aprendiz pode faltar até 15 dias corridos por atestado médico.',
              fontes: ['politica-faltas.md'],
              raciocinio: 'A informação está na seção Faltas justificadas.'
            })
          }]
        }
      }]
    };

    api.fetch = async () => ({
      ok: true,
      json: async () => mockResponse,
    });

    const resultado = await api.callGemini(
      'Quantos dias por atestado médico?',
      'Contexto com política de faltas...',
      'fake-api-key-123'
    );

    ASSERT.notNull(resultado);
    ASSERT.notNull(resultado.candidates);
    ASSERT.equal(resultado.candidates.length, 1);
  });

  TEST.test('lança erro quando API responde com falha', async () => {
    api.fetch = async () => ({
      ok: false,
      status: 403,
    });

    let erroCapturado = null;
    try {
      await api.callGemini('pergunta', 'contexto', 'api-key-invalida');
    } catch (e) {
      erroCapturado = e;
    }

    ASSERT.notNull(erroCapturado);
    ASSERT.contains(erroCapturado.message, 'Erro na chamada da API');
  });

  TEST.test('URL da API inclui a chave corretamente', async () => {
    let urlCapturada = null;
    api.fetch = async (url) => {
      urlCapturada = url;
      return {
        ok: true,
        json: async () => ({ candidates: [] }),
      };
    };

    await api.callGemini('pergunta', 'contexto', 'minha-chave-xyz');

    ASSERT.contains(urlCapturada, 'gemini-3.1-flash-lite');
    ASSERT.contains(urlCapturada, 'minha-chave-xyz');
    ASSERT.contains(urlCapturada, 'generateContent');
  });

  TEST.test('corpo da requisição usa JSON mode', async () => {
    let bodyCapturado = null;
    api.fetch = async (url, options) => {
      bodyCapturado = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({ candidates: [] }),
      };
    };

    await api.callGemini('pergunta teste', 'contexto teste', 'api-key');

    ASSERT.notNull(bodyCapturado.generationConfig);
    ASSERT.equal(bodyCapturado.generationConfig.responseMimeType, 'application/json');
  });

  TEST.test('corpo da requisição inclui contexto e pergunta', async () => {
    let bodyCapturado = null;
    api.fetch = async (url, options) => {
      bodyCapturado = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({ candidates: [] }),
      };
    };

    const contexto = 'Texto com informações sobre faltas.';
    const pergunta = 'Quantos dias de atestado?';

    await api.callGemini(pergunta, contexto, 'api-key');

    const promptCompleto = bodyCapturado.contents[0].parts[0].text;
    ASSERT.contains(promptCompleto, contexto);
    ASSERT.contains(promptCompleto, pergunta);
    ASSERT.contains(promptCompleto, 'SOMENTE com base no contexto');
  });

  TEST.test('resposta pode ser parseada como JSON válido', async () => {
    const mockResponse = {
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              texto: 'Resposta aqui.',
              fontes: ['doc1.md'],
              raciocinio: 'Lógica aqui.'
            })
          }]
        }
      }]
    };

    api.fetch = async () => ({
      ok: true,
      json: async () => mockResponse,
    });

    const resultado = await api.callGemini('pergunta', 'contexto', 'api-key');
    const dados = JSON.parse(resultado.candidates[0].content.parts[0].text);

    ASSERT.notNull(dados.texto);
    ASSERT.notNull(dados.fontes);
    ASSERT.notNull(dados.raciocinio);
    ASSERT.true(Array.isArray(dados.fontes));
  });

  TEST.test('instrução de prompt inclui formato JSON esperado', async () => {
    let bodyCapturado = null;
    api.fetch = async (url, options) => {
      bodyCapturado = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({ candidates: [] }),
      };
    };

    await api.callGemini('pergunta', 'contexto', 'api-key');

    const prompt = bodyCapturado.contents[0].parts[0].text;
    ASSERT.contains(prompt, '"texto"');
    ASSERT.contains(prompt, '"fontes"');
    ASSERT.contains(prompt, '"raciocinio"');
  });
});

// Executa os testes
TEST.run();
