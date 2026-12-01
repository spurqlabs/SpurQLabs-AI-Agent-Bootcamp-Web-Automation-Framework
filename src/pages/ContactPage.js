const BasePage = require('./BasePage');

class ContactPage extends BasePage {
  constructor(page) {
    super(page);
    // this.locators is auto-loaded from locators/ContactPage.json by BasePage
  }
}

module.exports = ContactPage;
