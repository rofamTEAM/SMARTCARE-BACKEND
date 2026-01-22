# Hospital Management System API

Complete REST API for Hospital Management System built with Express.js, Prisma ORM, and Neon PostgreSQL.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Neon PostgreSQL database
- MySQL database (for migration)

### Installation

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## 📋 API Endpoints

### Authentication
All admin routes require JWT authentication:
```
Authorization: Bearer <token>
```

### Base URL
```
http://localhost:5000/api
```

## 🏥 Admin Routes

### Dashboard
```http
GET /admin/dashboard/stats
```
Returns comprehensive dashboard statistics.

### Staff Management
```http
POST   /admin/staff              # Create staff
GET    /admin/staff              # Get all staff (paginated)
PUT    /admin/staff/:id          # Update staff
DELETE /admin/staff/:id          # Delete staff
```

**Create Staff Example:**
```json
{
  \"email\": \"doctor@hospital.com\",\n  \"password\": \"password123\",\n  \"name\": \"Dr. John Doe\",\n  \"role\": \"DOCTOR\",\n  \"employeeId\": \"DOC001\",\n  \"department\": \"Cardiology\",\n  \"designation\": \"Senior Doctor\",\n  \"specialization\": \"Heart Surgery\",\n  \"contactNo\": \"+1234567890\"\n}
```

### Patient Management
```http
POST   /admin/patients           # Create patient
GET    /admin/patients           # Get all patients (paginated)
PUT    /admin/patients/:id       # Update patient
DELETE /admin/patients/:id       # Deactivate patient
```

**Create Patient Example:**
```json
{
  \"patientName\": \"Jane Smith\",\n  \"mobileNo\": \"+1234567890\",\n  \"email\": \"jane@email.com\",\n  \"dateOfBirth\": \"1990-01-15\",\n  \"gender\": \"FEMALE\",\n  \"bloodGroup\": \"O+\",\n  \"address\": \"123 Main St, City\"\n}
```

### Appointment Management
```http
POST   /admin/appointments       # Create appointment
GET    /admin/appointments       # Get appointments (paginated)
PUT    /admin/appointments/:id   # Update appointment
```

## 🏥 Medical Routes

### OPD Management
```http
POST   /admin/opd               # Create OPD record
GET    /admin/opd               # Get OPD records
PUT    /admin/opd/:id           # Update OPD record
```

### IPD Management
```http
POST   /admin/ipd               # Create IPD record
GET    /admin/ipd               # Get IPD records
PUT    /admin/ipd/:id/discharge # Discharge patient
```

### Medical Records
```http
POST   /admin/medical-records   # Create medical record
GET    /admin/medical-records   # Get medical records
```

### Prescriptions
```http
POST   /admin/prescriptions     # Create prescription
GET    /admin/prescriptions     # Get prescriptions
PUT    /admin/prescriptions/:id # Update prescription
```

### Lab Results
```http
POST   /admin/lab-results       # Create lab result
GET    /admin/lab-results       # Get lab results
PUT    /admin/lab-results/:id   # Update lab result
```

## 💊 Pharmacy Routes

### Medicine Categories
```http
POST   /admin/pharmacy/categories    # Create category
GET    /admin/pharmacy/categories    # Get categories
```

### Medicines
```http
POST   /admin/pharmacy/medicines     # Create medicine
GET    /admin/pharmacy/medicines     # Get medicines (paginated)
PUT    /admin/pharmacy/medicines/:id # Update medicine
GET    /admin/pharmacy/medicines/search # Search medicines
```

### Medicine Batches
```http
POST   /admin/pharmacy/batches       # Add batch
GET    /admin/pharmacy/batches       # Get batches
```

### Suppliers
```http
POST   /admin/pharmacy/suppliers     # Create supplier
GET    /admin/pharmacy/suppliers     # Get suppliers
```

### Purchases
```http
POST   /admin/pharmacy/purchases     # Create purchase
GET    /admin/pharmacy/purchases     # Get purchases
```

### Pharmacy Bills
```http
POST   /admin/pharmacy/bills         # Create bill
GET    /admin/pharmacy/bills         # Get bills
```

### Stock Reports
```http
GET    /admin/pharmacy/stock-report  # Get stock report
```

## 💰 Billing Routes

### Payment Methods
```http
POST   /admin/billing/payment-methods # Create payment method
GET    /admin/billing/payment-methods # Get payment methods
```

### Charges
```http
POST   /admin/billing/charges         # Create charge
GET    /admin/billing/charges         # Get charges
```

### OPD Billing
```http
POST   /admin/billing/opd             # Create OPD bill
GET    /admin/billing/opd             # Get OPD bills
```

### IPD Billing
```http
POST   /admin/billing/ipd             # Create IPD bill
```

### Payments
```http
POST   /admin/billing/payments        # Create payment
GET    /admin/billing/payments        # Get payments
PUT    /admin/billing/payments/:id/status # Update payment status
```

### Income Management
```http
POST   /admin/billing/income-heads    # Create income head
POST   /admin/billing/incomes         # Create income
GET    /admin/billing/incomes         # Get incomes
```

### Expense Management
```http
POST   /admin/billing/expense-heads   # Create expense head
POST   /admin/billing/expenses        # Create expense
GET    /admin/billing/expenses        # Get expenses
```

### Financial Reports
```http
GET    /admin/billing/financial-summary # Get financial summary
```

## 📊 Query Parameters

### Pagination
```
?page=1&limit=10
```

### Search
```
?search=john
```

### Filtering
```
?status=ACTIVE&department=Cardiology
```

### Date Range
```
?dateFrom=2024-01-01&dateTo=2024-12-31
```

## 📝 Response Format

### Success Response
```json
{
  \"success\": true,
  \"data\": {},
  \"pagination\": {
    \"page\": 1,
    \"limit\": 10,
    \"total\": 100,
    \"pages\": 10
  }
}
```

### Error Response
```json
{
  \"success\": false,
  \"message\": \"Error description\",
  \"errors\": []
}
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Role-based Access** - Admin/Staff/User permissions
- **Rate Limiting** - API abuse prevention
- **Input Validation** - Request data validation
- **CORS Protection** - Cross-origin security
- **Helmet Security** - HTTP headers protection

## 🗄️ Database Features

- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Robust relational database
- **Neon DB** - Serverless PostgreSQL
- **Auto-migrations** - Schema version control
- **Connection pooling** - Optimized performance

## 📈 Performance

- **Pagination** - Efficient data loading
- **Indexing** - Optimized queries
- **Caching** - Response optimization
- **Connection pooling** - Database efficiency

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📦 Deployment

### Environment Variables
```env
DATABASE_URL=\"postgresql://user:pass@host/db\"
JWT_SECRET=\"your-jwt-secret\"
NODE_ENV=\"production\"
PORT=\"5000\"
```

### Production Build
```bash
npm run build
npm start
```

## 🔧 Development

### Database Operations
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes
npx prisma db push

# View database
npx prisma studio

# Run migrations
npm run migrate
```

### Code Standards
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Conventional Commits** - Commit standards

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com)
- [Neon Database](https://neon.tech/docs)
- [JWT Authentication](https://jwt.io)

## 🆘 Support

For issues and questions:
1. Check the API documentation
2. Review error messages and logs
3. Verify database connections
4. Ensure proper authentication