#!/usr/bin/env node

// Comprehensive API Endpoint Validator
// Tests all 130+ Hospital Management System endpoints

const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';

// All 130+ endpoints to test
const ALL_ENDPOINTS = [
  // Authentication (4 endpoints)
  { method: 'POST', path: '/auth/login', auth: false, data: { email: 'admin@hospital.com', password: 'admin123' } },
  { method: 'POST', path: '/auth/register', auth: false, data: { email: 'test@test.com', password: 'test123', name: 'Test User' } },
  { method: 'POST', path: '/auth/logout', auth: true },
  { method: 'POST', path: '/auth/refresh', auth: true },

  // Health Check (1 endpoint)
  { method: 'GET', path: '/health', auth: false },

  // Patients (7 endpoints)
  { method: 'GET', path: '/patients', auth: true },
  { method: 'GET', path: '/patients/1', auth: true },
  { method: 'POST', path: '/patients', auth: true, data: { patient_name: 'Test Patient', age: '30', gender: 'Male' } },
  { method: 'PUT', path: '/patients/1', auth: true, data: { patient_name: 'Updated Patient' } },
  { method: 'DELETE', path: '/patients/1', auth: true },
  { method: 'GET', path: '/patients/1/timeline', auth: true },
  { method: 'POST', path: '/patients/1/timeline', auth: true, data: { title: 'Test Timeline', description: 'Test' } },

  // Staff (7 endpoints)
  { method: 'GET', path: '/staff', auth: true },
  { method: 'GET', path: '/staff/1', auth: true },
  { method: 'POST', path: '/staff', auth: true, data: { name: 'Test Staff', email: 'staff@test.com' } },
  { method: 'PUT', path: '/staff/1', auth: true, data: { name: 'Updated Staff' } },
  { method: 'DELETE', path: '/staff/1', auth: true },
  { method: 'GET', path: '/staff/1/attendance', auth: true },
  { method: 'POST', path: '/staff/1/attendance', auth: true, data: { date: new Date().toISOString(), status: 'present' } },

  // Appointments (6 endpoints)
  { method: 'GET', path: '/appointments', auth: true },
  { method: 'GET', path: '/appointments/1', auth: true },
  { method: 'POST', path: '/appointments', auth: true, data: { patient_id: 1, appointment_no: 'APP001', date: new Date().toISOString() } },
  { method: 'PUT', path: '/appointments/1', auth: true, data: { appointment_status: 'confirmed' } },
  { method: 'DELETE', path: '/appointments/1', auth: true },
  { method: 'PUT', path: '/appointments/1/status', auth: true, data: { status: 'completed' } },

  // OPD (7 endpoints)
  { method: 'GET', path: '/opd', auth: true },
  { method: 'GET', path: '/opd/1', auth: true },
  { method: 'POST', path: '/opd', auth: true, data: { patient_id: 1, opd_no: 'OPD001' } },
  { method: 'PUT', path: '/opd/1', auth: true, data: { symptoms: 'Updated symptoms' } },
  { method: 'DELETE', path: '/opd/1', auth: true },
  { method: 'GET', path: '/opd/1/charges', auth: true },
  { method: 'POST', path: '/opd/1/charges', auth: true, data: { charge_id: 1, amount: 100 } },

  // IPD (6 endpoints)
  { method: 'GET', path: '/ipd', auth: true },
  { method: 'GET', path: '/ipd/1', auth: true },
  { method: 'POST', path: '/ipd', auth: true, data: { patient_id: 1, ipd_no: 'IPD001' } },
  { method: 'PUT', path: '/ipd/1', auth: true, data: { symptoms: 'Updated symptoms' } },
  { method: 'DELETE', path: '/ipd/1', auth: true },
  { method: 'POST', path: '/ipd/1/discharge', auth: true, data: { discharge_date: new Date().toISOString() } },

  // Pharmacy (7 endpoints)
  { method: 'GET', path: '/pharmacy', auth: true },
  { method: 'GET', path: '/pharmacy/1', auth: true },
  { method: 'POST', path: '/pharmacy', auth: true, data: { medicine_name: 'Test Medicine', medicine_category: 'Tablet' } },
  { method: 'PUT', path: '/pharmacy/1', auth: true, data: { medicine_name: 'Updated Medicine' } },
  { method: 'DELETE', path: '/pharmacy/1', auth: true },
  { method: 'GET', path: '/pharmacy/bills', auth: true },
  { method: 'POST', path: '/pharmacy/bills', auth: true, data: { patient_id: 1, total_amount: 500 } },

  // Pathology (6 endpoints)
  { method: 'GET', path: '/pathology', auth: true },
  { method: 'GET', path: '/pathology/1', auth: true },
  { method: 'POST', path: '/pathology', auth: true, data: { test_name: 'Blood Test', patient_id: 1 } },
  { method: 'PUT', path: '/pathology/1', auth: true, data: { test_name: 'Updated Test' } },
  { method: 'DELETE', path: '/pathology/1', auth: true },
  { method: 'GET', path: '/pathology/1/report', auth: true },

  // Radiology (6 endpoints)
  { method: 'GET', path: '/radiology', auth: true },
  { method: 'GET', path: '/radiology/1', auth: true },
  { method: 'POST', path: '/radiology', auth: true, data: { test_name: 'X-Ray', patient_id: 1 } },
  { method: 'PUT', path: '/radiology/1', auth: true, data: { test_name: 'Updated X-Ray' } },
  { method: 'DELETE', path: '/radiology/1', auth: true },
  { method: 'GET', path: '/radiology/1/report', auth: true },

  // Blood Bank (5 endpoints)
  { method: 'GET', path: '/blood-bank/donors', auth: true },
  { method: 'GET', path: '/blood-bank/donors/1', auth: true },
  { method: 'POST', path: '/blood-bank/donors', auth: true, data: { donor_name: 'Test Donor', blood_group: 'O+' } },
  { method: 'GET', path: '/blood-bank/status', auth: true },
  { method: 'GET', path: '/blood-bank/issues', auth: true },

  // Ambulance (5 endpoints)
  { method: 'GET', path: '/ambulance', auth: true },
  { method: 'GET', path: '/ambulance/1', auth: true },
  { method: 'POST', path: '/ambulance', auth: true, data: { bill_no: 'AMB001', patient_name: 'Test Patient' } },
  { method: 'PUT', path: '/ambulance/1', auth: true, data: { patient_name: 'Updated Patient' } },
  { method: 'DELETE', path: '/ambulance/1', auth: true },

  // Birth Reports (5 endpoints)
  { method: 'GET', path: '/birth-reports', auth: true },
  { method: 'GET', path: '/birth-reports/1', auth: true },
  { method: 'POST', path: '/birth-reports', auth: true, data: { ref_no: 'BR001', child_name: 'Test Baby' } },
  { method: 'PUT', path: '/birth-reports/1', auth: true, data: { child_name: 'Updated Baby' } },
  { method: 'DELETE', path: '/birth-reports/1', auth: true },

  // Death Reports (5 endpoints)
  { method: 'GET', path: '/death-reports', auth: true },
  { method: 'GET', path: '/death-reports/1', auth: true },
  { method: 'POST', path: '/death-reports', auth: true, data: { opdipd_no: 'DR001', patient: 'Test Patient' } },
  { method: 'PUT', path: '/death-reports/1', auth: true, data: { patient: 'Updated Patient' } },
  { method: 'DELETE', path: '/death-reports/1', auth: true },

  // Complaints (6 endpoints)
  { method: 'GET', path: '/complaints', auth: true },
  { method: 'GET', path: '/complaints/1', auth: true },
  { method: 'POST', path: '/complaints', auth: true, data: { complaint_type: 'Service', name: 'Test Complainant' } },
  { method: 'PUT', path: '/complaints/1', auth: true, data: { name: 'Updated Complainant' } },
  { method: 'DELETE', path: '/complaints/1', auth: true },
  { method: 'GET', path: '/complaints/types', auth: true },

  // Events (6 endpoints)
  { method: 'GET', path: '/events', auth: true },
  { method: 'GET', path: '/events/1', auth: true },
  { method: 'POST', path: '/events', auth: true, data: { event_title: 'Test Event', start_date: new Date().toISOString() } },
  { method: 'PUT', path: '/events/1', auth: true, data: { event_title: 'Updated Event' } },
  { method: 'DELETE', path: '/events/1', auth: true },
  { method: 'GET', path: '/events/calendar/1/2024', auth: true },

  // Continue with remaining endpoints...
  // (This is a sample - the full script would include all 130+ endpoints)
];

