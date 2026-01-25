# Hospital Management System - Complete API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints (except auth) require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. AUTHENTICATION ENDPOINTS

### POST /auth/register
Register a new user
```json
{
  "username": "admin",
  "password": "password123",
  "role": "admin"
}
```

### POST /auth/login
User login
```json
{
  "username": "admin",
  "password": "password123"
}
```

### GET /auth/me
Get current user details

---

## 2. PATIENT MANAGEMENT

### GET /patients
Get all patients with pagination
- Query params: `page`, `limit`, `search`

### POST /patients
Create new patient
```json
{
  "patientName": "John Doe",
  "age": "30",
  "gender": "Male",
  "mobileno": "1234567890",
  "email": "john@example.com",
  "address": "123 Main St"
}
```

### GET /patients/:id
Get patient by ID

### PUT /patients/:id
Update patient

### DELETE /patients/:id
Delete patient

### GET /patients/search
Search patients by name/phone

---

## 3. STAFF MANAGEMENT

### GET /staff
Get all staff members

### POST /staff
Create new staff member
```json
{
  "employeeId": "EMP001",
  "name": "Dr. Smith",
  "department": "Cardiology",
  "designation": "Doctor",
  "contactNo": "1234567890",
  "email": "dr.smith@hospital.com"
}
```

### GET /staff/:id
Get staff by ID

### PUT /staff/:id
Update staff member

### DELETE /staff/:id
Delete staff member

---

## 4. APPOINTMENT MANAGEMENT

### GET /appointments
Get all appointments

### POST /appointments
Create new appointment
```json
{
  "patientId": 1,
  "patientName": "John Doe",
  "date": "2024-01-15T10:00:00Z",
  "doctor": "Dr. Smith",
  "amount": "500"
}
```

### GET /appointments/:id
Get appointment by ID

### PUT /appointments/:id
Update appointment

### PATCH /appointments/:id/approve
Approve appointment

### PATCH /appointments/:id/reject
Reject appointment

---

## 5. OPD MANAGEMENT

### GET /opd
Get all OPD records

### POST /opd
Create OPD record
```json
{
  "patientId": 1,
  "opdNo": "OPD001",
  "appointmentDate": "2024-01-15T10:00:00Z",
  "caseType": "General",
  "symptoms": "Fever, headache",
  "consDoctor": 1,
  "amount": 500
}
```

### GET /opd/:id
Get OPD record by ID

### PUT /opd/:id
Update OPD record

---

## 6. IPD MANAGEMENT

### GET /ipd
Get all IPD records

### POST /ipd
Create IPD admission
```json
{
  "patientId": 1,
  "ipdNo": "IPD001",
  "room": "101",
  "bed": "A1",
  "caseType": "Emergency",
  "consDoctor": 1,
  "amount": "5000"
}
```

### GET /ipd/:id
Get IPD record by ID

### PUT /ipd/:id
Update IPD record

### PATCH /ipd/:id/discharge
Discharge patient

---

## 7. PHARMACY MANAGEMENT

### GET /pharmacy/medicines
Get all medicines

### POST /pharmacy/medicines
Add new medicine
```json
{
  "medicineName": "Paracetamol",
  "medicineCategoryId": "1",
  "medicineCompany": "ABC Pharma",
  "unit": "Tablet",
  "minLevel": "10"
}
```

### GET /pharmacy/medicines/:id
Get medicine by ID

### PUT /pharmacy/medicines/:id
Update medicine

### GET /pharmacy/medicines/search
Search medicines

---

## 8. PATHOLOGY MANAGEMENT

### GET /pathology/tests
Get all pathology tests

### POST /pathology/tests
Create pathology test
```json
{
  "testName": "Blood Test",
  "shortName": "BT",
  "testType": "Blood",
  "pathologyCategoryId": "1",
  "unit": "ml",
  "reportDays": "1",
  "chargeId": 1
}
```

### GET /pathology/reports
Get all pathology reports

### POST /pathology/reports
Create pathology report

---

## 9. RADIOLOGY MANAGEMENT

### GET /radiology/tests
Get all radiology tests

