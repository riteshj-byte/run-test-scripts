/** @type {import('jest').Config} */
//
// Mirrors the framework configuration of the Observability API suite:
//   - node test environment (API tests, no DOM)
//   - a setup file that wires up Pactum before tests run
//   - JUnit + HTML reporters written to ./reports
//
// Differences from the reference (the "complex" bits we dropped):
//   - testTimeout is a fixed value instead of LagUtil.getTestTimeout()
//   - no globalSetup / globalTeardown (those bootstrapped Redis/Kafka/samples)
//   - no custom reporter that pushes to internal services
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

module.exports = {
  setupFilesAfterEnv: ['./jest.setup.js'],
  displayName: {
    name: 'API TESTS',
    color: 'blue',
  },
  testTimeout: 120000,
  maxWorkers: process.env.PARALLEL_COUNT || '90%',
  workerIdleMemoryLimit: '512MB',
  forceExit: true,
  verbose: false,
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testPathIgnorePatterns: ['/node_modules/'],
  collectCoverage: false,
  reporters: [
    'default',
    [
      'jest-junit',
      {
        suiteName: 'BrowserStack API Demo',
        outputDirectory: 'reports',
        outputName: `report-${timestamp}.xml`,
        uniqueOutputName: 'false',
        classNameTemplate: '{classname}',
        titleTemplate: '{title}',
        ancestorSeparator: ' › ',
        usePathForSuiteName: 'true',
      },
    ],
    [
      'jest-html-reporters',
      {
        publicPath: 'reports/',
        filename: `jest_report-${timestamp}.html`,
        pageTitle: 'BrowserStack API Demo',
        expand: true,
        openReport: false,
        urlForTestFiles: '',
      },
    ],
  ],
};
