from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class UserRole(Base):
    """User Role model"""
    __tablename__ = "User_Role"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(10))
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)