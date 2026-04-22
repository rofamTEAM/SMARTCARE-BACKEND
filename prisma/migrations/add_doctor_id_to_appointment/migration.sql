-- Add doctor_id field to appointment table (if not exists)
ALTER TABLE "appointment" ADD COLUMN IF NOT EXISTS "doctor_id" INTEGER;

-- Create index for faster queries (if not exists)
CREATE INDEX IF NOT EXISTS "appointment_doctor_id_idx" ON "appointment"("doctor_id");
