-- Add temporary admin fields to users table
ALTER TABLE users ADD COLUMN is_temporary_admin BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN first_login_at TIMESTAMP;
