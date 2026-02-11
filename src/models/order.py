from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class Order(Base):
    """Order model"""
    __tablename__ = "Order"
    
    Id = Column(Integer, primary_key=True)
    ProductId = Column(Integer)
    Quantity = Column(Integer)
    CustomMessage = Column(String(150))
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
