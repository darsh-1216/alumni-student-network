/**
 * ROLE AUTHENTICATION & PROTECTED ROUTE SUITE
 * Tests login for Admin, Alumni, Student & Protected API Access
 * Usage: node test-login-roles.js
 */

const API_BASE = 'http://127.0.0.1:4000/api';

const log = {
  info: (msg) => console.log(`\x1b[36mℹ\x1b[0m  ${msg}`),
  success: (msg) => console.log(`\x1b[32m✓\x1b[0m  ${msg}`),
  error: (msg) => console.error(`\x1b[31m✗\x1b[0m  ${msg}`),
  warn: (msg) => console.log(`\x1b[33m⚠\x1b[0m  ${msg}`)
};

const loginUser = async (email, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const runRoleTests = async () => {
  console.log(`\n\x1b[34m╔════════════════════════════════════════════════════════╗\x1b[0m`);
  console.log(`\x1b[34m║\x1b[0m  ROLE AUTHENTICATION & PROTECTED ROUTE SUITE          \x1b[34m║\x1b[0m`);
  console.log(`\x1b[34m╚════════════════════════════════════════════════════════╝\n\x1b[0m`);

  // 1. Admin Login
  log.info('1. Logging in as Admin (admin@aluverse.com)...');
  const adminRes = await loginUser('admin@aluverse.com', 'admin123');
  if (adminRes.status === 200 && adminRes.data.token) {
    log.success(`Admin Login Success! Role: ${adminRes.data.alumni?.role || 'admin'}`);
  } else {
    log.warn(`Admin Login failed (${adminRes.status}): ${adminRes.data.message}`);
  }

  // 2. Student Login
  log.info('2. Logging in as Student (student@aluverse.com)...');
  const studentRes = await loginUser('student@aluverse.com', 'student123');
  if (studentRes.status === 200 && studentRes.data.token) {
    log.success(`Student Login Success! Role: ${studentRes.data.alumni?.role || 'student'}`);
  } else {
    log.warn(`Student Login failed (${studentRes.status}): ${studentRes.data.message}`);
  }

  // 3. Alumni Login
  log.info('3. Logging in as Alumni (alumni@aluverse.com)...');
  const alumniRes = await loginUser('alumni@aluverse.com', 'alumni123');
  if (alumniRes.status === 200 && alumniRes.data.token) {
    log.success(`Alumni Login Success! Role: ${alumniRes.data.alumni?.role || 'alumni'}`);

    const token = alumniRes.data.token;
    // 4. Test GET /api/users with completed alumni profile
    log.info('4. Accessing protected /api/users endpoint with Alumni Token...');
    const usersRes = await fetch(`${API_BASE}/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const usersData = await usersRes.json();
    if (usersRes.status === 200) {
      log.success(`Successfully fetched ${Array.isArray(usersData) ? usersData.length : 0} users!`);
    } else {
      log.warn(`Users fetch failed (${usersRes.status}): ${usersData.message}`);
    }
  } else {
    log.warn(`Alumni Login failed (${alumniRes.status}): ${alumniRes.data.message}`);
  }

  console.log(`\n\x1b[34m═══════════════════════════════════════════════════════\x1b[0m\n`);
};

runRoleTests().catch(err => log.error(err.message));
