# Hospital Management System API Documentation

## Base URL
```
http://localhost:3001/api/v1
```

## Authentication
All endpoints (except auth/login and auth/register) require JWT token in Authorization header:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## API Endpoints

### 1. Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "password123",
  "name": "Admin User",
  "roleEnum": "ADMIN"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer YOUR_TOKEN
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer YOUR_TOKEN
```

### 2. Patient Management

#### Create Patient
```http
POST /patients
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "patientName": "John Doe",
  "age": 30,
  "gender": "Male",
  "email": "john@example.com",
  "mobileno": "1234567890",
  "bloodGroup": "O+",
  "address": "123 Main St",
  "guardianName": "Jane Doe",
  "guardianPhone": "0987654321",
  "guardianEmail": "jane@example.com",
  "maritalStatus": "Single",
  "patientType": "General",
  "organisation": "Self",
  "knownAllergies": "None"
}
```

#### Get All Patients
```http
GET /patients?page=1&limit=10&search=john&status=active
Authorization: Bearer YOUR_TOKEN
```

#### Get Patient by ID
```http
GET /patients/1
Authorization: Bearer YOUR_TOKEN
```

#### Update Patient
```http
PUT /patients/1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "patientName": "John Updated",
  "email": "john.updated@example.com"
}
```

#### Delete Patient
```http
DELETE /patients/1
Authorization: Bearer YOUR_TOKEN
```

### 3. Staff Management

#### Create Staff
```http
POST /staff
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "employeeId": "EMP001",
  "name": "Dr. Smith",
  "surname": "Johnson",
  "department": "Cardiology",
  "designation": "Doctor",
  "qualification": "MBBS, MD",
  "specialization": "Heart Surgery",
  "email": "dr.smith@hospital.com",
  "contactNo": "9876543210",
  "gender": "Male",
  "dob": "1980-01-01",
  "maritalStatus": "Married",
  "dateOfJoining": "2020-01-01",
  "localAddress": "123 Hospital St",
  "permanentAddress": "456 Home St",
  "bloodGroup": "A+",
  "basicSalary": "50000"
}
```

#### Get All Staff
```http
GET /staff?page=1&limit=10&department=Cardiology&search=smith
Authorization: Bearer YOUR_TOKEN
```

#### Get Staff by ID
```http
GET /staff/1
Authorization: Bearer YOUR_TOKEN
```

#### Update Staff
```http
PUT /staff/1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Dr. Smith Updated",
  "specialization": "Advanced Heart Surgery"
}
```

#### Delete Staff
```http
DELETE /staff/1
Authorization: Bearer YOUR_TOKEN
```

### 4. Appointment Management

#### Create Appointment
```http
POST /appointments
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "patientId": 1,
  "appointmentNo": "APT001",
  "date": "2024-01-25T10:00:00Z",
  "patientName": "John Doe",
  "gender": "Male",
  "email": "john@example.com",
  "mobileno": "1234567890",
  "doctor": "Dr. Smith",
  "amount": "500",
  "message": "Regular checkup",
  "source": "Online",
  "age": 30,
  "address": "123 Main St"
}
```

#### Get All Appointments
```http
GET /appointments?page=1&limit=10&status=Scheduled&doctor=Dr.%20Smith&date=2024-01-25
Authorization: Bearer YOUR_TOKEN
```

#### Get Appointment by ID
```http
GET /appointments/1
Authorization: Bearer YOUR_TOKEN
```

#### Update Appointment
```http
PUT /appointments/1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "appointmentStatus": "Confirmed",
  "date": "2024-01-25T11:00:00Z"
}
```

#### Cancel Appointment
```http
PUT /appointments/1/cancel
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "reason": "Patient requested cancellation"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

## Environment Variables Required

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
DATABASE_URL=your-postgresql-connection-string
RESEND_API_KEY=your-resend-api-key
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_APP_ID=your-uploadthing-app-id
```

## Testing Steps

1. **Start the server**: `npm run dev`
2. **Register a user** using POST /auth/register
3. **Login** using POST /auth/login to get access token
4. **Use the access token** in Authorization header for all subsequent requests
5. **Test endpoints** in this order:
   - Authentication endpoints
   - Patient management
   - Staff management
   - Appointment management

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Features Implemented

✅ JWT Authentication with refresh tokens
✅ Role-based access control
✅ Patient management (CRUD)
✅ Staff management (CRUD)
✅ Appointment management with email notifications
✅ Email integration with Resend
✅ File upload support with UploadThing
✅ Pagination and search functionality
✅ Input validation and error handling
✅ Database integration with Prisma ORM
✅ TypeScript support
✅ Comprehensive API documentation