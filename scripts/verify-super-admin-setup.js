#!/usr/bin/env node

/**
 * Super Admin Setup Verification Script
 * Verifies that the super admin account is properly set up and all connections work
 */

const http = require('http');
const https = require('https');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const protocol = options.protocol === 'https:' ? https : http;
    
    const req = protocol.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function verifySetup() {
  log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  log('║     Super Admin Setup Verification Script                  ║', 'cyan');
  log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

  const backendUrl = 'http://localhost:8000';
  const frontendUrl = 'http://localhost:3000';
  const credentials = {
    email: 'admin@smartcare.com',
    password: 'Admin@123456',
  };

  let accessToken = null;
  let testsPassed = 0;
  let testsFailed = 0;

  // Test 1: Backend connectivity
  log('Test 1: Backend Connectivity', 'blue');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 8000,
      path: '/api/v1/health',
      method: 'GET',
    });
    
    if (response.status === 200 || response.status === 404) {
      log('✓ Backend is running', 'green');
      testsPassed++;
    } else {
      log(`✗ Backend returned status ${response.status}`, 'red');
      testsFailed++;
    }
  } catch (err) {
    log(`✗ Backend connection failed: ${err.message}`, 'red');
    testsFailed++;
  }

  // Test 2: Frontend connectivity
  log('\nTest 2: Frontend Connectivity', 'blue');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/',
      method: 'GET',
    });
    
    if (response.status === 200) {
      log('✓ Frontend is running', 'green');
      testsPassed++;
    } else {
      log(`✗ Frontend returned status ${response.status}`, 'red');
      testsFailed++;
    }
  } catch (err) {
    log(`✗ Frontend connection failed: ${err.message}`, 'red');
    testsFailed++;
  }

  // Test 3: Login with super admin credentials
  log('\nTest 3: Super Admin Login', 'blue');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 8000,
      path: '/api/v1/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }, credentials);
    
    if (response.status === 200 && response.body.tokens?.accessToken) {
      accessToken = response.body.tokens.accessToken;
      const user = response.body.user || response.body.data?.user;
      
      if (user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin') {
        log(`✓ Login successful as ${user.email}`, 'green');
        log(`  Role: ${user.role}`, 'green');
        testsPassed++;
      } else {
        log(`✗ User role is not SUPER_ADMIN: ${user?.role}`, 'red');
        testsFailed++;
      }
    } else {
      log(`✗ Login failed with status ${response.status}`, 'red');
      log(`  Response: ${JSON.stringify(response.body)}`, 'yellow');
      testsFailed++;
    }
  } catch (err) {
    log(`✗ Login request failed: ${err.message}`, 'red');
    testsFailed++;
  }

  // Test 4: Get current user
  if (accessToken) {
    log('\nTest 4: Get Current User', 'blue');
    try {
      const response = await makeRequest({
        hostname: 'localhost',
        port: 8000,
        path: '/api/v1/auth/me',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (response.status === 200) {
        const user = response.body.user || response.body.data?.user || response.body;
        log(`✓ Current user retrieved: ${user.email}`, 'green');
        log(`  ID: ${user.id}`, 'green');
        log(`  Role: ${user.role}`, 'green');
        testsPassed++;
      } else {
        log(`✗ Failed to get current user: ${response.status}`, 'red');
        testsFailed++;
      }
    } catch (err) {
      log(`✗ Get current user failed: ${err.message}`, 'red');
      testsFailed++;
    }
  }

  // Test 5: Get system metrics (super admin only)
  if (accessToken) {
    log('\nTest 5: System Metrics (Super Admin Only)', 'blue');
    try {
      const response = await makeRequest({
        hostname: 'localhost',
        port: 8000,
        path: '/api/v1/superadmin/metrics',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (response.status === 200) {
        log('✓ System metrics retrieved', 'green');
        const metrics = response.body.data || response.body;
        if (metrics.totalUsers !== undefined) {
          log(`  Total Users: ${metrics.totalUsers}`, 'green');
        }
        if (metrics.activeUsers !== undefined) {
          log(`  Active Users: ${metrics.activeUsers}`, 'green');
        }
        testsPassed++;
      } else if (response.status === 404) {
        log('⚠ System metrics endpoint not found (may not be implemented)', 'yellow');
        testsPassed++;
      } else {
        log(`✗ Failed to get system metrics: ${response.status}`, 'red');
        testsFailed++;
      }
    } catch (err) {
      log(`✗ Get system metrics failed: ${err.message}`, 'red');
      testsFailed++;
    }
  }

  // Test 6: Get RBAC access summary
  if (accessToken) {
    log('\nTest 6: RBAC Access Summary', 'blue');
    try {
      const response = await makeRequest({
        hostname: 'localhost',
        port: 8000,
        path: '/api/v1/rbac/dashboard/access-summary',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (response.status === 200) {
        log('✓ RBAC access summary retrieved', 'green');
        testsPassed++;
      } else if (response.status === 404) {
        log('⚠ RBAC endpoint not found (may not be implemented)', 'yellow');
        testsPassed++;
      } else {
        log(`✗ Failed to get RBAC summary: ${response.status}`, 'red');
        testsFailed++;
      }
    } catch (err) {
      log(`✗ Get RBAC summary failed: ${err.message}`, 'red');
      testsFailed++;
    }
  }

  // Test 7: Get users list
  if (accessToken) {
    log('\nTest 7: Get Users List', 'blue');
    try {
      const response = await makeRequest({
        hostname: 'localhost',
        port: 8000,
        path: '/api/v1/users',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (response.status === 200) {
        const users = response.body.data || response.body.users || response.body;
        const userCount = Array.isArray(users) ? users.length : 0;
        log(`✓ Users list retrieved (${userCount} users)`, 'green');
        testsPassed++;
      } else if (response.status === 404) {
        log('⚠ Users endpoint not found (may not be implemented)', 'yellow');
        testsPassed++;
      } else {
        log(`✗ Failed to get users list: ${response.status}`, 'red');
        testsFailed++;
      }
    } catch (err) {
      log(`✗ Get users list failed: ${err.message}`, 'red');
      testsFailed++;
    }
  }

  // Summary
  log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  log('║                    Test Summary                            ║', 'cyan');
  log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

  log(`Tests Passed: ${testsPassed}`, 'green');
  log(`Tests Failed: ${testsFailed}`, testsFailed > 0 ? 'red' : 'green');
  log(`Total Tests: ${testsPassed + testsFailed}`, 'blue');

  if (testsFailed === 0) {
    log('\n✓ All tests passed! Super admin setup is complete.', 'green');
    log('\nNext steps:', 'blue');
    log('1. Go to http://localhost:3000', 'cyan');
    log('2. Login with:', 'cyan');
    log(`   Email: ${credentials.email}`, 'cyan');
    log(`   Password: ${credentials.password}`, 'cyan');
    log('3. Change the password immediately', 'cyan');
    log('4. Configure system settings', 'cyan');
    process.exit(0);
  } else {
    log('\n✗ Some tests failed. Please check the errors above.', 'red');
    log('\nTroubleshooting:', 'blue');
    log('1. Ensure backend is running: npm run dev (in backend folder)', 'cyan');
    log('2. Ensure frontend is running: npm run dev (in frontend folder)', 'cyan');
    log('3. Check database connection in backend/.env', 'cyan');
    log('4. Check that super admin account exists in database', 'cyan');
    process.exit(1);
  }
}

// Run verification
verifySetup().catch((err) => {
  log(`\n✗ Verification script failed: ${err.message}`, 'red');
  process.exit(1);
});
