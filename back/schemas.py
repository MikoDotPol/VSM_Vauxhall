from pydantic import BaseModel
from typing import Optional

class StationResponse(BaseModel):
    id: int
    code: str
    title: str
    city: str
    latitude: float
    longitude: float
    address: Optional[str] = None

    class Config:
        from_attributes = True

class TrainResponse(BaseModel):
    id: int
    train_number: str
    train_type: str
    from_station: str
    to_station: str
    departure_time: str
    arrival_time: str
    duration: str
    price: int
    platform: Optional[str] = None

    class Config:
        from_attributes = True