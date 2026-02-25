from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class Colour(Base):
    """Colour model"""
    __tablename__ = "Colour"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(10))
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
    IsDeleted = Column(Integer, default=0)
