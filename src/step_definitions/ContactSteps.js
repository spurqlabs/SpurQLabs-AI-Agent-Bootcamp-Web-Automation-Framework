const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const assertions = require('../utils/AssertionHelper');

/**
 * Step Definitions - Contact module
 * Generic, reusable steps keyed by locator names. Several Contact scenarios
 * reuse existing generic steps already defined elsewhere (LoginSteps.js's
 * "User clicks on {string} link/button", "User enters {string} field value",
 * "User should see alert with {string} message"; FooterSteps.js's
 * "User should see {string} element"). Only the steps genuinely missing for
 * this module are added here.
 */

// Assert a named field's current value is empty.
Then('{string} field should be empty', async function (fieldKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(fieldKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${fieldKey}`);
  }

  await expect(page.locator(locator).first()).toHaveValue('');
});

// Generic negative-visibility check (complements FooterSteps.js's
// "User should see {string} element").
Then('{string} element should not be visible', async function (elementKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(elementKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${elementKey}`);
  }

  await assertions.verifyNotVisible(page, locator);
});

// Assert no dialog/alert fired during this scenario so far.
Then('no alert should have been shown', async function () {
  const hasDialog = this.scenarioContext.hasContextData('lastDialogMessage');
  expect(hasDialog).toBeFalsy();
});

// Double-click a button while capturing every dialog that fires (not just
// the first), so a test can confirm whether one click's worth of action
// fired once or twice. A plain double-click on a <button onclick="..."">
// still dispatches two separate click events per the DOM spec, so this is
// a genuine edge case worth capturing precisely rather than assuming.
When('User double-clicks on {string} button', async function (buttonKey) {
  const page = this.scenarioContext.getPage();
  const locator = this.scenarioContext.getLocator(buttonKey);

  if (!locator) {
    throw new Error(`Locator not found for key: ${buttonKey}`);
  }

  const dialogMessages = [];
  const handler = async (dialog) => {
    dialogMessages.push(dialog.message());
    await dialog.accept();
  };
  page.on('dialog', handler);

  await page.locator(locator).dblclick();
  // Brief settle window so a second dialog (if one fires) is captured
  // before the handler is removed.
  await page.waitForTimeout(500);

  page.off('dialog', handler);
  this.scenarioContext.setContextData('dialogMessages', dialogMessages);
});

Then('exactly one alert with {string} message should have been shown', async function (expectedMessage) {
  const messages = this.scenarioContext.hasContextData('dialogMessages')
    ? this.scenarioContext.getContextData('dialogMessages')
    : [];

  expect(messages.length).toBe(1);
  expect(messages[0]).toContain(expectedMessage);
});
