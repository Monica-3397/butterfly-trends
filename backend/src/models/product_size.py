from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class ProductSize(Base):
    """ProductSize model"""
    __tablename__ = "Product_Size"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(10))
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
