-- 1. Add the column as nullable first
ALTER TABLE Product ADD COLUMN IsDeleted INT;

-- 2. Update existing rows to point to a valid Size ID (e.g., ID 1)
UPDATE Product SET IsDeleted = 0;

-- 3. Modify the column to be NOT NULL
ALTER TABLE Product MODIFY COLUMN IsDeleted INT NOT NULL;