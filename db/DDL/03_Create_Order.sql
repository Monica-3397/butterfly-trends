CREATE TABLE Product_Order (
    ID INT NOT NULL AUTO_INCREMENT,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL,
    CustomMessage VARCHAR(150),
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID),
    CONSTRAINT FK_Order_Product FOREIGN KEY (ProductID) REFERENCES Product(ID)
);