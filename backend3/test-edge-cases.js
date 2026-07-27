/**
 * COMPREHENSIVE BACKEND QA & SECURITY TEST SUITE
 * Tests Auth Edge Cases, RBAC, Validation, Error Handling, and Endpoint Robustness
 * Usage: node test-edge-cases.js
 */

const API_BASE = 'http://127.0.0.1:4000/api';

const log = {
  section: (title) => console.log(`\n\x1b[36m\x1b[1m▶ ${title}\x1b[0m`),
  pass: (testName, detail = '') => console.log(`  \x1b[32m✓\x1b[0m ${testName} ${detail ? `\x1b[90m(${detail})\x1b[0m` : ''}`),
  fail: (testName, reason) => console.log(`  \x1b[31m✗\x1b[0m ${testName} - \x1b[31m${reason}\x1b[0m`),
  info: (msg) => console.log(`  \x1b[33mℹ\x1b[0m ${msg}`)
};

let passed = 0;
let failed = 0;

const assertStatus = (testName, response, expectedStatus, detail = '') => {
  if (response.status === expectedStatus) {
    log.pass(testName, `Status: ${response.status} ${detail}`);
    passed++;
  } else {
    log.fail(testName, `Expected ${expectedStatus}, got ${response.status} (${detail})`);
    failed++;
  }
};

const runEdgeCaseSuite = async () => {
  console.log(`\x1b[34m╔════════════════════════════════════════════════════════╗\x1b[0m`);
  console.log(`\x1b[34m║\x1b[0m  COMPREHENSIVE BACKEND QA & SECURITY TEST SUITE       \x1b[34m║\x1b[0m`);
  console.log(`\x1b[34m╚════════════════════════════════════════════════════════╝\x1b[0m`);

  // SECTION 1: AUTHENTICATION EDGE CASES
  log.section('1. Authentication Edge Cases & Validation');

  // 1.1 Invalid Password Login
  const invPassRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@aluverse.com', password: 'WrongPassword999!' })
  });
  assertStatus('Reject Invalid Password Login', invPassRes, 401, 'Invalid credentials error');

  // 1.2 Non-Existent User Login
  const nonExistRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ghost_user_99999@aluverse.com', password: 'password123' })
  });
  assertStatus('Reject Non-Existent User Login', nonExistRes, 401, 'User not found error');

  // 1.3 Empty Login Payload
  const emptyLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assertStatus('Reject Empty Login Request', emptyLoginRes, 400, 'Missing email/password validation');

  // 1.4 Short Password Self-Registration
  const shortPassRes = await fetch(`${API_BASE}/auth/self-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'shortpass@example.com', password: '123', name: 'Short Pass User' })
  });
  assertStatus('Reject Short Password (<6 chars)', shortPassRes, 400, 'Password length validation');

  // 1.5 Duplicate Email Registration
  const dupEmail = `dup_test_${Date.now()}@example.com`;
  await fetch(`${API_BASE}/auth/self-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: dupEmail, password: 'Password123!', name: 'Original User' })
  });

  const dupRes = await fetch(`${API_BASE}/auth/self-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: dupEmail, password: 'Password123!', name: 'Duplicate User' })
  });
  assertStatus('Reject Duplicate Email Registration', dupRes, 400, 'Duplicate email error');

  // SECTION 2: AUTHORIZATION & PROTECTED ROUTES
  log.section('2. Authorization & Token Verification');

  // 2.1 Protected Route Without Token
  const noTokenRes = await fetch(`${API_BASE}/users/me`);
  assertStatus('Reject Request Without Authorization Header', noTokenRes, 401, 'No token provided');

  // 2.2 Protected Route With Malformed Token
  const badTokenRes = await fetch(`${API_BASE}/users/me`, {
    headers: { 'Authorization': 'Bearer invalid_garbage_token_123' }
  });
  assertStatus('Reject Request With Malformed Token', badTokenRes, 401, 'Invalid token error');

  // 2.3 Student Accessing Admin Route
  const studentLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@aluverse.com', password: 'student123' })
  });
  const studentData = await studentLoginRes.json();
  const studentToken = studentData.token;

  if (studentToken) {
    const adminRouteRes = await fetch(`${API_BASE}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assertStatus('Reject Non-Admin Access to Admin Dashboard', adminRouteRes, 403, 'RBAC Role Access Guard');
  } else {
    log.fail('Student Login Token Fetch', 'Unable to retrieve student token for RBAC test');
  }

  // SECTION 3: CRUD & FEATURE API VERIFICATION
  log.section('3. Core Feature API Verification');

  // 3.1 Fetch Alumni Directory
  const directoryRes = await fetch(`${API_BASE}/alumni/directory`);
  assertStatus('Fetch Alumni Directory (/api/alumni/directory)', directoryRes, 200);

  // 3.2 Fetch Events
  const eventsRes = await fetch(`${API_BASE}/events`);
  assertStatus('Fetch Events List (/api/events)', eventsRes, 200);

  // 3.3 Fetch Opportunities
  const oppsRes = await fetch(`${API_BASE}/opportunities`);
  assertStatus('Fetch Opportunities List (/api/opportunities)', oppsRes, 200);

  // 3.4 Fetch Challenges
  const challengesRes = await fetch(`${API_BASE}/challenges`);
  assertStatus('Fetch Challenges List (/api/challenges)', challengesRes, 200);

  // 3.5 Fetch Startups
  const startupsRes = await fetch(`${API_BASE}/startups`);
  assertStatus('Fetch Startups List (/api/startups)', startupsRes, 200);

  // 3.6 Fetch Social Feed Posts
  const postsRes = await fetch(`${API_BASE}/posts`);
  assertStatus('Fetch Social Posts Feed (/api/posts)', postsRes, 200);

  // 3.7 Invalid 404 Route
  const notFoundRes = await fetch(`${API_BASE}/invalid_route_xyz`);
  assertStatus('Return 404 for Non-Existent API Route', notFoundRes, 404, '404 Handler');

  // SECTION 4: POST CREATION & INTERACTION (WITH AUTH)
  log.section('4. Authenticated Post Creation & CRUD');

  if (studentToken) {
    const createPostRes = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        text: `Automated QA Test Post ${Date.now()}`,
        postType: 'update'
      })
    });
    assertStatus('Create Post via Authenticated API', createPostRes, 201, 'Post Creation');

    const createdPost = await createPostRes.json().catch(() => ({}));
    if (createdPost._id) {
      // Test Like Post
      const likeRes = await fetch(`${API_BASE}/posts/${createdPost._id}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${studentToken}` }
      });
      assertStatus('Like Created Post', likeRes, 200, 'Post Like Operation');
    }
  }

  // SUMMARY
  console.log(`\n\x1b[34m═══════════════════════════════════════════════════════\x1b[0m`);
  console.log(`\x1b[32mPassed: ${passed}\x1b[0m | \x1b[31mFailed: ${failed}\x1b[0m\n`);
};

runEdgeCaseSuite().catch(err => log.fail('Runner Exception', err.message));
