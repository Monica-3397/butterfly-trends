CREATE TABLE User (
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    Username VARCHAR(20),
    Password VARCHAR(15),
    CreatedBy INT NOT NULL,
    CreatedDate DATETIME NOT NULL,
    UpdatedBy INT NOT NULL,
    UpdatedDate DATETIME NOT NULL,
    PRIMARY KEY (ID)
);