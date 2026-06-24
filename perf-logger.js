const fs = require('fs');
const path = require('path');

// Define the path to the performance log file
const reportsDir = path.join(__dirname, 'reports');
// Ensure the reports directory exists before opening the write stream — the
// reference relied on it being created elsewhere in its setup pipeline.
fs.mkdirSync(reportsDir, { recursive: true });
const logFilePath = path.join(reportsDir, 'performance-log.jsonl');

// Create a write stream in append mode
const logStream = fs.createWriteStream(logFilePath, { flags: 'a' });

/**
 * Function to log API performance data to JSONL file
 * @param {Object} options - Performance data to log
 * @param {string} options.method - HTTP method used (GET, POST, etc.)
 * @param {string} options.url - API endpoint URL
 * @param {number|string} options.statusCode - HTTP response status code
 * @param {number} options.responseTime - Request duration in milliseconds
 */
function logApiPerformance({ method, url, statusCode, responseTime }) {
  const entry = {
    timestamp: new Date().toISOString(),
    method,
    url,
    statusCode,
    responseTime,
  };
  // eslint-disable-next-line no-unused-expressions
  logStream && logStream.write(`${JSON.stringify(entry)}\n`);
}

module.exports = { logApiPerformance };
