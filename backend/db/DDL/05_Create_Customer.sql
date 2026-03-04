CREATE TABLE Customer (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    Email VARCHAR(50),
    Phone VARCHAR(20),
    Address VARCHAR(200) NOT NULL,
    PaymentMode VARCHAR(10) NOT NULL,
    PaidStatus INT DEFAULT 0,
    IsDeleted INT NOT NULL DEFAULT 0,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);