from sqlalchemy import Column, Integer, String, Float, ForeignKey
from database import Base

class Station(Base):
    __tablename__ = "stations"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True)
    title = Column(String, index=True)
    city = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    address = Column(String, nullable=True)

class Train(Base):
    __tablename__ = "trains"
    id = Column(Integer, primary_key=True, index=True)
    train_number = Column(String, index=True)
    train_type = Column(String)
    from_station_id = Column(Integer, ForeignKey("stations.id"))
    to_station_id = Column(Integer, ForeignKey("stations.id"), nullable=True)
    departure_time = Column(String)
    arrival_time = Column(String)
    duration = Column(String)
    price = Column(Integer)
    platform = Column(String, nullable=True)