from sqlalchemy import Column, Integer, DateTime
from db_connection.database import Base


class Inventory(Base):
    """Inventory model"""
    __tablename__ = "Inventory"
    
    Id = Column(Integer, primary_key=True)
    ProductId = Column(Integer)
    ColourId = Column(Integer)
    Product_Size = Column(Integer)
    Quantity = Column(Integer)
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
    IsDeleted = Column(Integer, default=0)
