# BrowserStack SDK — Jest + Pactum API tests + GitHub Actions

An API test suite built with **Jest** (framework), **JavaScript + Babel** (language)
and **Pactum** (API test type), reporting to
[BrowserStack Test Observability](https://www.browserstack.com/docs/test-observability)
via the **BrowserStack Node SDK**, wired to run in **GitHub Actions**.

The framework, language, test type and configuration are taken from the internal
Observability API automation suite. The heavy operational machinery of that suite
— encrypted configs, a `preinstall` git-hook installer, Redis/Kafka setup, a custom
test-runner, the priority-annotation Babel plugin and the `bstackautomation-helpers`
dependency — has been **intentionally left out** so this runs with no secrets and a
plain `npm install`.

## What's here

| File | Purpose |
|------|---------|
| `jest.config.js` | Jest framework config — node env, setup file, JUnit + HTML reporters. |
| `babel.config.js` | `@babel/preset-env` so Jest runs modern JS. |
| `jest.setup.js` | Per-worker bootstrap — picks a config by `PROFILE`, points Pactum at its base URL. |
| `configs/default.js` | Plain (un-encrypted) per-environment config — base URL, timeout. |
| `patchPactum.js` / `perf-logger.js` | Pactum `spec()` wrapper that times each request into `reports/`. |
| `src/__tests__/api.test.js` | The actual API tests (Pactum specs). |
| `browserstack.yml` | Test Observability config — no browser matrix (these are API tests). |
| `.github/workflows/browserstack.yml` | CI pipeline that installs deps and runs the suite. |

## How it works

Tests use Pactum's `spec()` (via `patchPactum`) to fire HTTP requests and assert on
status/body. `jest.setup.js` sets the base URL from the config selected by `PROFILE`
(default `default`, which targets the public `jsonplaceholder.typicode.com` API).

Running through the SDK — `browserstack-node-sdk jest` — pushes the results to
Test Observability for dashboards, history and flaky-test detection. Plain `jest`
runs the exact same tests locally with no BrowserStack account needed.

## Run locally

```bash
npm install
npm test            # plain Jest — no BrowserStack account required
```

Reports land in `reports/` (JUnit XML + HTML + a perf JSONL).

### Pick a different environment

Add `configs/<name>.js` exporting `API_BASE_URL` (and optionally `API_TIMEOUT`),
then:

```bash
PROFILE=<name> npm test
```

## Push results to Test Observability

```bash
export BROWSERSTACK_USERNAME="your-username"
export BROWSERSTACK_ACCESS_KEY="your-access-key"
npm run bs:test
```

## Run in GitHub Actions

1. Push this repo to GitHub.
2. Add two repository secrets under **Settings → Secrets and variables → Actions**:
   - `BROWSERSTACK_USERNAME`
   - `BROWSERSTACK_ACCESS_KEY`
3. The workflow runs on pushes/PRs to `main`, or trigger it manually from the
   **Actions** tab. It runs `npm run bs:test`.
