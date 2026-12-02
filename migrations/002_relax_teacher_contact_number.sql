-- Contact numbers are no longer limited to 8-digit Singapore numbers.
ALTER TABLE teachers ALTER COLUMN contact_number TYPE VARCHAR(20);
