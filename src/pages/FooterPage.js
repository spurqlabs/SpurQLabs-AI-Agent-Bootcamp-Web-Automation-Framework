const BasePage = require('./BasePage');

class FooterPage extends BasePage {
  constructor(page) {
    super(page);
    // this.locators is auto-loaded from locators/FooterPage.json by BasePage
  }

  /**
   * Capture the visible footer text content on the current page.
   * Used to compare footer content across index.html / prod.html / cart.html.
   * @returns {Promise<Object>}
   */
  async captureContent() {
    const [aboutUsText, addressText, phoneText, emailText, brandText, copyrightText] = await Promise.all([
      this.getText(this.locators.aboutUsText),
      this.getText(this.locators.addressText),
      this.getText(this.locators.phoneText),
      this.getText(this.locators.emailText),
      this.getText(this.locators.brandHeading),
      this.getText(this.locators.copyrightText)
    ]);

    return {
      aboutUsText: aboutUsText.trim(),
      addressText: addressText.trim(),
      phoneText: phoneText.trim(),
      emailText: emailText.trim(),
      brandText: brandText.trim(),
      copyrightText: copyrightText.trim()
    };
  }

  /**
   * Capture the footer's structural markup (heading tag names + left-to-right
   * column order) on the current page. Distinct from captureContent() — this
   * verifies formatting/structure consistency, not text equality.
   * @returns {Promise<Object>}
   */
  async captureStructure() {
    const headingTagName = async (selector) => {
      return await this.page.locator(selector).first().evaluate((el) => el.tagName);
    };

    const [aboutUsHeadingTag, getInTouchHeadingTag, brandHeadingTag, columnOrder] = await Promise.all([
      headingTagName(this.locators.aboutUsHeading),
      headingTagName(this.locators.getInTouchHeading),
      headingTagName(this.locators.brandHeading),
      this.page
        .locator(`${this.locators.preFooterRow} > div`)
        .evaluateAll((columns) =>
          columns.map((col) => {
            const heading = col.querySelector('h4');
            return heading ? heading.textContent.trim() : '';
          })
        )
    ]);

    return { aboutUsHeadingTag, getInTouchHeadingTag, brandHeadingTag, columnOrder };
  }

  /**
   * Check whether one element appears after another in DOM order.
   * Used to verify layout ordering (e.g. copyright line follows the
   * pre-footer; address/phone/email appear in the correct sequence).
   * Resolves selectors to real elements via Playwright locators first, so
   * this works for any selector engine (CSS, :has-text, etc.), not just
   * selectors valid for the browser's native document.querySelector.
   * @param {string} laterSelector
   * @param {string} earlierSelector
   * @returns {Promise<boolean>}
   */
  async isElementAfter(laterSelector, earlierSelector) {
    // elementHandle() throws (rather than resolving to null) when no element
    // matches within the timeout, so a missing/typo'd selector must be caught
    // explicitly to return false instead of surfacing as an unhandled timeout.
    let laterHandle;
    let earlierHandle;
    try {
      laterHandle = await this.page.locator(laterSelector).first().elementHandle({ timeout: this.shortTimeout });
      earlierHandle = await this.page.locator(earlierSelector).first().elementHandle({ timeout: this.shortTimeout });
    } catch (err) {
      return false;
    }

    return await this.page.evaluate(
      ([laterEl, earlierEl]) =>
        !!(earlierEl.compareDocumentPosition(laterEl) & Node.DOCUMENT_POSITION_FOLLOWING),
      [laterHandle, earlierHandle]
    );
  }
}

module.exports = FooterPage;
