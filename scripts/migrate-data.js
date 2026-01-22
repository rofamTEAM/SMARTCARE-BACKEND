const { PrismaClient } = require('@prisma/client');
const mysql = require('mysql2/promise');

const prisma = new PrismaClient();

// MySQL connection configuration
const mysqlConfig = {
  host: 'localhost', // Update with your MySQL host
  user: 'root', // Update with your MySQL username
  password: '', // Update with your MySQL password
  database: 'rofatech_hospital' // Your old MySQL database name
};

async function migrateData() {
  let mysqlConnection;
  
  try {
    // Connect to MySQL
    mysqlConnection = await mysql.createConnection(mysqlConfig);
    console.log('Connected to MySQL database');

    // Migrate Departments
    await migrateDepartments(mysqlConnection);
    
    // Migrate Designations
    await migrateDesignations(mysqlConnection);
    
    // Migrate Staff
    await migrateStaff(mysqlConnection);
    
    // Migrate Patients
    await migratePatients(mysqlConnection);
    
    // Migrate Appointments
    await migrateAppointments(mysqlConnection);
    
    // Migrate Medicine Categories
    await migrateMedicineCategories(mysqlConnection);
    
    // Migrate Medicines
    await migrateMedicines(mysqlConnection);
    
    // Migrate Charge Categories
    await migrateChargeCategories(mysqlConnection);
    
    // Migrate Charges
    await migrateCharges(mysqlConnection);
    
    // Migrate OPD Details
    await migrateOpdDetails(mysqlConnection);
    
    // Migrate IPD Details
    await migrateIpdDetails(mysqlConnection);
    
    // Migrate Bed Groups and Beds
    await migrateBedManagement(mysqlConnection);
    
    // Migrate Blood Bank
    await migrateBloodBank(mysqlConnection);
    
    // Migrate Pathology
    await migratePathology(mysqlConnection);
    
    // Migrate Radiology
    await migrateRadiology(mysqlConnection);
    
    // Migrate Pharmacy
    await migratePharmacy(mysqlConnection);
    
    console.log('Data migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    if (mysqlConnection) {
      await mysqlConnection.end();
    }
    await prisma.$disconnect();
  }
}

async function migrateDepartments(mysqlConnection) {
  console.log('Migrating departments...');
  
  const [departments] = await mysqlConnection.execute(
    'SELECT * FROM department WHERE is_active = "yes"'
  );
  
  for (const dept of departments) {
    await prisma.department.create({
      data: {
        departmentName: dept.department_name,
        isActive: true
      }
    });
  }
  
  console.log(`Migrated ${departments.length} departments`);
}

async function migrateDesignations(mysqlConnection) {
  console.log('Migrating designations...');
  
  const [designations] = await mysqlConnection.execute(
    'SELECT * FROM staff_designation WHERE is_active = "yes"'
  );
  
  for (const designation of designations) {
    await prisma.designation.create({
      data: {
        designation: designation.designation,
        isActive: true
      }
    });
  }
  
  console.log(`Migrated ${designations.length} designations`);
}

