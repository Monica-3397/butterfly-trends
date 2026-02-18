from sqlalchemy import Column, Integer, String
from db_connection.database import Base


class Vendor(Base):
    """Vendor model"""
    __tablename__ = "Vendor"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(50))
    ProductId = Column(Integer)
    Mode = Column(String(50))
    Phone = Column(Integer)
