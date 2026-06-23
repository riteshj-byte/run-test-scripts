const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

// NOTE: There is NO remote URL or capabilities object here on purpose.
// The BrowserStack SDK intercepts `new Builder()...build()` at runtime and
// redirects the session to BrowserStack using the platforms defined in
// browserstack.yml. Run locally (without the SDK wrapper) and this exact
// same code drives a local browser instead.

describe('BrowserStack demo store', function () {
  // Cloud sessions are slower than local — give Mocha room before it bails.
  this.timeout(120000);

  let driver;

  beforeEach(async function () {
    driver = await new Builder().forBrowser('chrome').build();
  });

  afterEach(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  it('loads the store and filters by vendor', async function () {
    await driver.get('https://www.bstackdemo.com/');

    // Wait for the product grid to render.
    await driver.wait(until.elementLocated(By.className('shelf-item')), 30000);

    // Filter to Apple devices using the left-hand vendor checkbox.
    const appleFilter = await driver.findElement(
      By.xpath("//span[text()='Apple']")
    );
    await appleFilter.click();

    // After filtering, at least one product should still be visible.
    await driver.wait(until.elementLocated(By.className('shelf-item')), 30000);
    const items = await driver.findElements(By.className('shelf-item'));
    assert.ok(items.length > 0, 'Expected at least one Apple product');

    const title = await driver.getTitle();
    assert.strictEqual(title, 'StackDemo');
  });
});
