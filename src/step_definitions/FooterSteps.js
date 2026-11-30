const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const assertions = require('../utils/AssertionHelper');

/**
 * Step Definitions - Footer module
 * Generic, reusable steps keyed by locator names (same style as LoginSteps.js),
 * plus a small set of footer-specific baseline capture/compare steps for
 * cross-page content and structure consistency checks.
 */

// Timeout used by the "immediately" visibility check — intentionally much
// shorter than the project's default element timeout, since the point of
// that check is to prove there is no meaningful async loading delay.
const IMMEDIATE_TIMEOUT_MS = 1000;

// Navigate directly to a relative path (e.g. "/index.html", "/cart.html",
// "/prod.html?idp_=1") rather than through in-app navigation links.
Given('User navigates to {string} page', async function (relativePath) {
  const footerPage = this.scenarioContext.getPageObject('footerPage');
  await footerPage.navigateTo(relativePath);
});

// Scroll a named element into view.
When('User scrolls to {string} element', async function (elementKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(elementKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${elementKey}`);
  }

  await page.locator(locator).first().scrollIntoViewIfNeeded();
  this.scenarioContext.setLastElement(locator);
});

// Generic visibility check (no text assertion).
Then('User should see {string} element', async function (elementKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(elementKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${elementKey}`);
  }

  await assertions.verifyVisible(page, locator);
  this.scenarioContext.setLastElement(locator);
});

// Visibility check with a tight timeout — used to prove content appears
// without a meaningful loading delay (e.g. not populated via async AJAX).
Then('User should see {string} element immediately', async function (elementKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(elementKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${elementKey}`);
  }

  await assertions.verifyVisible(page, locator, IMMEDIATE_TIMEOUT_MS);
  this.scenarioContext.setLastElement(locator);
});

// Visibility + partial text-content check for a named element.
Then('User should see {string} element containing {string}', async function (elementKey, expectedText) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(elementKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${elementKey}`);
  }

  await assertions.verifyText(page, locator, expectedText);
  this.scenarioContext.setLastElement(locator);
});

// DOM-order check between two named elements — reused for both the
// address/phone/email sequence (DMSM-TC-006) and the copyright-follows-
// pre-footer layout check (DMSM-TC-007).
Then('{string} element should appear after {string} element', async function (laterKey, earlierKey) {
  const footerPage = this.scenarioContext.getPageObject('footerPage');
  const laterSelector = this.scenarioContext.getLocator(laterKey);
  const earlierSelector = this.scenarioContext.getLocator(earlierKey);

  if (!laterSelector || !earlierSelector) {
    throw new Error(`Locator not found for key(s): ${laterKey}, ${earlierKey}`);
  }

  const isAfter = await footerPage.isElementAfter(laterSelector, earlierSelector);
  expect(isAfter).toBeTruthy();
});

// Capture the current page's footer text content + structural markup as the
// baseline other pages will be compared against (DMSM-TC-004, 010, 011).
When('User captures the footer content and structure as a baseline', async function () {
  const footerPage = this.scenarioContext.getPageObject('footerPage');
  const content = await footerPage.captureContent();
  const structure = await footerPage.captureStructure();
  this.scenarioContext.setContextData('footerBaseline', { content, structure });
});

Then('the footer baseline should be captured successfully', async function () {
  const baseline = this.scenarioContext.getContextData('footerBaseline');
  expect(baseline).toBeTruthy();
  expect(baseline.content).toBeTruthy();
  expect(baseline.structure).toBeTruthy();
});

Then('the footer content should match the captured baseline', async function () {
  const footerPage = this.scenarioContext.getPageObject('footerPage');
  const baseline = this.scenarioContext.getContextData('footerBaseline');
  const current = await footerPage.captureContent();
  expect(current).toEqual(baseline.content);
});

Then('the footer structure should match the captured baseline', async function () {
  const footerPage = this.scenarioContext.getPageObject('footerPage');
  const baseline = this.scenarioContext.getContextData('footerBaseline');
  const current = await footerPage.captureStructure();
  expect(current).toEqual(baseline.structure);
});
