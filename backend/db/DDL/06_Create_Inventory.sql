CREATE TABLE Inventory (
    ID INT NOT NULL AUTO_INCREMENT,
    ProductID INT NOT NULL,
    ColourID INT NOT NULL,
    Quantity INT NOT NULL,
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID),
    CONSTRAINT FK_Inventory_Product FOREIGN KEY (ProductID) REFERENCES Product(ID),
    CONSTRAINT FK_Inventory_Colour FOREIGN KEY (ColourID) REFERENCES Colour(ID)
);