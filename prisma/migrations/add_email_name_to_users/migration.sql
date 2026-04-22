-- Add email and name fields to users table
ALTER TABLE "users" ADD COLUMN "email" VARCHAR(255);
ALTER TABLE "users" ADD COLUMN "name" VARCHAR(255);
