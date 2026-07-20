/**
 * test-framework.js
 * Mini framework de testes em JS puro (sem dependências externas).
 * Funciona tanto no Node.js (via CLI) quanto no navegador.
 */

const TEST_RUNNER = {
  suites: [],
  currentSuite: null,
  passCount: 0,
  failCount: 0,
  totalCount: 0,
  startTime: null,
  errors: [],

  // Inicia um bloco de testes (equivalente a describe em Jest)
  suite(name) {
    this.currentSuite = {
      name,
      tests: [],
      beforeAll: null,
      beforeEach: null,
      afterAll: null,
      afterEach: null,
    };
    this.suites.push(this.currentSuite);
  },

  // Registra um teste individual (equivalente a it/test em Jest)
  test(name, fn) {
    if (!this.currentSuite) throw new Error('Teste fora de um suite. Use TEST.suite() primeiro.');
    this.currentSuite.tests.push({ name, fn });
  },

  // Hooks de ciclo de vida
  beforeAll(fn) { this.currentSuite.beforeAll = fn; },
  beforeEach(fn) { this.currentSuite.beforeEach = fn; },
  afterAll(fn) { this.currentSuite.afterAll = fn; },
  afterEach(fn) { this.currentSuite.afterEach = fn; },

  // Executa todos os testes registrados
  async run() {
    this.startTime = Date.now();
    this.passCount = 0;
    this.failCount = 0;
    this.totalCount = 0;
    this.errors = [];

    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log('║  TEST RUNNER - Assistentes de Suporte CS Leapy  ║');
    console.log('╚══════════════════════════════════════════════════╝\n');

    for (const suite of this.suites) {
      console.log(`\n── Suite: ${suite.name} ─────────────────────────────────────────`);

      if (suite.beforeAll) {
        try { await suite.beforeAll(); } catch (e) { console.error('  ❌ beforeAll falhou:', e.message); }
      }

      for (const { name, fn } of suite.tests) {
        if (suite.beforeEach) {
          try { await suite.beforeEach(); } catch (e) { console.error('  ❌ beforeEach falhou:', e.message); }
        }

        try {
          await fn();
          this.passCount++;
          this.totalCount++;
          console.log(`  ✅ ${name}`);
        } catch (error) {
          this.failCount++;
          this.totalCount++;
          console.log(`  ❌ ${name}`);
          console.log(`     Erro: ${error.message}`);
          this.errors.push({ suite: suite.name, test: name, error: error.message });
        }

        if (suite.afterEach) {
          try { await suite.afterEach(); } catch (e) { console.error('  ❌ afterEach falhou:', e.message); }
        }
      }

      if (suite.afterAll) {
        try { await suite.afterAll(); } catch (e) { console.error('  ❌ afterAll falhou:', e.message); }
      }
    }

    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(2);
    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log(`║  Resultado: ${this.passCount} passaram, ${this.failCount} falharam (total: ${this.totalCount})`);
    console.log(`║  Tempo: ${elapsed}s`);
    console.log('╚══════════════════════════════════════════════════╝\n');

    if (this.errors.length > 0) {
      console.log('  Falhas detalhadas:');
      this.errors.forEach(({ suite, test, error }) => {
        console.log(`    [${suite}] ${test}`);
        console.log(`      → ${error}`);
      });
      console.log('');
    }

    // Retorna código de saída para CI
    if (typeof process !== 'undefined' && process.exit) {
      process.exit(this.failCount > 0 ? 1 : 0);
    }
  },
};

/**
 * Assertion helpers
 */
const ASSERT = {
  equal(actual, expected, message = '') {
    if (actual !== expected) {
      throw new Error(
        `Igualdade falhou.\n  Esperado: ${JSON.stringify(expected)}\n  Recebido: ${JSON.stringify(actual)}${message ? `\n  ${message}` : ''}`
      );
    }
  },

  deepEqual(actual, expected, message = '') {
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a !== e) {
      throw new Error(
        `Deep equal falhou.\n  Esperado: ${e}\n  Recebido: ${a}${message ? `\n  ${message}` : ''}`
      );
    }
  },

  notEqual(actual, expected, message = '') {
    if (actual === expected) {
      throw new Error(
        `Not equal falhou.\n  Valores são iguais: ${JSON.stringify(actual)}${message ? `\n  ${message}` : ''}`
      );
    }
  },

  true(value, message = '') {
    if (value !== true) {
      throw new Error(`Esperava true, recebeu ${JSON.stringify(value)}.${message ? ` ${message}` : ''}`);
    }
  },

  false(value, message = '') {
    if (value !== false) {
      throw new Error(`Esperava false, recebeu ${JSON.stringify(value)}.${message ? ` ${message}` : ''}`);
    }
  },

  greaterThan(actual, expected, message = '') {
    if (!(actual > expected)) {
      throw new Error(
        `Maior que falhou.\n  Recebido: ${actual} não é maior que ${expected}.${message ? ` ${message}` : ''}`
      );
    }
  },

  greaterOrEqual(actual, expected, message = '') {
    if (!(actual >= expected)) {
      throw new Error(
        `Maior ou igual falhou.\n  Recebido: ${actual} não é >= ${expected}.${message ? ` ${message}` : ''}`
      );
    }
  },

  lessThan(actual, expected, message = '') {
    if (!(actual < expected)) {
      throw new Error(
        `Menor que falhou.\n  Recebido: ${actual} não é menor que ${expected}.${message ? ` ${message}` : ''}`
      );
    }
  },

  contains(str, substring, message = '') {
    if (typeof str !== 'string' || !str.includes(substring)) {
      throw new Error(
        `Contains falhou.\n  String: "${str}"\n  Não contém: "${substring}"${message ? `\n  ${message}` : ''}`
      );
    }
  },

  notContains(str, substring, message = '') {
    if (typeof str === 'string' && str.includes(substring)) {
      throw new Error(
        `Not contains falhou.\n  String: "${str}"\n  Contém (não deveria): "${substring}"${message ? `\n  ${message}` : ''}`
      );
    }
  },

  length(actual, expected, message = '') {
    if (actual.length !== expected) {
      throw new Error(
        `Length falhou.\n  Esperado: ${expected}\n  Recebido: ${actual.length}${message ? `\n  ${message}` : ''}`
      );
    }
  },

  notNull(value, message = '') {
    if (value === null || value === undefined) {
      throw new Error(`Esperava valor não-nulo, recebeu ${JSON.stringify(value)}.${message ? ` ${message}` : ''}`);
    }
  },

  null(value, message = '') {
    if (value !== null && value !== undefined) {
      throw new Error(`Esperava null/undefined, recebeu ${JSON.stringify(value)}.${message ? ` ${message}` : ''}`);
    }
  },

  // Asserta que uma função lança um erro
  throws(fn, message = '') {
    let threw = false;
    try { fn(); } catch (e) { threw = true; }
    if (!threw) {
      throw new Error(`Esperava que a função lançasse um erro.${message ? ` ${message}` : ''}`);
    }
  },

  // Asserta que uma async function lança um erro
  async throwsAsync(fn, message = '') {
    let threw = false;
    try { await fn(); } catch (e) { threw = true; }
    if (!threw) {
      throw new Error(`Esperava que a função async lançasse um erro.${message ? ` ${message}` : ''}`);
    }
  },
};

// Alias amigável
const TEST = TEST_RUNNER;

// Exporta para Node.js e para browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TEST, ASSERT };
}
