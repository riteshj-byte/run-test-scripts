// Plain, per-environment config — the framework picks one by PROFILE
// (e.g. PROFILE=staging loads configs/staging.js). In the reference suite
// these files were AES-encrypted and decrypted at runtime with an
// ENCRYPTION_PASSWORD from Vault; here they are plain JS so the suite runs
// with no secrets and no decrypt step.
module.exports = {
  // jsonplaceholder is a free, public, no-auth REST API — ideal for a demo
  // that should run out of the box both locally and on BrowserStack.
  API_BASE_URL: 'https://jsonplaceholder.typicode.com',
  API_TIMEOUT: 30000,
};
