CREATE TABLE Customer (
    ID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    Name VARCHAR(50) NOT NULL,
    Email VARCHAR(50),
    Phone INT,
    Address VARCHAR(200) NOT NULL,
    PaymentMode VARCHAR(10) NOT NULL,
    PaidStatus VARCHAR(1) DEFAULT 'N',
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL
);