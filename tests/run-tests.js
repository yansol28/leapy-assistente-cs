/**
 * run-tests.js
 * Script principal para executar todos os testes do projeto.
 * Usa JS puro — zero dependências externas.
 *
 * Uso:
 *   node tests/run-tests.js          → executa todos os testes
 *   node tests/run-tests.js busca    → executa apenas testes de busca
 *   node tests/run-tests.js api      → executa apenas testes de API
 *   node tests/run-tests.js qualidade → executa apenas testes de qualidade
 */

const fs = require('fs');

// ============================================
// MINI FRAMEWORK INLINE
// ============================================
let suites = [];
let currentSuite = null;
let passCount = 0;
let failCount = 0;
let totalCount = 0;
let errors = [];

const TEST = {
  suite(name, fn) {
    currentSuite = { name, tests: [], hooks: { beforeAll: null, beforeEach: null, afterAll: null, afterEach: null } };
    suites.push(currentSuite);
    fn();
    currentSuite = null;
  },
  test(name, fn) {
    if (!currentSuite) throw new Error('test() deve estar dentro de suite()');
    currentSuite.tests.push({ name, fn });
  },
  beforeAll(fn) { currentSuite.hooks.beforeAll = fn; },
  beforeEach(fn) { currentSuite.hooks.beforeEach = fn; },
  afterAll(fn) { currentSuite.hooks.afterAll = fn; },
  afterEach(fn) { currentSuite.hooks.afterEach = fn; },
};

const ASSERT = {
  equal(actual, expected, msg = '') {
    if (actual !== expected) throw new Error(`Igualdade falhou.\n  Esperado: ${JSON.stringify(expected)}\n  Recebido: ${JSON.stringify(actual)}${msg ? '\n  ' + msg : ''}`);
  },
  notEqual(actual, expected, msg = '') {
    if (actual === expected) throw new Error(`Not equal falhou. Valores iguais: ${JSON.stringify(actual)}${msg ? '\n  ' + msg : ''}`);
  },
  greaterThan(actual, expected, msg = '') {
    if (!(actual > expected)) throw new Error(`Maior que falhou. ${actual} não é > ${expected}.${msg ? ' ' + msg : ''}`);
  },
  greaterOrEqual(actual, expected, msg = '') {
    if (!(actual >= expected)) throw new Error(`Maior ou igual falhou. ${actual} não é >= ${expected}.${msg ? ' ' + msg : ''}`);
  },
  lessOrEqual(actual, expected, msg = '') {
    if (!(actual <= expected)) throw new Error(`Menor ou igual falhou. ${actual} não é <= ${expected}.${msg ? ' ' + msg : ''}`);
  },
  contains(str, sub, msg = '') {
    if (typeof str !== 'string' || !str.includes(sub)) throw new Error(`Contains falhou. "${str}" não contém "${sub}".${msg ? ' ' + msg : ''}`);
  },
  notContains(str, sub, msg = '') {
    if (typeof str === 'string' && str.includes(sub)) throw new Error(`Not contains falhou. "${str}" contém "${sub}" (não deveria).${msg ? ' ' + msg : ''}`);
  },
  notNull(value, msg = '') {
    if (value === null || value === undefined) throw new Error(`Esperava valor não-nulo, recebeu ${JSON.stringify(value)}.${msg ? ' ' + msg : ''}`);
  },
  null(value, msg = '') {
    if (value !== null && value !== undefined) throw new Error(`Esperava null/undefined, recebeu ${JSON.stringify(value)}.${msg ? ' ' + msg : ''}`);
  },
  true(value, msg = '') {
    if (value !== true) throw new Error(`Esperava true, recebeu ${JSON.stringify(value)}.${msg ? ' ' + msg : ''}`);
  },
};

