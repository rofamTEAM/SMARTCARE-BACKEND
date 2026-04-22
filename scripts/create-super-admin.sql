-- Create Super Admin Account
-- Email: admin@smartcare.com
-- Username: admin
-- Password: Admin@123456 (hashed with bcrypt)
-- Role: SUPER_ADMIN

-- Hash generated with: bcrypt.hash('Admin@123456', 10)
-- Result: $2a$10$KCgH.7qmTdUOHEcTfEvpSOh5qOgul11S48ZaksoxmrjpVj4YMj53u

INSERT INTO "users" (
  "user_id",
  "username",
  "password",
  "role",
  "childs",
  "verification_code",
  "is_active",
  "email_verified",
  "created_at"
) VALUES (
  1,
  'admin@smartcare.com',
  '$2a$10$KCgH.7qmTdUOHEcTfEvpSOh5qOgul11S48ZaksoxmrjpVj4YMj53u',
  'SUPER_ADMIN',
  '',
  'verified',
  'yes',
  true,
  NOW()
) ON CONFLICT DO NOTHING;

-- Verify the account was created
SELECT id, username, role, is_active, email_verified FROM "users" WHERE username = 'admin@smartcare.com';
