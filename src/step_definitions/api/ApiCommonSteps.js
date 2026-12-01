const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const Ajv = require('ajv');

/**
 * Generic, app-agnostic API steps.
 *
 * Feature files refer to endpoints by key (endpoints.json) and to values by
 * test-data key (src/testdata/api/<Feature>.json) — never to literal URLs or
 * values. Request bodies may contain {{placeholders}} (see ScenarioContext).
 */

const ajv = new Ajv({ allErrors: true });

/** Resolve a dotted path against a parsed body. '$' (or '') means the whole body. */
function getByPath(body, dottedPath) {
  if (dottedPath === '$' || dottedPath === '') return body;
  return dottedPath.split('.').reduce((node, key) => (node == null ? undefined : node[key]), body);
}

function lastResult(world) {
  return world.scenarioContext.getLastResult();
}

async function sendRequest(world, endpointKey, bodyKey) {
  const ctx = world.scenarioContext;
  const data = bodyKey === undefined ? undefined : ctx.resolve(ctx.getData(bodyKey));
  const result = await world.api.send(world.appName, endpointKey, { data });
  ctx.setContextData('lastResult', result);
  console.log(`📤 ${endpointKey} → ${result.status} (${result.elapsedMs}ms)`);
  return result;
}

// ── Setup ────────────────────────────────────────────────────────────────────

Given('User has a configured API client for {string}', async function (appName) {
  this.appName = appName;
  await this.api.getContext(appName); // fail fast on an unknown app
  console.log(`🔌 API client ready for '${appName}'`);
});

// ── Requests ─────────────────────────────────────────────────────────────────

When('User sends a request to the {string} endpoint', async function (endpointKey) {
  await sendRequest(this, endpointKey);
});

When('User sends a request to the {string} endpoint with the {string} request body from test data', async function (endpointKey, bodyKey) {
  await sendRequest(this, endpointKey, bodyKey);
});

// Same request, but deferred to the After hook. Use for teardown of data the
// scenario created (e.g. emptying a cart). The body is resolved at cleanup
// time, so it sees values captured earlier in the scenario.
Given('after the scenario User sends a request to the {string} endpoint with the {string} request body from test data', function (endpointKey, bodyKey) {
  const ctx = this.scenarioContext;
  ctx.addCleanup(`${endpointKey} with '${bodyKey}'`, () => sendRequest(this, endpointKey, bodyKey));
});

// ── Capturing values ─────────────────────────────────────────────────────────

When('User stores the response field {string} as {string}', function (fieldPath, contextKey) {
  const value = getByPath(lastResult(this).body, fieldPath);
  expect(value, `Response field '${fieldPath}' not found`).toBeDefined();
  this.scenarioContext.setContextData(contextKey, value);
});

When('User stores the response field {string} as {string} without the prefix {string}', function (fieldPath, contextKey, prefix) {
  const value = getByPath(lastResult(this).body, fieldPath);
  expect(typeof value, `Response field '${fieldPath}' is not a string`).toBe('string');
  expect(value.startsWith(prefix), `'${value}' does not start with '${prefix}'`).toBeTruthy();
  this.scenarioContext.setContextData(contextKey, value.slice(prefix.length));
});

// ── Assertions ───────────────────────────────────────────────────────────────

Then('the response status code should be {string}', function (statusKey) {
  expect(lastResult(this).status).toBe(this.scenarioContext.getData(statusKey));
});

Then('the response time should be below {string} ms', function (maxTimeKey) {
  expect(lastResult(this).elapsedMs).toBeLessThan(this.scenarioContext.getData(maxTimeKey));
});

Then('the response header {string} should contain {string}', function (headerName, valueKey) {
  const actual = lastResult(this).headers[headerName.toLowerCase()];
  expect(actual, `Response has no '${headerName}' header`).toBeDefined();
  expect(actual).toContain(this.scenarioContext.getData(valueKey));
});

Then('the response field {string} should equal {string}', function (fieldPath, valueKey) {
  const expected = this.scenarioContext.resolve(this.scenarioContext.getData(valueKey));
  expect(getByPath(lastResult(this).body, fieldPath)).toEqual(expected);
});

Then('the response field {string} should contain {string}', function (fieldPath, valueKey) {
  const actual = getByPath(lastResult(this).body, fieldPath);
  expect(actual, `Response field '${fieldPath}' not found`).toBeDefined();
  expect(String(actual)).toContain(this.scenarioContext.getData(valueKey));
});

Then('the response field {string} should be present', function (fieldPath) {
  expect(getByPath(lastResult(this).body, fieldPath), `Response field '${fieldPath}' not found`).toBeDefined();
});

Then('the response field {string} should not be present', function (fieldPath) {
  expect(getByPath(lastResult(this).body, fieldPath)).toBeUndefined();
});

Then('the response field {string} should be a non-empty list', function (fieldPath) {
  const value = getByPath(lastResult(this).body, fieldPath);
  expect(Array.isArray(value), `Response field '${fieldPath}' is not a list`).toBeTruthy();
  expect(value.length).toBeGreaterThan(0);
});

Then('the response field {string} should be an empty list', function (fieldPath) {
  const value = getByPath(lastResult(this).body, fieldPath);
  expect(Array.isArray(value), `Response field '${fieldPath}' is not a list`).toBeTruthy();
  expect(value).toHaveLength(0);
});

Then('every item in the response list {string} should have field {string} equal to {string}', function (listPath, field, valueKey) {
  const list = getByPath(lastResult(this).body, listPath);
  const expected = this.scenarioContext.getData(valueKey);
  expect(Array.isArray(list), `Response field '${listPath}' is not a list`).toBeTruthy();
  expect(list.length).toBeGreaterThan(0);
  list.forEach((item) => expect(item[field]).toBe(expected));
});

Then('the response list {string} should include an item with field {string} equal to {string}', function (listPath, field, valueKey) {
  const list = getByPath(lastResult(this).body, listPath);
  const expected = this.scenarioContext.resolve(this.scenarioContext.getData(valueKey));
  expect(Array.isArray(list), `Response field '${listPath}' is not a list`).toBeTruthy();
  expect(list.map((item) => item[field])).toContain(expected);
});

Then('the response body should match this JSON schema:', function (schemaText) {
  const validate = ajv.compile(JSON.parse(schemaText));
  const valid = validate(lastResult(this).body);
  expect(valid, `Schema validation failed: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
});
