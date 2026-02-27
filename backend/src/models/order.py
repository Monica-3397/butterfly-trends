from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class Order(Base):
    """Order model"""
    __tablename__ = "Order"
    
    Id = Column(Integer, primary_key=True)
    ProductId = Column(Integer)
    ColourId = Column(Integer)
    ProductSizeId = Column(Integer)
    CustomerId = Column(Integer)
    Quantity = Column(Integer)
    CustomMessage = Column(String(150))
    IsDeleted = Column(Integer, default=0)
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
