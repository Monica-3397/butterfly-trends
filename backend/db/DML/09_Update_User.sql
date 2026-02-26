-- 1. Add the column as nullable first
ALTER TABLE User ADD COLUMN User_Role INT;

-- 2. Update existing rows to point to a valid Size ID (e.g., ID 1)
UPDATE User SET User_Role = 1;

-- 3. Modify the column to be NOT NULL
ALTER TABLE User MODIFY COLUMN User_Role INT NOT NULL;

-- 4. Add the constraint
ALTER TABLE User
ADD CONSTRAINT FK_User_Role 
FOREIGN KEY (User_Role) REFERENCES User_Role(ID);