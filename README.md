# Hospital Management System - Backend

## Security & Setup

### Environment Variables
1. Copy `.env.example` to `.env`
2. Replace placeholder values with actual credentials
3. Never commit `.env` file to version control

### Required Environment Variables
```
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
JWT_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-different-strong-secret>
DATABASE_URL=<your-database-connection-string>
RESEND_API_KEY=<your-resend-api-key>
```

### Installation
```bash
npm install
npm run dev
```

### API Endpoints
Base URL: `http://localhost:3001/api/v1`

#### Public Endpoints
- `GET /health` - Health check
- `POST /auth/register` - User registration
- `POST /auth/login` - User login

#### Protected Endpoints (Require Bearer Token)
- `GET /auth/me` - Get current user
- `GET /patients` - Get all patients
- `GET /staff` - Get all staff
- `GET /appointments` - Get appointments
- `GET /opd` - Get OPD records
- `GET /pharmacy/medicines` - Get medicines
- `GET /users` - Get users (Admin only)
- And more...

### Security Features
- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Input validation
- Error logging without exposing sensitive data
- Environment variable protection

### Testing
Use the provided test files:
```bash
node test-auth.js
node comprehensive-test.js
```