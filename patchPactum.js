// patchPactum.js
//
// Pactum's `spec()` is the unit of an API test. This wrapper transparently
// times every spec and appends a perf record to reports/performance-log.jsonl,
// so test files keep using `spec()` exactly as they would with vanilla Pactum.
// Copied verbatim from the reference suite — it depends only on Pactum and the
// self-contained perf-logger, so it carries none of the heavy machinery.
const { spec: originalSpec } = require('pactum');
const { logApiPerformance } = require('./perf-logger');

/**
 * Helper function to extract request and response info and log it
 * @param {Object} specInstance - The PactumJS spec instance
 * @param {Object|null} response - The response object
 * @param {number|null} startTime - Request start time in milliseconds
 */
function logRequest(specInstance, response = null, startTime = null) {
  // Try to retrieve the request info (works whether it's stored as "request" or "_request")
  // eslint-disable-next-line no-underscore-dangle
  const req = specInstance.request || specInstance._request || {};

  if (!req.method || !req.path) {
    // eslint-disable-next-line no-console
    console.warn('[PerfMonitor] Cannot log incomplete request.');
    return;
  }

  // eslint-disable-next-line no-underscore-dangle
  const res = response || specInstance._response;
  const endTime = Date.now();
  // eslint-disable-next-line no-unsafe-optional-chaining
  const responseTime = startTime
    ? endTime - startTime
    : res?.timingPhases?.total || res?.duration || 0;
  logApiPerformance({
    method: req.method,
    url: req.url,
    statusCode:
      // eslint-disable-next-line no-underscore-dangle
      res?.statusCode || (specInstance._response && specInstance._response.statusCode) || 'N/A',
    responseTime,
  });
}

/**
 * Wraps a PactumJS spec instance with performance logging
 * @param {Object} specInstance - The PactumJS spec instance to wrap
 * @returns {Object} - The wrapped spec instance
 */
function wrapSpecWithLogging(specInstance) {
  const originalEnd = specInstance.end;
  const originalToss = specInstance.toss;

  const startTime = Date.now(); // Start the timer when the spec is created

  // Patch .end() – when .end() is called, log the request data
  // eslint-disable-next-line func-names
  specInstance.end = async function (...args) {
    const result = await originalEnd.apply(this, args);
    logRequest(this, result, startTime);
    return result;
  };

  // Patch .toss() – similar approach as .end()
  // eslint-disable-next-line func-names
  specInstance.toss = async function (...args) {
    const result = await originalToss.apply(this, args);
    logRequest(this, result, startTime);
    return result;
  };

  return specInstance;
}

/**
 * Patched version of PactumJS spec function with performance logging
 * @param  {...any} args - Arguments for original spec function
 * @returns {Object} - Wrapped spec instance
 */
function spec(...args) {
  const s = originalSpec(...args);
  return wrapSpecWithLogging(s);
}

module.exports = { spec };