// ============================================
// FIXTURES
// ============================================
const FIXTURES = {
  loadedDocs: {
    'avaliacoes-performance.md': `# Avaliações de Performance

## Periodicidade

As avaliações de performance dos aprendizes são realizadas a cada dois meses,
durante todo o contrato de aprendizagem.

## Critérios avaliados

Os principais critérios considerados nas avaliações são:

- Frequência e pontualidade;
- Engajamento nas trilhas de aprendizagem;
- Comportamento no ambiente de trabalho;
- Progressão técnica e desenvolvimento das competências.

## Consequências progressivas

Caso o aprendiz receba avaliações abaixo da média, as seguintes ações são tomadas:

- 1 avaliação abaixo da média: orientação informal do time de CS.
- 2 avaliações consecutivas abaixo da média: convocação formal da empresa parceira.
- 3 avaliações consecutivas abaixo da média: revisão de contrato.

## Prazo para correção

Após a divulgação do resultado, o aprendiz e a empresa parceira têm até 5 dias úteis
para solicitar correção caso haja divergência nos dados apresentados.

## Observações

O time de CS deve verificar eventuais discrepâncias entre os dados do sistema e
o registro real do aprendiz. O aprendiz sempre deve ter acesso ao resultado da
sua avaliação pela plataforma.
`,
    'faturamento-cobranca.md': `# Faturamento e Cobrança

## Mensalidade

O valor da mensalidade é definido por aprendiz e varia conforme o plano
contratado pela empresa parceira.

## Início da cobrança

A cobrança começa pela data de admissão do aprendiz, e não pela data de cadastro
na plataforma.

## Segunda via e nota fiscal

Para emissão de segunda via de boleto ou nota fiscal, o time de CS deve encaminhar
a solicitação ao canal #financeiro-empresas no Slack.

## Encerramento proporcional

No caso de desligamento do aprendiz, a cobrança é encerrada de forma proporcional
aos dias efetivamente trabalhados.

## Pontos de atenção

- Nunca prometer desconto sem consultar o time financeiro.
- Divergências de valores devem ser resolvidas formalmente, nunca por acordo verbal.
`,
    'politica-faltas.md': `# Política de Faltas e Justificativas

## Faltas justificadas

São consideradas faltas justificadas, sem impacto na avaliação de
performance do aprendiz:

- Atestados médicos (até 15 dias corridos por ocorrência);
- Comparecimento a provas ou atividades obrigatórias da instituição de
  ensino, mediante declaração da escola/curso;
- Falecimento de familiar de primeiro grau (até 2 dias úteis);
- Convocações legais (júri, eleição, serviço militar).

## Como registrar uma falta justificada

O aprendiz ou a empresa parceira deve anexar o comprovante na aba
"Frequência" do painel da Leapy, em até 5 dias úteis após a ausência.
Faltas registradas fora desse prazo entram em análise manual do time de
CS.

## Faltas não justificadas

Faltas sem comprovante impactam diretamente o indicador de frequência
do aprendiz, visível tanto para a empresa parceira quanto no relatório
mensal da Leapy. A partir de 3 faltas não justificadas em um mesmo mês,
o sistema gera um alerta automático para o time de CS revisar o caso
com a empresa.

## Consequências de frequência baixa

- Frequência abaixo de 75% no mês: alerta automático para o time de CS.
- Frequência abaixo de 75% por 2 meses consecutivos: elegível para
  revisão de contrato, conforme previsto na legislação de aprendizagem.
`,
    'processo-efetivacao.md': `# Processo de Efetivação do Aprendiz

## O que é

A efetivação é a contratação do aprendiz pelo quadro efetivo da empresa
parceira ao final (ou durante) o contrato de aprendizagem, encerrando o
vínculo de aprendizagem e iniciando um vínculo CLT tradicional.

## Quando pode acontecer

A efetivação pode ocorrer a qualquer momento durante o contrato de
aprendizagem, desde que:

- O aprendiz tenha completado ao menos 6 meses de contrato ativo;
- A empresa parceira tenha uma vaga formal disponível compatível com o
  perfil do aprendiz;
- Não haja pendências de performance registradas nos últimos 2 ciclos
  de avaliação na plataforma Leapy.

## Como solicitar

1. A empresa parceira abre uma solicitação de efetivação diretamente
   no painel administrativo da Leapy, na aba "Meus Aprendizes".
2. O time de CS da Leapy é notificado automaticamente e valida se o
   aprendiz atende aos critérios mínimos.
3. Após validação, a Leapy emite o termo de rescisão do contrato de
   aprendizagem e orienta a empresa sobre a documentação de admissão
   CLT.

## Prazo médio de processamento

O processo de validação e emissão de documentos leva, em média, 5 dias
úteis a partir da abertura da solicitação.
`,
    'trilhas-aprendizagem.md': `# Trilhas de Aprendizagem

## Conceito

As trilhas de aprendizagem são os caminhos formativos disponíveis para
o aprendiz dentro da plataforma Leapy. Cada trilha corresponde a uma
área de atuação profissional.

## Áreas disponíveis

- Desenvolvimento de software;
- Análise de dados;
- Design;
- Marketing digital;
- Administração.

## Fluxo de acesso

O aprendiz acessa suas trilhas após o login na plataforma. Os módulos
são liberados progressivamente conforme o aprendizado avança.

## Carga horária

A carga horária semanal recomendada varia entre 4 e 8 horas, conforme
o plano contratado pela empresa parceira.
`
  }
};

