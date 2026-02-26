-- 1. Add the column as nullable first
ALTER TABLE User ADD COLUMN UserRoleId INT;

-- 2. Update existing rows to point to a valid Size ID (e.g., ID 1)
UPDATE User SET UserRoleId = 1;

-- 3. Modify the column to be NOT NULL
ALTER TABLE User MODIFY COLUMN UserRoleId INT NOT NULL;

-- 4. Add the constraint
ALTER TABLE User
ADD CONSTRAINT FK_User_Role 
FOREIGN KEY (UserRoleId) REFERENCES User_Role(Id);