from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class Product(Base):
    """Product model"""
    __tablename__ = "Product"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(100))
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
    IsDeleted = Column(Integer, default=0)