async function migrateStaff(mysqlConnection) {
  console.log('Migrating staff...');
  
  const [staff] = await mysqlConnection.execute(`
    SELECT s.*, sr.role_id, r.name as role_name 
    FROM staff s 
    LEFT JOIN staff_roles sr ON s.id = sr.staff_id 
    LEFT JOIN roles r ON sr.role_id = r.id 
    WHERE s.is_active = 1
  `);
  
  for (const member of staff) {
    // Create user first
    const user = await prisma.user.create({
      data: {
        email: member.email,
        password: member.password,
        name: member.name,
        role: mapRole(member.role_name),
        isActive: true
      }
    });
    
    // Create staff profile
    await prisma.staff.create({
      data: {
        userId: user.id,
        employeeId: member.employee_id || `EMP-${member.id}`,
        department: member.department || 'General',
        designation: member.designation || 'Staff',
        qualification: member.qualification,
        workExperience: member.work_exp,
        specialization: member.specialization,
        surname: member.surname,
        fatherName: member.father_name,
        motherName: member.mother_name,
        contactNo: member.contact_no,
        emergencyContactNo: member.emergency_contact_no,
        dateOfBirth: member.dob ? new Date(member.dob) : null,
        maritalStatus: member.marital_status,
        dateOfJoining: member.date_of_joining ? new Date(member.date_of_joining) : null,
        dateOfLeaving: member.date_of_leaving && member.date_of_leaving !== '0000-00-00' ? new Date(member.date_of_leaving) : null,
        localAddress: member.local_address,
        permanentAddress: member.permanent_address,
        note: member.note,
        image: member.image,
        gender: mapGender(member.gender),
        bloodGroup: member.blood_group,
        accountTitle: member.account_title,
        bankAccountNo: member.bank_account_no,
        bankName: member.bank_name,
        ifscCode: member.ifsc_code,
        bankBranch: member.bank_branch,
        payScale: member.payscale,
        basicSalary: member.basic_salary ? parseFloat(member.basic_salary) : null,
        epfNo: member.epf_no,
        contractType: member.contract_type,
        shift: member.shift,
        location: member.location,
        facebook: member.facebook,
        twitter: member.twitter,
        linkedin: member.linkedin,
        instagram: member.instagram,
        resume: member.resume,
        joiningLetter: member.joining_letter,
        resignationLetter: member.resignation_letter,
        otherDocumentName: member.other_document_name,
        otherDocumentFile: member.other_document_file,
        verificationCode: member.verification_code
      }
    });
  }
  
  console.log(`Migrated ${staff.length} staff members`);
}

async function migratePatients(mysqlConnection) {
  console.log('Migrating patients...');
  
  const [patients] = await mysqlConnection.execute(
    'SELECT * FROM patients WHERE is_active = "yes"'
  );
  
  // Create a default user for patient creation tracking
  let defaultUser = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' }
  });
  
  if (!defaultUser) {
    defaultUser = await prisma.user.create({
      data: {
        email: 'admin@hospital.com',
        password: '$2y$10$defaulthash',
        name: 'System Admin',
        role: 'SUPER_ADMIN'
      }
    });
  }
  
  for (const patient of patients) {
    await prisma.patient.create({
      data: {
        patientUniqueId: patient.patient_unique_id,
        patientName: patient.patient_name,
        age: patient.age,
        month: patient.month,
        image: patient.image,
        mobileNo: patient.mobileno,
        email: patient.email,
        dateOfBirth: patient.dob && patient.dob !== '0000-00-00' ? new Date(patient.dob) : null,
        gender: mapGender(patient.gender),
        maritalStatus: patient.marital_status,
        bloodGroup: patient.blood_group,
        address: patient.address,
        guardianName: patient.guardian_name,
        guardianPhone: patient.guardian_phone,
        guardianAddress: patient.guardian_address,
        guardianEmail: patient.guardian_email,
        isActive: patient.is_active === 'yes',
        discharged: patient.discharged,
        patientType: patient.patient_type,
        creditLimit: patient.credit_limit,
        organisation: patient.organisation,
        knownAllergies: patient.known_allergies,
        oldPatient: patient.old_patient,
        note: patient.note,
        isIpd: patient.is_ipd,
        appKey: patient.app_key,
        admissionDate: patient.admission_date,
        createdById: defaultUser.id
      }
    });
  }
  
  console.log(`Migrated ${patients.length} patients`);
}