// ============================================
// ISOLADORES DE MÓDULOS
// ============================================
const buscaCode = fs.readFileSync(require.resolve('../js/busca.js'), 'utf8');
const apiCode = fs.readFileSync(require.resolve('../js/api.js'), 'utf8');

function criarBuscaIsolado() {
  const sandbox = {};
  new Function('sandbox', buscaCode + `
    sandbox.radicalDe = radicalDe;
    sandbox.construirIndiceFrequencia = construirIndiceFrequencia;
    sandbox.tokenizeAndScore = tokenizeAndScore;
    sandbox.findRelevantDocs = findRelevantDocs;
    sandbox.getIndice = () => indiceFrequencia;
  `)(sandbox);
  return sandbox;
}

function criarApiIsoladoWithFetch(mockFetch) {
  // Reescreve o código do api.js para usar o mockFetch fornecido
  // em vez do fetch global
  const codeModificado = apiCode.replace(
    /const response = await fetch\(/,
    'const response = await mockFetch('
  );
  const sandbox = { mockFetch };
  new Function('sandbox', 'mockFetch', codeModificado + '\n  sandbox.callGemini = callGemini;')(sandbox, mockFetch);
  return sandbox;
}

function criarMockGemini(texto, fontes, raciocinio) {
  return {
    candidates: [{ content: { parts: [{ text: JSON.stringify({ texto, fontes, raciocinio }) }] } }]
  };
}

// ============================================
// SUITES DE TESTES
// ============================================

// ========== radicalDe() ==========
TEST.suite('radicalDe()', () => {
  const busca = criarBuscaIsolado();

  TEST.test('palavra longa (>6 chars) corta 3 caracteres do final', () => {
    ASSERT.equal(busca.radicalDe('efetivacao'), 'efetiva');
  });

  TEST.test('palavra média (5 chars) corta 1 caractere do final', () => {
    ASSERT.equal(busca.radicalDe('falta'), 'falt');
  });

  TEST.test('palavra curta (≤4 chars) retorna a palavra inteira', () => {
    ASSERT.equal(busca.radicalDe('aos'), 'aos');
    ASSERT.equal(busca.radicalDe('se'), 'se');
  });

  TEST.test('palavras com exatamente 6 chars cortam 1 caractere', () => {
    // "faltas" = 6 chars → corta 1 → "falta"
    ASSERT.equal(busca.radicalDe('faltas'), 'falta');
  });

  TEST.test('palavra de 7 chars corta 3 caracteres', () => {
    // "ausência" = 8 chars → corta 3 → "ausênc"
    const r = busca.radicalDe('ausência');
    ASSERT.equal(r.length, 5); // 8 - 3 = 5
  });
});

// ========== construirIndiceFrequencia() ==========
TEST.suite('construirIndiceFrequencia()', () => {
  let busca;
  TEST.beforeEach(() => { busca = criarBuscaIsolado(); });

  TEST.test('cria índice com radicais de todos os documentos', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    ASSERT.greaterThan(Object.keys(busca.getIndice()).length, 0);
  });

  TEST.test('radical de "falta" existe no índice', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const radicalFalta = busca.radicalDe('falta');
    ASSERT.notNull(busca.getIndice()[radicalFalta]);
  });

  TEST.test('documentos vazios geram índice vazio', () => {
    busca.construirIndiceFrequencia({ 'vazio.md': '' });
    ASSERT.equal(Object.keys(busca.getIndice()).length, 0);
  });

  TEST.test('índice é resetado ao reconstruir', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const t1 = Object.keys(busca.getIndice()).length;
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const t2 = Object.keys(busca.getIndice()).length;
    ASSERT.equal(t1, t2);
  });

  TEST.test('índice contém radicais de pelo menos 3 documentos diferentes', () => {
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
    const indice = busca.getIndice();
    // Pelo menos alguns radicais devem aparecer em múltiplos documentos
    const radicaisMultiplos = Object.entries(indice).filter(([_, count]) => count >= 3);
    ASSERT.greaterThan(radicaisMultiplos.length, 0);
  });
});

