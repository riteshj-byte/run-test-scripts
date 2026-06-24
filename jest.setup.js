const { beforeAll } = require('@jest/globals');
const { settings, request } = require('pactum');

// ---------------------------------------------------------------------------
// Per-worker test bootstrap (mirrors the reference suite's jest.setup.js)
// ---------------------------------------------------------------------------
//
// The reference suite loaded an AES-encrypted, env-selected config here
// (`./configs/${process.env.PROFILE}.js`) after a decrypt step, then wired up
// a custom reporter, a priority filter, skip overrides and canary routing.
//
// We keep only the parts that define the *framework*: pick a plain config by
// PROFILE (default: "default"), point Pactum at its base URL, and route
// Pactum's internal logging through the console.
const PROFILE = process.env.PROFILE || 'default';

// Expose config the same way the reference does (global `browser.globals`) so
// test files can read shared values without importing the config everywhere.
global.browser = global.browser || {};
// eslint-disable-next-line import/no-dynamic-require, global-require
browser.globals = require(`./configs/${PROFILE}.js`);

const obsLogger = {
  // eslint-disable-next-line no-console
  debug: (m) => console.debug(m),
  // eslint-disable-next-line no-console
  info: (m) => console.info(m),
  // eslint-disable-next-line no-console
  warn: (m) => console.warn(m),
  // eslint-disable-next-line no-console
  error: (m) => console.error(m),
};

beforeAll(async () => {
  settings.setLogger(obsLogger);
  request.setBaseUrl(browser.globals.API_BASE_URL);
  request.setDefaultTimeout(browser.globals.API_TIMEOUT || 30000);
});
