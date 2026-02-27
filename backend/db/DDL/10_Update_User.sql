-- Migration to increase Password column length to support bcrypt hashes
ALTER TABLE User MODIFY COLUMN Password VARCHAR(255);
