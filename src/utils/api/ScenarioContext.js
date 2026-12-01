const crypto = require('crypto');

/**
 * ScenarioContext (API)
 * Per-scenario store for test data, runtime values (tokens, last response),
 * cleanup actions, and {{placeholder}} resolution for request bodies.
 *
 * Placeholders resolved by resolve():
 *   {{uuid}}          a UUID, stable for the scenario
 *   {{uniqueId}}      short unique id, stable for the scenario (e.g. unique usernames)
 *   {{base64:text}}   base64 of `text` (Demoblaze expects base64 passwords)
 *   {{key}}           any value stored via setContextData(key, value)
 */
class ScenarioContext {
  constructor() {
    this.contextData = {};
    this._cleanups = [];
    this._generated = {};
  }

  // ==================== SCENARIO ====================

  setScenario(scenario) {
    this._scenarioName = scenario.pickle.name;
  }

  getCurrentScenarioName() {
    return this._scenarioName;
  }

  // ==================== TEST DATA ====================

  setTestData(testData) {
    this._testData = testData;
  }

  getTestData() {
    return this._testData || {};
  }

  getData(fieldName) {
    const testData = this.getTestData();
    if (fieldName in testData) {
      return testData[fieldName];
    }
    throw new Error(`Field '${fieldName}' not found in test data for scenario: ${this._scenarioName}`);
  }

  hasData(fieldName) {
    return fieldName in this.getTestData();
  }

  // ==================== RUNTIME CONTEXT ====================

  setContextData(key, value) {
    this.contextData[key] = value;
  }

  getContextData(key) {
    if (!(key in this.contextData)) {
      throw new Error(`Context data key '${key}' not found`);
    }
    return this.contextData[key];
  }

  hasContextData(key) {
    return key in this.contextData;
  }

  /** The most recent API result (see ApiClient.send). */
  getLastResult() {
    return this.getContextData('lastResult');
  }

  // ==================== PLACEHOLDERS ====================

  /**
   * Deep-resolve {{placeholders}} in a string, array or object.
   * A string that is exactly one placeholder keeps the stored value's type.
   */
  resolve(value) {
    if (typeof value === 'string') return this._resolveString(value);
    if (Array.isArray(value)) return value.map((v) => this.resolve(v));
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.resolve(v)]));
    }
    return value;
  }

  _resolveString(text) {
    const whole = text.match(/^\{\{([^}]+)\}\}$/);
    if (whole) return this._lookup(whole[1]);
    return text.replace(/\{\{([^}]+)\}\}/g, (_, token) => String(this._lookup(token)));
  }

  _lookup(token) {
    if (token.startsWith('base64:')) {
      return Buffer.from(token.slice('base64:'.length)).toString('base64');
    }
    if (token === 'uuid' || token === 'uniqueId') {
      if (!this._generated[token]) {
        this._generated[token] = token === 'uuid'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
      }
      return this._generated[token];
    }
    return this.getContextData(token);
  }

  // ==================== CLEANUP ====================

  /** Register an async function to run in the After hook (run in reverse order). */
  addCleanup(description, fn) {
    this._cleanups.push({ description, fn });
  }

  /** Run cleanups; a failure is logged, never thrown. */
  async runCleanups() {
    for (const { description, fn } of this._cleanups.reverse()) {
      try {
        await fn();
        console.log(`🧽 Cleanup done: ${description}`);
      } catch (err) {
        console.warn(`⚠️ Cleanup '${description}' skipped: ${err.message}`);
      }
    }
    this._cleanups = [];
  }

  async cleanup() {
    this.contextData = {};
    this._generated = {};
    this._testData = null;
  }
}

module.exports = ScenarioContext;