// ========== tokenizeAndScore() ==========
TEST.suite('tokenizeAndScore()', () => {
  let busca;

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

  TEST.test('documento irrelevante recebe score zero para query específica', () => {
    // "efetivação CLT rescisão" não existe em faturamento-cobranca.md
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['faturamento-cobranca.md'],
      'efetivação CLT rescisão',
      'faturamento-cobranca.md',
      5
    );
    ASSERT.equal(score, 0);
  });

  TEST.test('nome do arquivo contribui para aumentar o score', () => {
    const s1 = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta',
      'politica-faltas.md',
      5
    );
    const s2 = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta',
      'outro-arquivo.md',
      5
    );
    ASSERT.greaterThan(s1, s2);
  });

  TEST.test('query com termos curtos (≤2 chars) é ignorada', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'eu vou',
      'politica-faltas.md',
      5
    );
    ASSERT.equal(score, 0);
  });

  TEST.test('query vazia retorna score zero', () => {
    ASSERT.equal(
      busca.tokenizeAndScore(FIXTURES.loadedDocs['politica-faltas.md'], '', 'politica-faltas.md', 5),
      0
    );
  });

  TEST.test('palavras com acentos são processadas corretamente', () => {
    const score = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'avaliação frequência',
      'politica-faltas.md',
      5
    );
    ASSERT.greaterThan(score, 0);
  });

  TEST.test('policia-faltas.md pontua mais que faturamento para query de faltas', () => {
    const s1 = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['politica-faltas.md'],
      'falta justificada atestado',
      'politica-faltas.md',
      5
    );
    const s2 = busca.tokenizeAndScore(
      FIXTURES.loadedDocs['faturamento-cobranca.md'],
      'falta justificada atestado',
      'faturamento-cobranca.md',
      5
    );
    ASSERT.greaterThan(s1, s2);
  });
});

// ========== findRelevantDocs() ==========
TEST.suite('findRelevantDocs()', () => {
  let busca;

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
  });

  TEST.test('retorna no máximo 2 documentos', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    ASSERT.lessOrEqual(r.length, 2);
  });

  TEST.test('documento mais relevante vem primeiro (ordem decrescente)', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    if (r.length >= 2) {
      ASSERT.greaterOrEqual(r[0].score, r[1].score);
    }
  });

  TEST.test('pergunta sobre faltas encontra politica-faltas.md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado médico');
    ASSERT.contains(r.map(d => d.name).join('|'), 'politica-faltas.md');
  });

  TEST.test('pergunta sobre efetivação encontra processo-efetivacao.md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'efetivação contrato aprendiz');
    ASSERT.contains(r.map(d => d.name).join('|'), 'processo-efetivacao.md');
  });

  TEST.test('pergunta sobre avaliação encontra avaliacoes-performance.md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'avaliação performance abaixo média');
    ASSERT.contains(r.map(d => d.name).join('|'), 'avaliacoes-performance.md');
  });

  TEST.test('pergunta sobre cobrança encontra faturamento-cobranca.md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'cobrança boleto segunda via');
    ASSERT.contains(r.map(d => d.name).join('|'), 'faturamento-cobranca.md');
  });

  TEST.test('pergunta sobre trilhas encontra trilhas-aprendizagem.md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'trilha aprendizado módulo');
    ASSERT.contains(r.map(d => d.name).join('|'), 'trilhas-aprendizagem.md');
  });

  TEST.test('pergunta totalmente fora do escopo retorna array vazio', () => {
    // Usando termos muito específicos que não existem nos docs
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'quantum entanglement qubit');
    ASSERT.equal(r.length, 0);
  });

  TEST.test('resultado inclui conteúdo do documento', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado');
    if (r.length > 0) {
      ASSERT.notNull(r[0].content);
      ASSERT.greaterThan(r[0].content.length, 0);
    }
  });

  TEST.test('resultado inclui nome do arquivo com extensão .md', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta');
    if (r.length > 0) {
      ASSERT.notNull(r[0].name);
      ASSERT.contains(r[0].name, '.md');
    }
  });

  TEST.test('score de cada documento retornado é positivo', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta');
    r.forEach(doc => ASSERT.greaterThan(doc.score, 0));
  });

  TEST.test('politica-faltas.md pontua mais que outros docs para query de faltas', () => {
    const r = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta justificada atestado');
    // Se retornou mais de 1, o primeiro deve ser politica-faltas
    if (r.length > 0) {
      ASSERT.equal(r[0].name, 'politica-faltas.md');
    }
  });
});

