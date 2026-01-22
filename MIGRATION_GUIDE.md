# Hospital Management System Database Migration

This guide will help you migrate your existing MySQL hospital management system database to the new Prisma schema compatible with Neon DB (PostgreSQL).

## Overview

The migration includes:
- **50+ tables** from the old MySQL system
- **Complete data preservation** with proper relationships
- **Enhanced schema** with better structure and constraints
- **Neon DB compatibility** for modern cloud deployment

## Key Features Migrated

### Core Management
- ✅ **User Management** - Staff, roles, permissions
- ✅ **Patient Management** - Complete patient records
- ✅ **Appointment System** - Scheduling and tracking
- ✅ **OPD/IPD Management** - Outpatient and inpatient care

### Medical Services
- ✅ **Pharmacy Management** - Medicine inventory, billing
- ✅ **Laboratory** - Pathology and radiology tests
- ✅ **Operation Theatre** - Surgery management
- ✅ **Blood Bank** - Donor and inventory management

### Financial
- ✅ **Billing System** - OPD/IPD billing
- ✅ **Payment Management** - Multiple payment methods
- ✅ **Income/Expense** - Financial tracking
- ✅ **Charges Management** - Service pricing

### Additional Features
- ✅ **Bed Management** - Room and bed allocation
- ✅ **Ambulance Services** - Emergency transport
- ✅ **Prescription System** - Digital prescriptions
- ✅ **Medical Records** - Patient history

## Prerequisites

1. **Neon Database** - Set up your Neon PostgreSQL database
2. **MySQL Access** - Access to your existing MySQL database
3. **Node.js** - Version 16 or higher

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the backend directory:

```env
# Neon Database URL
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/dbname?sslmode=require"

# MySQL Database (for migration)
MYSQL_HOST="localhost"
MYSQL_USER="root"
MYSQL_PASSWORD="your_password"
MYSQL_DATABASE="rofatech_hospital"
```

### 2. Install Dependencies

```bash
cd backend
npm install
```

### 3. Update Migration Configuration

Edit `scripts/migrate-data.js` and update the MySQL configuration:

```javascript
const mysqlConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'rofatech_hospital'
};
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Push Schema to Neon

```bash
npx prisma db push
```

### 6. Run Migration

```bash
npm run migrate
```

## Migration Process

The migration script will:

1. **Connect** to both MySQL and Neon databases
2. **Migrate core data** in dependency order:
   - Departments and Designations
   - Staff and Users
   - Patients
   - Appointments
   - Medicine Categories and Medicines
   - Charges and Billing
   - OPD/IPD Details
   - Laboratory and Radiology
   - Blood Bank and Pharmacy

3. **Preserve relationships** between tables
4. **Map data types** appropriately for PostgreSQL
5. **Handle null values** and data validation

## Data Mapping

### User Roles
- `Super Admin` → `SUPER_ADMIN`
- `Doctor` → `DOCTOR`
- `Nurse` → `NURSE`
- `Pharmacist` → `PHARMACIST`
- `Receptionist` → `RECEPTIONIST`
- And more...

### Status Fields
- MySQL `is_active = "yes"` → PostgreSQL `isActive = true`
- Date fields properly converted to PostgreSQL DateTime
- Enum values mapped to Prisma enums

### Key Improvements

1. **Better Data Types**
   - Proper UUID primary keys
   - Standardized DateTime fields
   - Enum constraints for status fields

2. **Enhanced Relationships**
   - Foreign key constraints
   - Cascade delete where appropriate
   - Better indexing for performance

3. **Data Integrity**
   - Required field validation
   - Unique constraints
   - Default values

## Post-Migration Steps

### 1. Verify Data

```bash
npx prisma studio
```

Check that all data has been migrated correctly.

### 2. Update Application Code

Update your application to use the new Prisma schema:

```javascript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Example: Get all patients
const patients = await prisma.patient.findMany({
  include: {
    appointments: true,
    medicalRecords: true
  }
})
```

### 3. Test Functionality

- Test user authentication
- Verify patient management
- Check appointment booking
- Test billing and payments

## Troubleshooting

### Common Issues

1. **Connection Errors**
   - Verify database URLs in `.env`
   - Check network connectivity
   - Ensure databases are running

2. **Data Type Errors**
   - Check for invalid dates (0000-00-00)
   - Verify enum value mappings
   - Handle null/empty values

3. **Foreign Key Violations**
   - Ensure parent records exist
   - Check ID mappings
   - Verify relationship constraints

### Migration Logs

The script provides detailed logging:
- Connection status
- Migration progress per table
- Error details with context
- Success confirmation

## Schema Highlights

### New Features Added

1. **Enhanced Patient Management**
   ```prisma
   model Patient {
     id              String   @id @default(cuid())
     patientUniqueId Int      @unique @default(autoincrement())
     // ... comprehensive patient fields
   }
   ```

2. **Comprehensive Staff System**
   ```prisma
   model Staff {
     id                    String   @id @default(cuid())
     userId                String   @unique
     // ... detailed staff information
   }
   ```

3. **Advanced Medical Records**
   ```prisma
   model MedicalRecord {
     // ... with proper relationships and tracking
   }
   ```

## Support

If you encounter issues during migration:

1. Check the console logs for detailed error messages
2. Verify your database connections
3. Ensure all prerequisites are met
4. Review the data mapping functions

The migration preserves all your existing data while providing a modern, scalable database structure for your hospital management system.