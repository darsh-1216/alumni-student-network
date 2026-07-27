/**
 * API DIAGNOSTIC & TEST SUITE
 * Tests backend endpoints end-to-end using native fetch
 * Usage: node test-api.js
 */

const API_BASE = 'http://127.0.0.1:4000/api';

const tests = [
  { name: 'Health Check', method: 'GET', url: 'http://127.0.0.1:4000/health' },
  { name: 'List All Users', method: 'GET', url: `${API_BASE}/users` },
  { name: 'List Alumni', method: 'GET', url: `${API_BASE}/alumni` },
  { name: 'List Opportunities', method: 'GET', url: `${API_BASE}/opportunities` },
  { name: 'List Challenges', method: 'GET', url: `${API_BASE}/challenges` },
  { name: 'List Events', method: 'GET', url: `${API_BASE}/events` },
  { name: 'List Startups', method: 'GET', url: `${API_BASE}/startups` },
  { name: 'List Posts', method: 'GET', url: `${API_BASE}/posts` }
];

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset}  ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset}  ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset}  ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset}  ${msg}`)
};

const testEndpoint = async (test) => {
  const { name, method, url } = test;
  try {
    const startTime = Date.now();
    const response = await fetch(url, { method });
    const duration = Date.now() - startTime;
    const data = await response.json().catch(() => ({}));
    
    if (response.ok) {
      const itemCount = Array.isArray(data) ? data.length : 
                       (data?.data?.length || (Array.isArray(data?.posts) ? data.posts.length : 0));
      log.success(`${name} (${response.status}) ${itemCount > 0 ? `- ${itemCount} items` : ''} [${duration}ms]`);
      return { success: true, status: response.status, data };
    } else {
      log.warn(`${name} (${response.status}) - ${data.message || response.statusText} [${duration}ms]`);
      return { success: false, status: response.status, message: data.message };
    }
  } catch (error) {
    log.error(`${name} - ${error.message}`);
    return { success: false, error: error.message };
  }
};

const runTests = async () => {
  console.log(`\n${colors.blue}╔════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.blue}║${colors.reset}  API ENDPOINT DIAGNOSTIC TEST SUITE                 ${colors.blue}║${colors.reset}`);
  console.log(`${colors.blue}╚════════════════════════════════════════════════════════╝\n${colors.reset}`);
  
  log.info(`Testing ${tests.length} endpoints...`);
  console.log();
  
  let successCount = 0;
  let failureCount = 0;
  
  for (const test of tests) {
    const result = await testEndpoint(test);
    if (result.success) successCount++;
    else failureCount++;
  }
  
  console.log(`\n${colors.blue}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}Successful: ${successCount}${colors.reset} | ${colors.red}Failed: ${failureCount}${colors.reset}\n`);
};

runTests();