// ========== callGemini() ==========
TEST.suite('callGemini() — com mock do fetch', () => {
  TEST.test('retorna resposta quando API responde com sucesso', async () => {
    const mockResponse = criarMockGemini('15 dias.', ['politica-faltas.md'], '...');
    const mockFetch = async () => ({ ok: true, json: async () => mockResponse });
    const api = criarApiIsoladoWithFetch(mockFetch);
    const resultado = await api.callGemini('pergunta', 'contexto', 'fake-key');
    ASSERT.notNull(resultado);
    ASSERT.notNull(resultado.candidates);
  });

  TEST.test('lança erro quando API responde com status de falha', async () => {
    const mockFetch = async () => ({ ok: false, status: 403 });
    const api = criarApiIsoladoWithFetch(mockFetch);
    let erro = null;
    try { await api.callGemini('pergunta', 'contexto', 'invalida'); } catch (e) { erro = e; }
    ASSERT.notNull(erro);
    ASSERT.contains(erro.message, 'Erro na chamada da API');
  });

  TEST.test('URL da requisição inclui a chave da API', async () => {
    let urlCapturada = null;
    const mockFetch = async (url) => { urlCapturada = url; return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'minha-chave-xyz');
    ASSERT.contains(urlCapturada, 'minha-chave-xyz');
    ASSERT.contains(urlCapturada, 'gemini-3.1-flash-lite');
    ASSERT.contains(urlCapturada, 'generateContent');
  });

  TEST.test('corpo da requisição usa JSON mode (responseMimeType)', async () => {
    let body = null;
    const mockFetch = async (url, opts) => { body = JSON.parse(opts.body); return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'api-key');
    ASSERT.equal(body.generationConfig.responseMimeType, 'application/json');
  });

  TEST.test('corpo da requisição inclui contexto e pergunta', async () => {
    let body = null;
    const mockFetch = async (url, opts) => { body = JSON.parse(opts.body); return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta teste', 'contexto teste', 'api-key');
    const prompt = body.contents[0].parts[0].text;
    ASSERT.contains(prompt, 'contexto teste');
    ASSERT.contains(prompt, 'pergunta teste');
  });

  TEST.test('instrução de prompt pede formato JSON com campos obrigatórios', async () => {
    let body = null;
    const mockFetch = async (url, opts) => { body = JSON.parse(opts.body); return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'api-key');
    const prompt = body.contents[0].parts[0].text;
    ASSERT.contains(prompt, '"texto"');
    ASSERT.contains(prompt, '"fontes"');
    ASSERT.contains(prompt, '"raciocinio"');
  });

  TEST.test('instrução de prompt diz para não inventar informação', async () => {
    let body = null;
    const mockFetch = async (url, opts) => { body = JSON.parse(opts.body); return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'api-key');
    const prompt = body.contents[0].parts[0].text;
    ASSERT.contains(prompt, 'SOMENTE com base no contexto');
  });

  TEST.test('resposta pode ser parseada como JSON válido', async () => {
    const mockResponse = criarMockGemini('Resposta aqui.', ['doc1.md'], 'Raciocínio aqui.');
    const mockFetch = async () => ({ ok: true, json: async () => mockResponse });
    const api = criarApiIsoladoWithFetch(mockFetch);
    const resultado = await api.callGemini('pergunta', 'contexto', 'api-key');
    const dados = JSON.parse(resultado.candidates[0].content.parts[0].text);
    ASSERT.notNull(dados.texto);
    ASSERT.notNull(dados.fontes);
    ASSERT.notNull(dados.raciocinio);
    ASSERT.true(Array.isArray(dados.fontes));
  });

  TEST.test('método HTTP é POST', async () => {
    let optsCapturado = null;
    const mockFetch = async (url, opts) => { optsCapturado = opts; return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'api-key');
    ASSERT.equal(optsCapturado.method, 'POST');
  });

  TEST.test('Content-Type é application/json', async () => {
    let optsCapturado = null;
    const mockFetch = async (url, opts) => { optsCapturado = opts; return { ok: true, json: async () => ({ candidates: [] }) }; };
    const api = criarApiIsoladoWithFetch(mockFetch);
    await api.callGemini('pergunta', 'contexto', 'api-key');
    ASSERT.equal(optsCapturado.headers['Content-Type'], 'application/json');
  });
});

// ========== Qualidade ==========
TEST.suite('Qualidade — Fluxo completo RAG + IA', () => {
  let busca;

  TEST.beforeEach(() => {
    busca = criarBuscaIsolado();
    busca.construirIndiceFrequencia(FIXTURES.loadedDocs);
  });

  TEST.test('pergunta sobre faltas: RAG encontra politica-faltas.md como mais relevante', async () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'Quantos dias um aprendiz pode faltar por atestado médico?');
    ASSERT.greaterThan(docsRelevantes.length, 0);
    ASSERT.equal(docsRelevantes[0].name, 'politica-faltas.md');

    // Verifica que o contexto montado contém o conteúdo do doc
    const contexto = docsRelevantes.map(d => `Fonte: ${d.name}\nConteúdo: ${d.content}`).join('\n\n');
    ASSERT.contains(contexto, '15 dias');
  });

  TEST.test('pergunta sobre efetivação: RAG encontra processo-efetivacao.md', () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'Qual o tempo mínimo de contrato para efetivação?');
    ASSERT.greaterThan(docsRelevantes.length, 0);
    ASSERT.equal(docsRelevantes[0].name, 'processo-efetivacao.md');
  });

  TEST.test('pergunta sobre avaliação: RAG encontra avaliacoes-performance.md', () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'avaliação performance abaixo média');
    ASSERT.greaterThan(docsRelevantes.length, 0);
    ASSERT.equal(docsRelevantes[0].name, 'avaliacoes-performance.md');
  });

  TEST.test('pergunta sobre cobrança: RAG encontra faturamento-cobranca.md', () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'cobrança boleto segunda via');
    ASSERT.greaterThan(docsRelevantes.length, 0);
    ASSERT.equal(docsRelevantes[0].name, 'faturamento-cobranca.md');
  });

  TEST.test('pergunta totalmente fora do escopo retorna array vazio', () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'quantum entanglement qubit computing');
    ASSERT.equal(docsRelevantes.length, 0);
  });

  TEST.test('resposta simulada da IA inclui os três campos obrigatórios', async () => {
    const mockResponse = criarMockGemini('Texto da resposta.', ['politica-faltas.md'], 'Raciocínio baseado no doc.');
    const mockFetch = async () => ({ ok: true, json: async () => mockResponse });
    const api = criarApiIsoladoWithFetch(mockFetch);
    const resposta = await api.callGemini('pergunta', 'contexto', 'api-key');
    const dados = JSON.parse(resposta.candidates[0].content.parts[0].text);
    ASSERT.notNull(dados.texto);
    ASSERT.notNull(dados.fontes);
    ASSERT.notNull(dados.raciocinio);
  });

  TEST.test('fluxo completo: RAG + IA retorna resposta consistente', async () => {
    const pergunta = 'Quantos dias por atestado médico?';
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, pergunta);
    const contexto = docsRelevantes.map(d => `Fonte: ${d.name}\nConteúdo: ${d.content}`).join('\n\n');

    const mockResponse = criarMockGemini(
      'O aprendiz pode faltar até 15 dias corridos.',
      ['politica-faltas.md'],
      'Informação extraída da seção de faltas justificadas.'
    );
    const mockFetch = async () => ({ ok: true, json: async () => mockResponse });
    const api = criarApiIsoladoWithFetch(mockFetch);

    const resposta = await api.callGemini(pergunta, contexto, 'fake-key');
    const dados = JSON.parse(resposta.candidates[0].content.parts[0].text);

    // Valida consistência: a fonte citada pela IA deve ser o doc encontrado pelo RAG
    ASSERT.contains(dados.fontes.join(', '), docsRelevantes[0].name);
    ASSERT.contains(dados.texto, '15');
  });

  TEST.test('contexto enviado à IA contém apenas os docs relevantes (máx 2)', async () => {
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'falta atestado');
    const contexto = docsRelevantes.map(d => `Fonte: ${d.name}\nConteúdo: ${d.content}`).join('\n\n');

    // Verifica que não contém docs irrelevantes
    ASSERT.notContains(contexto, 'trilhas-aprendizagem');
    ASSERT.notContains(contexto, 'faturamento-cobranca');
  });

  TEST.test('pergunta ambígua prioriza documento com maior score', () => {
    // "dias" aparece em múltiplos docs, mas "dias corridos atestado" deve priorizar faltas
    const docsRelevantes = busca.findRelevantDocs(FIXTURES.loadedDocs, 'dias corridos atestado médico');
    if (docsRelevantes.length > 0) {
      ASSERT.equal(docsRelevantes[0].name, 'politica-faltas.md');
    }
  });
});