async function migrateAppointments(mysqlConnection) {
  console.log('Migrating appointments...');
  
  const [appointments] = await mysqlConnection.execute(`
    SELECT a.*, p.id as patient_prisma_id 
    FROM appointment a 
    LEFT JOIN patients old_p ON a.patient_id = old_p.id 
    LEFT JOIN patients p ON old_p.patient_unique_id = p.patientUniqueId
  `);
  
  const defaultUser = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' }
  });
  
  for (const appointment of appointments) {
    if (appointment.patient_prisma_id) {
      await prisma.appointment.create({
        data: {
          patientId: appointment.patient_prisma_id,
          appointmentNo: appointment.appointment_no,
          dateTime: new Date(appointment.date),
          patientName: appointment.patient_name,
          gender: appointment.gender,
          email: appointment.email,
          mobileNo: appointment.mobileno,
          doctor: appointment.doctor,
          amount: appointment.amount,
          message: appointment.message,
          appointmentStatus: mapAppointmentStatus(appointment.appointment_status),
          source: appointment.source,
          isOpd: appointment.is_opd,
          isIpd: appointment.is_ipd,
          age: appointment.age,
          address: appointment.address,
          createdById: defaultUser.id
        }
      });
    }
  }
  
  console.log(`Migrated ${appointments.length} appointments`);
}

async function migrateMedicineCategories(mysqlConnection) {
  console.log('Migrating medicine categories...');
  
  const [categories] = await mysqlConnection.execute(
    'SELECT * FROM medicine_category'
  );
  
  for (const category of categories) {
    await prisma.medicineCategory.create({
      data: {
        medicineCategory: category.medicine_category
      }
    });
  }
  
  console.log(`Migrated ${categories.length} medicine categories`);
}

async function migrateMedicines(mysqlConnection) {
  console.log('Migrating medicines...');
  
  const [medicines] = await mysqlConnection.execute(`
    SELECT p.*, mc.id as category_prisma_id 
    FROM pharmacy p 
    LEFT JOIN medicine_category old_mc ON p.medicine_category_id = old_mc.id 
    LEFT JOIN medicine_categories mc ON old_mc.medicine_category = mc.medicineCategory
  `);
  
  for (const medicine of medicines) {
    if (medicine.category_prisma_id) {
      await prisma.medicine.create({
        data: {
          medicineName: medicine.medicine_name,
          medicineCategoryId: medicine.category_prisma_id,
          medicineImage: medicine.medicine_image,
          medicineCompany: medicine.medicine_company,
          medicineComposition: medicine.medicine_composition,
          medicineGroup: medicine.medicine_group,
          unit: medicine.unit,
          minLevel: medicine.min_level,
          reorderLevel: medicine.reorder_level,
          vat: medicine.vat,
          unitPacking: medicine.unit_packing,
          supplier: medicine.supplier,
          vatAc: medicine.vat_ac,
          note: medicine.note,
          isActive: medicine.is_active !== ''
        }
      });
    }
  }
  
  console.log(`Migrated ${medicines.length} medicines`);
}

async function migrateChargeCategories(mysqlConnection) {
  console.log('Migrating charge categories...');
  
  const [categories] = await mysqlConnection.execute(
    'SELECT * FROM charge_categories'
  );
  
  for (const category of categories) {
    await prisma.chargeCategories.create({
      data: {
        name: category.name,
        description: category.description,
        chargeType: category.charge_type
      }
    });
  }
  
  console.log(`Migrated ${categories.length} charge categories`);
}

async function migrateCharges(mysqlConnection) {
  console.log('Migrating charges...');
  
  const [charges] = await mysqlConnection.execute(`
    SELECT c.*, cc.id as category_prisma_id 
    FROM charges c 
    LEFT JOIN charge_categories old_cc ON c.charge_category = old_cc.name 
    LEFT JOIN charge_categories cc ON old_cc.name = cc.name
  `);
  
  for (const charge of charges) {
    if (charge.category_prisma_id) {
      await prisma.charges.create({
        data: {
          chargeType: charge.charge_type,
          chargeCategory: charge.category_prisma_id,
          description: charge.description,
          code: charge.code,
          standardCharge: charge.standard_charge,
          date: charge.date && charge.date !== '0000-00-00' ? new Date(charge.date) : null,
          status: charge.status
        }
      });
    }
  }
  
  console.log(`Migrated ${charges.length} charges`);
}

