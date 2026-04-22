#!/usr/bin/env node

const axios = require('axios').default;

const BASE_URL = 'http://localhost:3001/api';

console.log('🏥 Hospital Management System - Quick Health Check');
console.log('==================================================\n');

const quickTest = async () => {
  try {
    // Test 1: Health Check
    console.log('1. Testing Health Endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`, { timeout: 5000 });
    console.log(`   ✅ Health Check: ${healthResponse.status} - ${healthResponse.statusText}`);
    
    // Test 2: Authentication
    console.log('\n2. Testing Authentication...');
    try {
      const authResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@hospital.com',
        password: 'admin123'
      }, { timeout: 5000 });
      console.log(`   ✅ Authentication: ${authResponse.status} - Login successful`);
      
      const token = authResponse.data?.data?.token || authResponse.data?.token;
      
      if (token) {
        // Test 3: Protected Endpoint
        console.log('\n3. Testing Protected Endpoint...');
        const patientsResponse = await axios.get(`${BASE_URL}/patients`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        console.log(`   ✅ Protected Endpoint: ${patientsResponse.status} - Patients endpoint accessible`);
        
        console.log('\n🎉 All basic tests passed! Server is running correctly.');
        console.log('\n📋 Quick Test Summary:');
        console.log('   • Health Check: ✅ Working');
        console.log('   • Authentication: ✅ Working');
        console.log('   • Protected Routes: ✅ Working');
        
      } else {
        console.log('   ⚠️  Authentication successful but no token received');
      }
      
    } catch (authError) {
      console.log(`   ❌ Authentication failed: ${authError.response?.status || 'Connection Error'}`);
      console.log('   💡 This might be expected if no admin user exists yet');
    }
    
  } catch (error) {
    console.log(`   ❌ Health Check failed: ${error.code || error.message}`);
    console.log('\n🚨 Server appears to be down or not responding');
    console.log('💡 Make sure to start the server with: npm run dev');
  }
};

// Run quick test
quickTest().catch(error => {
  console.error('\n❌ Test runner error:', error.message);
  process.exit(1);
});