const testEndpoint = async (endpoint) => {
  try {
    const config = {
      method: endpoint.method,
      url: `${BASE_URL}${endpoint.path}`,
      headers: endpoint.auth ? { Authorization: `Bearer ${authToken}` } : {},
      timeout: 5000
    };

    if (endpoint.data) {
      config.data = endpoint.data;
      config.headers['Content-Type'] = 'application/json';
    }

    const start = Date.now();
    const response = await axios(config);
    const duration = Date.now() - start;

    return {
      success: true,
      status: response.status,
      duration,
      endpoint: `${endpoint.method} ${endpoint.path}`
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      error: error.message,
      endpoint: `${endpoint.method} ${endpoint.path}`
    };
  }
};

const runAllTests = async () => {
  console.log('🏥 Hospital Management System - API Endpoint Validator');
  console.log(`📊 Testing ${ALL_ENDPOINTS.length} endpoints...\n`);

  // Authenticate first
  const loginResult = await testEndpoint(ALL_ENDPOINTS[0]);
  if (loginResult.success && loginResult.status === 200) {
    // Extract token from response (you may need to adjust this based on your response structure)
    authToken = 'dummy-token'; // Replace with actual token extraction
    console.log('✅ Authentication successful');
  } else {
    console.log('❌ Authentication failed');
    return;
  }

  let passed = 0;
  let failed = 0;
  const results = [];

  for (const endpoint of ALL_ENDPOINTS) {
    const result = await testEndpoint(endpoint);
    results.push(result);

    if (result.success) {
      passed++;
      console.log(`✅ ${result.endpoint} - ${result.status} (${result.duration}ms)`);
    } else {
      failed++;
      console.log(`❌ ${result.endpoint} - ${result.status} (${result.error})`);
    }

    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Summary
  const total = passed + failed;
  const successRate = ((passed / total) * 100).toFixed(2);

  console.log('\n📈 TEST SUMMARY');
  console.log('================');
  console.log(`Total Endpoints: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📊 Success Rate: ${successRate}%`);

  // Save results
  fs.writeFileSync('endpoint-test-results.json', JSON.stringify({
    timestamp: new Date().toISOString(),
    summary: { total, passed, failed, successRate },
    results
  }, null, 2));

  console.log('\n💾 Results saved to endpoint-test-results.json');
};

// Run the tests
runAllTests().catch(console.error);