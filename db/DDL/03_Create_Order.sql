CREATE TABLE Order (
    ID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    ProductID INT NOT NULL,
    Quantity INT NOT NULL,
    CustomMessage VARCHAR(150),
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    CONSTRAINT FK_Order_Product FOREIGN KEY (ProductID) REFERENCES Product(ID)
);