from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class Customer(Base):
    """Customer model"""
    __tablename__ = "Customer"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(50))
    Email = Column(String(50))
    Phone = Column(Integer)
    Address = Column(String(200))
    PaymentMode = Column(String(10))
    PaidStatus = Column(String(1))
    IsDeleted = Column(Integer, default=0)
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
