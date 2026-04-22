-- Insert Super Admin Account
-- Email: admin@smartcare.com
-- Password: Admin@123456 (hashed with bcrypt)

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
  999999,
  'admin@smartcare.com',
  '$2a$10$KCgH.7qmTdUOHEcTfEvpSOh5qOgul11S48ZaksoxmrjpVj4YMj53u',
  'SUPER_ADMIN',
  '',
  'verified',
  'yes',
  true,
  NOW()
);

-- Verify the account was created
SELECT id, username, role, is_active FROM "users" WHERE username = 'admin@smartcare.com';
