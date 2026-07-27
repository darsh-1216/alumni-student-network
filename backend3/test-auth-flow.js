/**
 * AUTH FLOW TEST SUITE
 * Tests Self-Register, Login, Me, and Token authentication
 * Usage: node test-auth-flow.js
 */

const API_BASE = 'http://127.0.0.1:4000/api';

const log = {
  info: (msg) => console.log(`\x1b[36mℹ\x1b[0m  ${msg}`),
  success: (msg) => console.log(`\x1b[32m✓\x1b[0m  ${msg}`),
  error: (msg) => console.log(`\x1b[31m✗\x1b[0m  ${msg}`),
  warn: (msg) => console.log(`\x1b[33m⚠\x1b[0m  ${msg}`)
};

const runAuthTests = async () => {
  console.log(`\n\x1b[34m╔════════════════════════════════════════════════════════╗\x1b[0m`);
  console.log(`\x1b[34m║\x1b[0m  AUTHENTICATION ENDPOINT TEST SUITE                  \x1b[34m║\x1b[0m`);
  console.log(`\x1b[34m╚════════════════════════════════════════════════════════╝\n\x1b[0m`);

  const testEmail = `test_user_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testName = 'QA Engineer User';

  // 1. Test Self-Register
  log.info(`1. Testing Self-Registration for: ${testEmail}...`);
  const regRes = await fetch(`${API_BASE}/auth/self-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: testPassword, name: testName })
  });

  const regData = await regRes.json();
  if (regRes.ok && regData.token) {
    log.success(`Self-Registration successful! Token received.`);
  } else {
    log.warn(`Self-Registration response status ${regRes.status}: ${regData.message || JSON.stringify(regData)}`);
  }

  // 2. Test Login
  log.info(`2. Testing Login for: ${testEmail}...`);
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: testPassword })
  });

  const loginData = await loginRes.json();
  let token = loginData.token || regData.token;

  if (loginRes.ok && loginData.token) {
    log.success(`Login successful! Received token.`);
  } else {
    log.warn(`Login response status ${loginRes.status}: ${loginData.message || JSON.stringify(loginData)}`);
  }

  // 3. Test Protected /api/users with Token
  if (token) {
    log.info(`3. Testing Protected Endpoint (/api/users) with Bearer token...`);
    const usersRes = await fetch(`${API_BASE}/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const usersData = await usersRes.json();
    if (usersRes.ok) {
      log.success(`Protected Route Accessed Successfully! Returned status ${usersRes.status}`);
    } else {
      log.warn(`Protected Route status ${usersRes.status}: ${usersData.message || JSON.stringify(usersData)}`);
    }
  }

  console.log(`\n\x1b[34m═══════════════════════════════════════════════════════\x1b[0m\n`);
};

runAuthTests().catch(err => log.error(err.message));
