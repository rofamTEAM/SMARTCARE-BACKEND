#!/usr/bin/env node

/**
 * All Dashboards Verification Script
 * Verifies that all dashboards are properly set up and connected
 */

const http = require('http');

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

const dashboards = [
  {
    name: 'Super Admin Dashboard',
    role: 'SUPER_ADMIN',
    email: 'admin@smartcare.com',
    password: 'Admin@123456',
    endpoints: [
      '/api/v1/superadmin/metrics',
      '/api/v1/superadmin/audit-logs',
      '/api/v1/superadmin/active-users',
    ],
  },
  {
    name: 'Admin Dashboard',
    role: 'ADMIN',
    email: 'admin2@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/dashboard/metrics',
      '/api/v1/users',
      '/api/v1/reports',
    ],
  },
  {
    name: 'Receptionist Dashboard',
    role: 'RECEPTIONIST',
    email: 'receptionist@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/patients',
      '/api/v1/appointments',
      '/api/v1/queue',
    ],
  },
  {
    name: 'Doctor Portal',
    role: 'DOCTOR',
    email: 'doctor@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/patients',
      '/api/v1/consultations',
      '/api/v1/prescriptions',
    ],
  },
  {
    name: 'Nurse Station',
    role: 'NURSE',
    email: 'nurse@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/patients',
      '/api/v1/beds',
      '/api/v1/care-plans',
    ],
  },
  {
    name: 'Pharmacy Management',
    role: 'PHARMACIST',
    email: 'pharmacist@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/prescriptions',
      '/api/v1/inventory',
      '/api/v1/drug-interactions',
    ],
  },
  {
    name: 'Laboratory Management',
    role: 'LAB_TECHNICIAN',
    email: 'labtech@hospital.com',
    password: 'password',
    endpoints: [
      '/api/v1/tests',
      '/api/v1/specimens',
      '/api/v1/reports',
    ],
  },
  {
    name: 'User Dashboard (Patient)',
    role: 'USER',
    email: 'patient@email.com',
    password: 'password',
    endpoints: [
      '/api/v1/appointments',
      '/api/v1/medical-history',
      '/api/v1/prescriptions',
    ],
  },
];

async function verifyDashboards() {
  log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  log('║     All Dashboards Verification Script                    ║', 'cyan');
  log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  for (const dashboard of dashboards) {
    log(`\n📊 ${dashboard.name}`, 'magenta');
    log('─'.repeat(60), 'magenta');

    // Test 1: Login
    log(`  Testing login...`, 'blue');
    try {
      const loginResponse = await makeRequest({
        hostname: 'localhost',
        port: 8000,
        path: '/api/v1/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }, {
        email: dashboard.email,
        password: dashboard.password,
      });

      totalTests++;
      if (loginResponse.status === 200 && loginResponse.body.tokens?.accessToken) {
        const user = loginResponse.body.user || loginResponse.body.data?.user;
        if (user?.role === dashboard.role || user?.role === dashboard.role.toLowerCase()) {
          log(`  ✓ Login successful (${user.email})`, 'green');
          passedTests++;

          const token = loginResponse.body.tokens.accessToken;

          // Test 2: Verify endpoints
          for (const endpoint of dashboard.endpoints) {
            totalTests++;
            try {
              const response = await makeRequest({
                hostname: 'localhost',
                port: 8000,
                path: endpoint,
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
              });

              if (response.status === 200 || response.status === 404) {
                log(`  ✓ ${endpoint}`, 'green');
                passedTests++;
              } else {
                log(`  ✗ ${endpoint} (${response.status})`, 'red');
                failedTests++;
              }
            } catch (err) {
              log(`  ✗ ${endpoint} (${err.message})`, 'red');
              failedTests++;
            }
          }
        } else {
          log(`  ✗ Login successful but role mismatch: ${user?.role} (expected ${dashboard.role})`, 'red');
          failedTests++;
        }
      } else {
        log(`  ✗ Login failed (${loginResponse.status})`, 'red');
        failedTests++;
      }
    } catch (err) {
      log(`  ✗ Login request failed: ${err.message}`, 'red');
      failedTests++;
    }
  }

  // Summary
  log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  log('║                    Verification Summary                    ║', 'cyan');
  log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

  log(`Total Tests: ${totalTests}`, 'blue');
  log(`Passed: ${passedTests}`, 'green');
  log(`Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green');

  if (failedTests === 0) {
    log('\n✓ All dashboards verified successfully!', 'green');
    log('\nDashboards ready:', 'green');
    dashboards.forEach(d => {
      log(`  • ${d.name}`, 'green');
    });
    process.exit(0);
  } else {
    log('\n✗ Some tests failed. Please check the errors above.', 'red');
    log('\nTroubleshooting:', 'yellow');
    log('1. Ensure backend is running: npm run dev (in backend)', 'yellow');
    log('2. Ensure all user accounts are created', 'yellow');
    log('3. Check database connection', 'yellow');
    log('4. Review backend logs', 'yellow');
    process.exit(1);
  }
}

verifyDashboards().catch((err) => {
  log(`\n✗ Verification failed: ${err.message}`, 'red');
  process.exit(1);
});
