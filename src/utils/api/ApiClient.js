const { request } = require('@playwright/test');
const config = require('../ConfigManager');
const endpoints = require('../../config/api/endpoints.json');

/**
 * ApiClient
 * One instance per scenario (created in the Before hook), so cookie jars and
 * connections never leak between scenarios or parallel workers.
 *
 * - App base URLs come from the active environment file (config.api.apps).
 * - Endpoints come from src/api/config/endpoints.json, looked up by key.
 *
 * Every call goes through send(), which returns a normalised result:
 *   { status, headers, text, body, elapsedMs, response }
 * `body` is the parsed JSON, or the raw text when the payload is not JSON.
 */
class ApiClient {
  constructor() {
    /** @type {Map<string, import('@playwright/test').APIRequestContext>} */
    this._contexts = new Map();
  }

  /**
   * Shared Playwright request context for a named app, created on first use.
   * @param {string} appName - key under `api.apps` in the environment config
   */
  async getContext(appName) {
    if (!this._contexts.has(appName)) {
      const apps = config.get('api').apps || {};
      const app = apps[appName];
      if (!app) {
        throw new Error(
          `[ApiClient] No app '${appName}' under "api.apps" in config/${config.getEnv()}.json.\n` +
          `Available apps: ${Object.keys(apps).join(', ') || '(none)'}`
        );
      }
      const context = await request.newContext({
        baseURL: app.baseURL,
        timeout: app.timeout || config.getTimeout(),
        extraHTTPHeaders: { Accept: 'application/json' }
      });
      this._contexts.set(appName, context);
    }
    return this._contexts.get(appName);
  }

  /**
   * Look up an endpoint by key and fill every {param} placeholder (URL-encoded).
   * @param {string} key
   * @param {Object} [params]
   */
  getEndpoint(key, params = {}) {
    const endpoint = endpoints[key];
    if (!endpoint) {
      throw new Error(
        `[ApiClient] Endpoint '${key}' not found in endpoints.json.\n` +
        `Available keys: ${Object.keys(endpoints).join(', ')}`
      );
    }

    const path = endpoint.path.replace(/\{(\w+)\}/g, (_, name) => {
      if (!(name in params)) {
        throw new Error(`[ApiClient] Endpoint '${key}' needs path param '${name}' but none was given.`);
      }
      return encodeURIComponent(params[name]);
    });

    return { ...endpoint, path };
  }

  /**
   * Send a request to a registered endpoint.
   * @param {string} appName
   * @param {string} endpointKey
   * @param {{ data?: *, params?: Object, query?: Object, headers?: Object }} [options]
   *        params = path params, query = query-string params, data = request body
   */
  async send(appName, endpointKey, { data, params, query, headers } = {}) {
    const endpoint = this.getEndpoint(endpointKey, params);
    const context = await this.getContext(appName);

    const requestHeaders = { ...headers };
    if (endpoint.contentType && data !== undefined) {
      requestHeaders['Content-Type'] = endpoint.contentType;
    }

    const startTime = Date.now();
    const response = await context.fetch(endpoint.path, {
      method: endpoint.method,
      data,
      params: query,
      headers: requestHeaders,
      maxRedirects: 0
    });
    const elapsedMs = Date.now() - startTime;

    const text = await response.text();
    let body = text;
    try {
      body = JSON.parse(text);
    } catch (_) {
      // not JSON — keep the raw text
    }

    return { status: response.status(), headers: response.headers(), text, body, elapsedMs, response };
  }

  /** Release all request contexts. Call from the After hook. */
  async dispose() {
    for (const context of this._contexts.values()) {
      await context.dispose();
    }
    this._contexts.clear();
  }
}

module.exports = ApiClient;
