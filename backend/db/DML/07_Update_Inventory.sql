-- 1. Add the column as nullable first
ALTER TABLE Inventory ADD COLUMN IsDeleted INT;

-- 2. Update existing rows to point to a valid Size ID (e.g., ID 1)
UPDATE Inventory SET IsDeleted = 0;

-- 3. Modify the column to be NOT NULL
ALTER TABLE Inventory MODIFY COLUMN IsDeleted INT NOT NULL;