### POST /radiology/tests
Create radiology test
```json
{
  "testName": "X-Ray Chest",
  "shortName": "XRC",
  "testType": "X-Ray",
  "radiologyCategoryId": "1",
  "reportDays": "1",
  "chargeId": 1
}
```

### GET /radiology/reports
Get all radiology reports

### POST /radiology/reports
Create radiology report

---

## 10. BILLING & PAYMENTS

### GET /billing/opd
Get OPD bills

### GET /billing/ipd
Get IPD bills

### GET /billing/pharmacy
Get pharmacy bills

### POST /billing/payments
Record payment
```json
{
  "patientId": 1,
  "ipdId": 1,
  "paidAmount": 1000,
  "paymentMode": "Cash",
  "note": "Partial payment"
}
```

---

## 11. BLOOD BANK MANAGEMENT

### GET /blood-bank/status
Get blood bank status

### GET /blood-bank/donors
Get all blood donors

### POST /blood-bank/donors
Register new donor
```json
{
  "donorName": "John Doe",
  "age": "25",
  "bloodGroup": "O+",
  "gender": "Male",
  "contactNo": "1234567890",
  "address": "123 Main St"
}
```

### GET /blood-bank/issues
Get blood issues

### POST /blood-bank/issues
Issue blood
```json
{
  "billNo": "BB001",
  "dateOfIssue": "2024-01-15",
  "recieveTo": "John Doe",
  "bloodGroup": "O+",
  "doctor": "Dr. Smith",
  "amount": 500
}
```

---

## 12. AMBULANCE MANAGEMENT

### GET /ambulance/vehicles
Get all ambulance vehicles

### POST /ambulance/vehicles
Add new vehicle
```json
{
  "vehicleNo": "AMB001",
  "vehicleModel": "Toyota Hiace",
  "driverName": "Driver Name",
  "driverContact": "1234567890"
}
```

### GET /ambulance/calls
Get all ambulance calls

### POST /ambulance/calls
Create ambulance call record
```json
{
  "billNo": "AMB001",
  "patientName": "John Doe",
  "contactNo": "1234567890",
  "address": "Emergency location",
  "vehicleNo": "AMB001",
  "driver": "Driver Name",
  "amount": 1000,
  "date": "2024-01-15T10:00:00Z"
}
```

---

## 13. BIRTH/DEATH RECORDS

### GET /records/birth
Get all birth records

### POST /records/birth
Create birth record
```json
{
  "refNo": "BR001",
  "opdIpdNo": "OPD001",
  "childName": "Baby Doe",
  "gender": "Male",
  "birthDate": "2024-01-15T10:00:00Z",
  "weight": "3.5kg",
  "motherName": "Jane Doe",
  "fatherName": "John Doe",
  "contact": "1234567890"
}
```

### GET /records/death
Get all death records

### POST /records/death
Create death record
```json
{
  "opdipdNo": "IPD001",
  "patient": "John Doe",
  "gender": "Male",
  "deathDate": "2024-01-15T10:00:00Z",
  "guardianName": "Jane Doe",
  "contact": "1234567890",
  "address": "123 Main St"
}
```

---

## 14. FRONT OFFICE MANAGEMENT

### GET /front-office/visitors
Get all visitors

### POST /front-office/visitors
Add visitor
```json
{
  "name": "John Visitor",
  "contact": "1234567890",
  "purpose": "Meeting",
  "date": "2024-01-15",
  "inTime": "10:00",
  "noOfPepple": 1
}
```

### GET /front-office/calls
Get call logs

### POST /front-office/calls
Log phone call
```json
{
  "name": "John Doe",
  "contact": "1234567890",
  "date": "2024-01-15",
  "description": "Inquiry about services",
  "callType": "Incoming"
}
```

### GET /front-office/complaints
Get all complaints

### POST /front-office/complaints
Create complaint
```json
{
  "complaintType": "Service",
  "source": "Phone",
  "name": "John Doe",
  "contact": "1234567890",
  "email": "john@example.com",
  "date": "2024-01-15",
  "description": "Poor service quality"
}
```

### GET /front-office/enquiries
Get all enquiries

