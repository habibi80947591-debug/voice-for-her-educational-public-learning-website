-- Run once on an existing database before deploying email-based student login.
-- First check for duplicate student email addresses:
-- SELECT LOWER(email) AS email_key, COUNT(*) AS total FROM students GROUP BY LOWER(email) HAVING COUNT(*) > 1;
-- Resolve any duplicates before running the ALTER statement.
ALTER TABLE students ADD UNIQUE KEY uq_students_email (email);
