# Hospital Management System - Test Suite

## Test Coverage Summary

This test suite covers all major API endpoints and their expected responses:

### ✅ **Authentication Tests** (`auth.controller.test.ts`)
- POST /auth/register - User registration with validation
- POST /auth/login - User authentication with JWT token generation
- GET /auth/me - Current user retrieval
- Error handling for invalid credentials and duplicate users

### ✅ **Patient Management Tests** (`patient.controller.test.ts`)
- GET /patients - Pagination, search, and filtering
- GET /patients/:id - Individual patient retrieval with 404 handling
- POST /patients - Patient creation with validation
- PUT /patients/:id - Patient updates
- DELETE /patients/:id - Patient deletion
- Search functionality testing

### ✅ **Staff Management Tests** (`staff.controller.test.ts`)
- GET /staff - Staff listing with department filtering
- POST /staff - Staff creation with duplicate employee ID handling
- GET /staff/doctors - Doctor-specific filtering
- GET /staff/nurses - Nurse-specific filtering
- GET /staff/departments - Department management
- GET /staff/designations - Designation management
- PUT /staff/:id - Staff updates
- DELETE /staff/:id - Staff deletion

### ✅ **Appointment Tests** (`appointment.controller.test.ts`)
- GET /appointments - Appointment listing with status filtering
- POST /appointments - Appointment creation with email notifications
- PATCH /appointments/:id/approve - Appointment approval
- PATCH /appointments/:id/reject - Appointment rejection
- GET /appointments/today - Today's appointments
- DELETE /appointments/:id - Appointment deletion

### ✅ **Billing Tests** (`billing.controller.test.ts`)
- GET /billing/opd - OPD bill retrieval with pagination
- GET /billing/ipd - IPD bill retrieval
- GET /billing/pharmacy - Pharmacy bill retrieval
- POST /billing/payments - Payment recording with validation

### ✅ **Dashboard Tests** (`dashboard.controller.test.ts`)
- GET /dashboard/stats - Statistics aggregation (patients, staff, appointments, income)
- GET /dashboard/recent-activities - Recent patient and appointment data
- Null value handling for income aggregation

### ✅ **Ambulance Tests** (`ambulance.controller.test.ts`)
- GET /ambulance/vehicles - Vehicle listing
- POST /ambulance/vehicles - Vehicle creation
- GET /ambulance/calls - Call log retrieval
- POST /ambulance/calls - Emergency call recording

### ✅ **Integration Tests** (`integration.test.ts`)
- Blood Bank operations (status, donors, blood issues)
- Front Office operations (visitors, calls, complaints, enquiries)
- Inventory operations (items, stock, suppliers, issues)
- Error handling for database connections and validation

## Test Features

### 🔧 **Mocking Strategy**
- **Prisma Client**: Fully mocked for database operations
- **External Services**: bcrypt, JWT, email services mocked
- **Request/Response**: Express req/res objects mocked

### 📊 **Response Validation**
- **Success Responses**: Verify correct data structure and status codes
- **Error Responses**: Test 400, 401, 404, 500 error scenarios
- **Pagination**: Verify page, limit, total, and pages calculations
- **Search/Filter**: Test query parameter handling

### 🛡️ **Error Scenarios Tested**
- Database connection failures
- Validation errors
- Duplicate record creation
- Resource not found (404)
- Authentication failures (401)
- Server errors (500)

### 📈 **Data Integrity Tests**
- Required field validation
- Data type validation
- Relationship integrity
- Business logic validation

## Running Tests

```bash
# Install test dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- patient.controller.test.ts

# Run tests with coverage
npm test -- --coverage
```

## Expected Test Results

All tests should pass with the following assertions:

1. **HTTP Status Codes**: Correct status codes for success/error scenarios
2. **Response Structure**: Consistent `{ success: boolean, data?: any, message?: string }` format
3. **Database Calls**: Proper Prisma method calls with correct parameters
4. **Authentication**: JWT token generation and validation
5. **Pagination**: Correct skip/take calculations and metadata
6. **Error Handling**: Appropriate error messages and status codes

## Test Configuration

- **Framework**: Jest with ts-jest preset
- **Environment**: Node.js test environment
- **Mocking**: Manual mocks for external dependencies
- **Coverage**: Collects coverage from all TypeScript files in src/

## Continuous Integration

These tests are designed to run in CI/CD pipelines and will:
- Validate all API endpoints return expected responses
- Ensure error handling works correctly
- Verify business logic implementation
- Check data validation and security measures

The test suite provides comprehensive coverage of the Hospital Management System API, ensuring reliability and correctness of all implemented endpoints.