async function migrateOpdDetails(mysqlConnection) {
  console.log('Migrating OPD details...');
  
  const [opdDetails] = await mysqlConnection.execute(`
    SELECT o.*, p.id as patient_prisma_id, s.id as doctor_prisma_id 
    FROM opd_details o 
    LEFT JOIN patients old_p ON o.patient_id = old_p.id 
    LEFT JOIN patients p ON old_p.patient_unique_id = p.patientUniqueId 
    LEFT JOIN staff s ON o.cons_doctor = s.id
  `);
  
  const defaultUser = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' }
  });
  
  for (const opd of opdDetails) {
    if (opd.patient_prisma_id && opd.doctor_prisma_id) {
      await prisma.opdDetails.create({
        data: {
          patientId: opd.patient_prisma_id,
          opdNo: opd.opd_no,
          appointmentDate: new Date(opd.appointment_date),
          caseType: opd.case_type,
          casualty: opd.casualty,
          symptoms: opd.symptoms,
          bp: opd.bp,
          height: opd.height,
          weight: opd.weight,
          knownAllergies: opd.known_allergies,
          noteRemark: opd.note_remark,
          refference: opd.refference,
          consultantDoctor: opd.doctor_prisma_id,
          amount: parseFloat(opd.amount) || 0,
          tax: parseFloat(opd.tax) || 0,
          paymentMode: opd.payment_mode,
          headerNote: opd.header_note,
          footerNote: opd.footer_note,
          createdById: defaultUser.id
        }
      });
    }
  }
  
  console.log(`Migrated ${opdDetails.length} OPD details`);
}

async function migrateIpdDetails(mysqlConnection) {
  console.log('Migrating IPD details...');
  
  const [ipdDetails] = await mysqlConnection.execute(`
    SELECT i.*, p.id as patient_prisma_id, s.id as doctor_prisma_id 
    FROM ipd_details i 
    LEFT JOIN patients old_p ON i.patient_id = old_p.id 
    LEFT JOIN patients p ON old_p.patient_unique_id = p.patientUniqueId 
    LEFT JOIN staff s ON i.cons_doctor = s.id
  `);
  
  for (const ipd of ipdDetails) {
    if (ipd.patient_prisma_id && ipd.doctor_prisma_id) {
      await prisma.ipdDetails.create({
        data: {
          patientId: ipd.patient_prisma_id,
          height: ipd.height,
          weight: ipd.weight,
          bp: ipd.bp,
          ipdNo: ipd.ipd_no,
          room: ipd.room,
          bed: ipd.bed,
          bedGroupId: ipd.bed_group_id,
          caseType: ipd.case_type,
          casualty: ipd.casualty,
          symptoms: ipd.symptoms,
          knownAllergies: ipd.known_allergies,
          note: ipd.note,
          refference: ipd.refference,
          consultantDoctor: ipd.doctor_prisma_id,
          amount: ipd.amount,
          creditLimit: ipd.credit_limit,
          tax: ipd.tax,
          paymentMode: ipd.payment_mode,
          dateTime: new Date(ipd.date),
          discharged: ipd.discharged,
          dischargedDate: ipd.discharged_date && ipd.discharged_date !== '0000-00-00' ? new Date(ipd.discharged_date) : null
        }
      });
    }
  }
  
  console.log(`Migrated ${ipdDetails.length} IPD details`);
}

async function migrateBedManagement(mysqlConnection) {
  console.log('Migrating bed management...');
  
  // Migrate bed groups
  const [bedGroups] = await mysqlConnection.execute(
    'SELECT * FROM bed_group'
  );
  
  for (const group of bedGroups) {
    await prisma.bedGroup.create({
      data: {
        name: group.name,
        description: group.description,
        floor: group.floor,
        isActive: group.is_active === 1
      }
    });
  }
  
  // Migrate bed types
  const [bedTypes] = await mysqlConnection.execute(
    'SELECT * FROM bed_type'
  );
  
  for (const type of bedTypes) {
    await prisma.bedType.create({
      data: {
        name: type.name
      }
    });
  }
  
  console.log(`Migrated ${bedGroups.length} bed groups and ${bedTypes.length} bed types`);
}