// ============================================
// EXECUTOR
// ============================================
async function runAll() {
  const filter = process.argv[2] || 'all';
  const startTime = Date.now();

  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║  TESTS — Assistente de Suporte CS Leapy         ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  for (const suite of suites) {
    // Filtra por tipo se especificado
    if (filter !== 'all') {
      if (filter === 'busca' && (suite.name.startsWith('callGemini') || suite.name.startsWith('Qualidade'))) continue;
      if (filter === 'api' && !suite.name.startsWith('callGemini')) continue;
      if (filter === 'qualidade' && !suite.name.startsWith('Qualidade')) continue;
    }

    console.log(`── Suite: ${suite.name} ────────────────────────────────`);

    if (suite.hooks.beforeAll) {
      try { await suite.hooks.beforeAll(); } catch (e) { console.error('  ⚠ beforeAll:', e.message); }
    }

    for (const { name, fn } of suite.tests) {
      if (suite.hooks.beforeEach) {
        try { await suite.hooks.beforeEach(); } catch (e) { console.error('  ⚠ beforeEach:', e.message); }
      }

      try {
        await fn();
        passCount++;
        totalCount++;
        console.log(`  ✅ ${name}`);
      } catch (error) {
        failCount++;
        totalCount++;
        console.log(`  ❌ ${name}`);
        console.log(`     ${error.message.split('\n')[0]}`);
        errors.push({ suite: suite.name, test: name, error: error.message });
      }

      if (suite.hooks.afterEach) {
        try { await suite.hooks.afterEach(); } catch (e) { /* ignora */ }
      }
    }

    if (suite.hooks.afterAll) {
      try { await suite.hooks.afterAll(); } catch (e) { console.error('  ⚠ afterAll:', e.message); }
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`\n╔══════════════════════════════════════════════════╗`);
  console.log(`║  ${passCount} passaram | ${failCount} falharam | Total: ${totalCount}`);
  console.log(`║  Tempo: ${elapsed}s`);
  console.log('╚══════════════════════════════════════════════════╝\n');

  if (errors.length > 0) {
    console.log('Falhas detalhadas:');
    errors.forEach(({ suite, test, error }) => {
      console.log(`  [${suite}] ${test}`);
      console.log(`    → ${error.split('\n')[0]}`);
    });
    console.log('');
  }

  process.exit(failCount > 0 ? 1 : 0);
}

runAll().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
