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