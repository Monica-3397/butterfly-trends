-- 1. Add the column as nullable first
ALTER TABLE Inventory ADD COLUMN Product_Size INT;

-- 2. Update existing rows to point to a valid Size ID (e.g., ID 1)
UPDATE Inventory SET Product_Size = 1;

-- 3. Modify the column to be NOT NULL
ALTER TABLE Inventory MODIFY COLUMN Product_Size INT NOT NULL;

-- 4. Add the constraint
ALTER TABLE Inventory
ADD CONSTRAINT FK_Inventory_Size 
FOREIGN KEY (Product_Size) REFERENCES Product_Size(ID);