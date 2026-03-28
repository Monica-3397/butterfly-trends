CREATE TABLE Product (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    IsDeleted INT NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);

CREATE TABLE User_Role (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(10) NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);

CREATE TABLE Product_Size (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(10) NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);

CREATE TABLE Colour (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(10) NOT NULL,
    IsDeleted INT NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);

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

CREATE TABLE Inventory (
    ID INT NOT NULL AUTO_INCREMENT,
    ProductID INT NOT NULL,
    ColourID INT NOT NULL,
    Product_Size INT NOT NULL,
    Quantity INT NOT NULL,
    IsDeleted INT NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID),
    CONSTRAINT FK_Inventory_Product FOREIGN KEY (ProductID) REFERENCES Product(ID),
    CONSTRAINT FK_Inventory_Colour FOREIGN KEY (ColourID) REFERENCES Colour(ID),
    CONSTRAINT FK_Inventory_Product_Size FOREIGN KEY (Product_Size) REFERENCES Product_Size(ID)
);

CREATE TABLE Vendor (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    ProductID INT NOT NULL,
    Mode VARCHAR(50) NOT NULL,
    Phone VARCHAR(20),
    PRIMARY KEY (ID),
    CONSTRAINT FK_Vendor_Product FOREIGN KEY (ProductID) REFERENCES Product(ID)
);

CREATE TABLE Product_Order (
    ID INT NOT NULL AUTO_INCREMENT,
    ProductId INT NOT NULL,
    ColourId INT NOT NULL,
    ProductSizeId INT NOT NULL,   
    CustomerId INT NOT NULL, 
    Quantity INT NOT NULL,
    CustomMessage VARCHAR(150),
    IsDeleted INT NOT NULL DEFAULT 0,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID),
    CONSTRAINT FK_ProductOrder_Product FOREIGN KEY (ProductId) REFERENCES Product(ID),
    CONSTRAINT FK_ProductOrder_Colour FOREIGN KEY (ColourId) REFERENCES Colour(ID),
    CONSTRAINT FK_ProductOrder_ProductSize FOREIGN KEY (ProductSizeId) REFERENCES Product_Size(ID),
    CONSTRAINT FK_ProductOrder_Customer FOREIGN KEY (CustomerId) REFERENCES Customer(ID)
);

CREATE TABLE User (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    Username VARCHAR(20),
    Password VARCHAR(255),
    UserRoleId INT NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID),
    CONSTRAINT FK_User_Role FOREIGN KEY (UserRoleId) REFERENCES User_Role(Id)
);
