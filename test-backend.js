const http = require('http');

console.log('🧪 Testing Backend Endpoints...\n');

// Test 1: Health check
console.log('1️⃣  Testing /api/health');
http.get('http://localhost:4000/api/health', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log(`   Status: ${res.statusCode}`);
    console.log(`   Response: ${data}\n`);
  });
}).on('error', (err) => {
  console.log(`   ❌ ERROR: ${err.message}\n`);
});

// Test 2: Test upload endpoint
setTimeout(() => {
  console.log('2️⃣  Testing /api/alumni/test-upload');
  http.get('http://localhost:4000/api/alumni/test-upload', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log(`   Status: ${res.statusCode}`);
      console.log(`   Response: ${data}\n`);
    });
  }).on('error', (err) => {
    console.log(`   ❌ ERROR: ${err.message}\n`);
  });
}, 500);

// Test 3: Directory endpoint
setTimeout(() => {
  console.log('3️⃣  Testing /api/alumni/directory');
  http.get('http://localhost:4000/api/alumni/directory', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log(`   Status: ${res.statusCode}`);
      try {
        const parsed = JSON.parse(data);
        console.log(`   Response: ${JSON.stringify(parsed, null, 2).substring(0, 200)}...\n`);
      } catch (e) {
        console.log(`   Response: ${data.substring(0, 200)}\n`);
      }
    });
  }).on('error', (err) => {
    console.log(`   ❌ ERROR: ${err.message}\n`);
  });
}, 1000);

console.log('Waiting for responses...\n');
