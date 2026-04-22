-- Create role_permissions table (if not exists)
CREATE TABLE IF NOT EXISTS "role_permissions" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "role" VARCHAR(50) NOT NULL,
  "feature" VARCHAR(100) NOT NULL,
  "can_view" BOOLEAN NOT NULL DEFAULT false,
  "can_create" BOOLEAN NOT NULL DEFAULT false,
  "can_edit" BOOLEAN NOT NULL DEFAULT false,
  "can_delete" BOOLEAN NOT NULL DEFAULT false,
  "can_approve" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "updated_by" INTEGER,
  CONSTRAINT "role_permissions_role_feature_key" UNIQUE("role", "feature")
);

-- Create user_feature_access table (if not exists)
CREATE TABLE IF NOT EXISTS "user_feature_access" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "user_id" INTEGER NOT NULL,
  "feature" VARCHAR(100) NOT NULL,
  "step" VARCHAR(100),
  "is_allowed" BOOLEAN NOT NULL DEFAULT true,
  "reason" VARCHAR(255),
  "granted_by" INTEGER,
  "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revoked_at" TIMESTAMP(3),
  CONSTRAINT "user_feature_access_user_id_feature_step_key" UNIQUE("user_id", "feature", "step"),
  CONSTRAINT "user_feature_access_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE
);

-- Create feature_definitions table (if not exists)
CREATE TABLE IF NOT EXISTS "feature_definitions" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "name" VARCHAR(100) NOT NULL UNIQUE,
  "description" VARCHAR(255),
  "module" VARCHAR(50) NOT NULL,
  "steps" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance (if not exists)
CREATE INDEX IF NOT EXISTS "role_permissions_role_idx" ON "role_permissions"("role");
CREATE INDEX IF NOT EXISTS "role_permissions_feature_idx" ON "role_permissions"("feature");
CREATE INDEX IF NOT EXISTS "user_feature_access_user_id_idx" ON "user_feature_access"("user_id");
CREATE INDEX IF NOT EXISTS "user_feature_access_feature_idx" ON "user_feature_access"("feature");
CREATE INDEX IF NOT EXISTS "feature_definitions_module_idx" ON "feature_definitions"("module");

-- Insert default features for appointments (if not exists)
INSERT INTO "feature_definitions" ("name", "module", "description", "steps", "is_active") VALUES
('appointment_view', 'appointments', 'View appointments', '["list", "view_details"]', true),
('appointment_create', 'appointments', 'Create new appointments', '["select_doctor", "enter_details", "confirm"]', true),
('appointment_edit', 'appointments', 'Edit appointments', '["select_appointment", "modify_details", "save"]', true),
('appointment_approve', 'appointments', 'Approve appointments', '["review", "approve"]', true),
('appointment_cancel', 'appointments', 'Cancel appointments', '["select_appointment", "enter_reason", "confirm"]', true)
ON CONFLICT DO NOTHING;

-- Insert default features for receptionist (if not exists)
INSERT INTO "feature_definitions" ("name", "module", "description", "steps", "is_active") VALUES
('receptionist_dashboard', 'receptionist', 'Access receptionist dashboard', '["view_queue", "manage_patients"]', true),
('patient_registration', 'receptionist', 'Register new patients', '["enter_details", "verify", "confirm"]', true),
('check_in', 'receptionist', 'Check in patients', '["scan_id", "verify", "confirm"]', true),
('queue_management', 'receptionist', 'Manage patient queue', '["view_queue", "prioritize", "call_next"]', true)
ON CONFLICT DO NOTHING;

-- Insert default features for doctor (if not exists)
INSERT INTO "feature_definitions" ("name", "module", "description", "steps", "is_active") VALUES
('doctor_dashboard', 'doctor', 'Access doctor dashboard', '["view_appointments", "view_patients"]', true),
('patient_consultation', 'doctor', 'Conduct patient consultation', '["review_history", "examine", "prescribe"]', true),
('prescription_create', 'doctor', 'Create prescriptions', '["select_medicine", "set_dosage", "confirm"]', true),
('diagnosis_record', 'doctor', 'Record diagnosis', '["enter_diagnosis", "add_notes", "save"]', true)
ON CONFLICT DO NOTHING;

-- Insert default features for user/patient (if not exists)
INSERT INTO "feature_definitions" ("name", "module", "description", "steps", "is_active") VALUES
('user_dashboard', 'user', 'Access user dashboard', '["view_appointments", "view_history"]', true),
('book_appointment', 'user', 'Book appointments', '["select_doctor", "choose_date", "confirm"]', true),
('view_medical_history', 'user', 'View medical history', '["view_records", "download"]', true),
('manage_profile', 'user', 'Manage user profile', '["edit_details", "update_photo", "save"]', true)
ON CONFLICT DO NOTHING;

-- Set default role permissions for SUPER_ADMIN (if not exists)
INSERT INTO "role_permissions" ("role", "feature", "can_view", "can_create", "can_edit", "can_delete", "can_approve", "updated_at") VALUES
('SUPER_ADMIN', 'appointment_view', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'appointment_create', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'appointment_edit', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'appointment_approve', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'appointment_cancel', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'receptionist_dashboard', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'patient_registration', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'check_in', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'queue_management', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'doctor_dashboard', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'patient_consultation', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'prescription_create', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'diagnosis_record', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'user_dashboard', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'book_appointment', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'view_medical_history', true, true, true, true, true, CURRENT_TIMESTAMP),
('SUPER_ADMIN', 'manage_profile', true, true, true, true, true, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

-- Set default role permissions for DOCTOR (if not exists)
INSERT INTO "role_permissions" ("role", "feature", "can_view", "can_create", "can_edit", "can_delete", "can_approve", "updated_at") VALUES
('DOCTOR', 'appointment_view', true, false, false, false, false, CURRENT_TIMESTAMP),
('DOCTOR', 'doctor_dashboard', true, true, true, false, false, CURRENT_TIMESTAMP),
('DOCTOR', 'patient_consultation', true, true, true, false, false, CURRENT_TIMESTAMP),
('DOCTOR', 'prescription_create', true, true, true, false, false, CURRENT_TIMESTAMP),
('DOCTOR', 'diagnosis_record', true, true, true, false, false, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

-- Set default role permissions for RECEPTIONIST (if not exists)
INSERT INTO "role_permissions" ("role", "feature", "can_view", "can_create", "can_edit", "can_delete", "can_approve", "updated_at") VALUES
('RECEPTIONIST', 'appointment_view', true, true, true, false, false, CURRENT_TIMESTAMP),
('RECEPTIONIST', 'appointment_create', true, true, true, false, false, CURRENT_TIMESTAMP),
('RECEPTIONIST', 'receptionist_dashboard', true, true, true, false, false, CURRENT_TIMESTAMP),
('RECEPTIONIST', 'patient_registration', true, true, true, false, false, CURRENT_TIMESTAMP),
('RECEPTIONIST', 'check_in', true, true, true, false, false, CURRENT_TIMESTAMP),
('RECEPTIONIST', 'queue_management', true, true, true, false, false, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

-- Set default role permissions for USER/PATIENT (if not exists)
INSERT INTO "role_permissions" ("role", "feature", "can_view", "can_create", "can_edit", "can_delete", "can_approve", "updated_at") VALUES
('USER', 'user_dashboard', true, false, false, false, false, CURRENT_TIMESTAMP),
('USER', 'book_appointment', true, true, false, false, false, CURRENT_TIMESTAMP),
('USER', 'view_medical_history', true, false, false, false, false, CURRENT_TIMESTAMP),
('USER', 'manage_profile', true, true, true, false, false, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;