### POST /front-office/enquiries
Create enquiry
```json
{
  "name": "John Doe",
  "contact": "1234567890",
  "address": "123 Main St",
  "date": "2024-01-15",
  "description": "Inquiry about treatment",
  "source": "Walk-in"
}
```

---

## 15. INVENTORY MANAGEMENT

### GET /inventory/items
Get all inventory items

### POST /inventory/items
Create inventory item
```json
{
  "name": "Medical Equipment",
  "itemCategoryId": 1,
  "unit": "Piece",
  "description": "Medical equipment description",
  "quantity": 10,
  "date": "2024-01-15"
}
```

### GET /inventory/stock
Get inventory stock

### POST /inventory/stock
Add stock
```json
{
  "itemId": 1,
  "supplierId": 1,
  "quantity": 50,
  "purchasePrice": "100",
  "date": "2024-01-15"
}
```

### GET /inventory/suppliers
Get all suppliers

### POST /inventory/suppliers
Create supplier
```json
{
  "itemSupplier": "ABC Medical Supplies",
  "phone": "1234567890",
  "email": "abc@supplies.com",
  "address": "123 Supply St",
  "contactPersonName": "Contact Person",
  "contactPersonPhone": "0987654321"
}
```

---

## 16. CHARGES MANAGEMENT

### GET /charges
Get all charges

### POST /charges
Create charge
```json
{
  "chargeType": "Consultation",
  "chargeCategory": "Doctor",
  "description": "General consultation",
  "code": "CONS001",
  "standardCharge": "500",
  "date": "2024-01-15",
  "status": "Active"
}
```

### GET /charges/categories
Get charge categories

### GET /charges/doctor
Get doctor consultation charges

---

## 17. BED MANAGEMENT

### GET /beds
Get all beds

### POST /beds
Create bed
```json
{
  "name": "Bed A1",
  "bedTypeId": 1,
  "bedGroupId": 1,
  "isActive": "yes"
}
```

### GET /beds/available
Get available beds

### GET /beds/groups
Get bed groups

### GET /beds/types
Get bed types

---

## 18. FINANCE MANAGEMENT

### GET /finance/income
Get all income records

### POST /finance/income
Create income record
```json
{
  "incHeadId": "1",
  "name": "Consultation Fee",
  "invoiceNo": "INV001",
  "date": "2024-01-15",
  "amount": 5000,
  "note": "Monthly consultation fees"
}
```

### GET /finance/expense
Get all expense records

### POST /finance/expense
Create expense record
```json
{
  "expHeadId": 1,
  "name": "Medical Supplies",
  "invoiceNo": "EXP001",
  "date": "2024-01-15",
  "amount": 2000,
  "note": "Monthly medical supplies"
}
```

### GET /finance/income/heads
Get income heads

### GET /finance/expense/heads
Get expense heads

---

## 19. DASHBOARD & ANALYTICS

### GET /dashboard/stats
Get dashboard statistics
```json
{
  "totalPatients": 150,
  "totalStaff": 25,
  "todayAppointments": 12,
  "totalIncome": 50000
}
```

### GET /dashboard/recent-activities
Get recent activities
```json
{
  "recentPatients": [...],
  "recentAppointments": [...]
}
```

---

## Error Responses

All endpoints return errors in this format:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Success Responses

All endpoints return success responses in this format:
```json
{
  "success": true,
  "data": { ... }
}
```

---

## Testing with Postman/cURL

### Example cURL request:
```bash
curl -X GET \
  http://localhost:3000/api/patients \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

### Example POST request:
```bash
curl -X POST \
  http://localhost:3000/api/patients \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "patientName": "John Doe",
    "age": "30",
    "gender": "Male",
    "mobileno": "1234567890"
  }'
```

---

## Notes

1. **JWT Token Expiry**: Tokens expire in 15 minutes. Use `/auth/login` to get a new token.
2. **Pagination**: Most GET endpoints support `page` and `limit` query parameters.
3. **Search**: Use `search` query parameter for text-based searches.
4. **Date Format**: Use ISO 8601 format for dates (YYYY-MM-DDTHH:mm:ssZ).
5. **File Uploads**: Use multipart/form-data for file uploads (implementation pending).

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error