async function migrateBloodBank(mysqlConnection) {
  console.log('Migrating blood bank...');
  
  // Migrate blood bank status
  const [bloodStatus] = await mysqlConnection.execute(
    'SELECT * FROM blood_bank_status'
  );
  
  for (const status of bloodStatus) {
    await prisma.bloodBankStatus.create({
      data: {
        bloodGroup: status.blood_group,
        status: status.status
      }
    });
  }
  
  // Migrate blood donors
  const [donors] = await mysqlConnection.execute(
    'SELECT * FROM blood_donor'
  );
  
  for (const donor of donors) {
    await prisma.bloodDonor.create({
      data: {
        donorName: donor.donor_name,
        age: donor.age,
        month: donor.month,
        bloodGroup: donor.blood_group,
        gender: donor.gender,
        fatherName: donor.father_name,
        address: donor.address,
        contactNo: donor.contact_no
      }
    });
  }
  
  console.log(`Migrated ${bloodStatus.length} blood status records and ${donors.length} donors`);
}

async function migratePathology(mysqlConnection) {
  console.log('Migrating pathology...');
  
  // Migrate pathology categories
  const [categories] = await mysqlConnection.execute(
    'SELECT * FROM pathology_category'
  );
  
  for (const category of categories) {
    await prisma.pathologyCategory.create({
      data: {
        categoryName: category.category_name
      }
    });
  }
  
  console.log(`Migrated ${categories.length} pathology categories`);
}

async function migrateRadiology(mysqlConnection) {
  console.log('Migrating radiology...');
  
  // Create a default radiology category if none exists
  let radiologyCategory = await prisma.radiologyCategory.findFirst();
  if (!radiologyCategory) {
    radiologyCategory = await prisma.radiologyCategory.create({
      data: {
        categoryName: 'General Radiology'
      }
    });
  }
  
  console.log('Migrated radiology setup');
}

async function migratePharmacy(mysqlConnection) {
  console.log('Migrating pharmacy...');
  
  // Migrate supplier categories
  const [suppliers] = await mysqlConnection.execute(
    'SELECT * FROM supplier_category'
  );
  
  for (const supplier of suppliers) {
    await prisma.supplierCategory.create({
      data: {
        supplierCategory: supplier.supplier_category,
        contact: supplier.contact,
        supplierPerson: supplier.supplier_person,
        supplierPersonContact: supplier.supplier_person_contact,
        address: supplier.address
      }
    });
  }
  
  console.log(`Migrated ${suppliers.length} supplier categories`);
}

// Helper functions
function mapRole(roleName) {
  const roleMap = {
    'Super Admin': 'SUPER_ADMIN',
    'Admin': 'ADMIN',
    'Doctor': 'DOCTOR',
    'Nurse': 'NURSE',
    'Pharmacist': 'PHARMACIST',
    'Pathologist': 'PATHOLOGIST',
    'Radiologist': 'RADIOLOGIST',
    'Receptionist': 'RECEPTIONIST',
    'Accountant': 'ACCOUNTANT',
    'Physiotherapist': 'PHYSIOTHERAPIST',
    'Gynaecology': 'GYNAECOLOGIST',
    'Pediatric': 'PEDIATRICIAN'
  };
  
  return roleMap[roleName] || 'USER';
}

function mapGender(gender) {
  if (!gender) return null;
  
  const genderMap = {
    'Male': 'MALE',
    'Female': 'FEMALE',
    'male': 'MALE',
    'female': 'FEMALE'
  };
  
  return genderMap[gender] || 'OTHER';
}

function mapAppointmentStatus(status) {
  const statusMap = {
    'approved': 'APPROVED',
    'scheduled': 'SCHEDULED',
    'confirmed': 'CONFIRMED',
    'completed': 'COMPLETED',
    'cancelled': 'CANCELLED'
  };
  
  return statusMap[status] || 'SCHEDULED';
}

// Run migration
migrateData().catch(console.error);