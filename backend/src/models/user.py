from sqlalchemy import Column, Integer, String, DateTime
from db_connection.database import Base


class User(Base):
    """User model"""
    __tablename__ = "User"
    
    Id = Column(Integer, primary_key=True)
    Name = Column(String(50))
    Username = Column(String(20))
    Password = Column(String(255))
    UserRoleId = Column(Integer)
    CreatedBy = Column(Integer)
    CreatedDate = Column(DateTime)
    UpdatedBy = Column(Integer)
    UpdatedDate = Column(DateTime)
