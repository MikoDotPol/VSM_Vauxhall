from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

import models, schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Station VSM API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    db = next(get_db())
    
    if db.query(models.Station).count() == 0:
        stations = [
            models.Station(code='s2000001', title='Ленинградский вокзал', city='Москва', latitude=55.7756, longitude=37.6543, address='Комсомольская площадь, 3'),
            models.Station(code='s2000002', title='Курский вокзал', city='Москва', latitude=55.7522, longitude=37.6633, address='Земляной Вал, 29'),
            models.Station(code='s2000003', title='Казанский вокзал', city='Москва', latitude=55.7765, longitude=37.6563, address='Комсомольская площадь, 2'),
            models.Station(code='s2000004', title='Ярославский вокзал', city='Москва', latitude=55.7763, longitude=37.6583, address='Комсомольская площадь, 5'),
            models.Station(code='s2000005', title='Московский вокзал', city='Санкт-Петербург', latitude=59.9275, longitude=30.3609, address='Невский проспект, 85'),
            models.Station(code='s2000006', title='Ладожский вокзал', city='Санкт-Петербург', latitude=59.9301, longitude=30.4894, address='Заневский проспект, 73'),
            models.Station(code='s2000007', title='Московский вокзал', city='Нижний Новгород', latitude=56.3105, longitude=43.9981, address='Революционная улица, 53'),
            models.Station(code='s2000008', title='Казань-Пассажирская', city='Казань', latitude=55.7761, longitude=49.1019, address='Привокзальная площадь, 1'),
        ]
        db.add_all(stations)
        db.commit()
        
        msk_len = db.query(models.Station).filter(models.Station.code == 's2000001').first()
        msk_kur = db.query(models.Station).filter(models.Station.code == 's2000002').first()
        msk_kaz = db.query(models.Station).filter(models.Station.code == 's2000003').first()
        msk_yar = db.query(models.Station).filter(models.Station.code == 's2000004').first()
        spb_mos = db.query(models.Station).filter(models.Station.code == 's2000005').first()
        nn_mos = db.query(models.Station).filter(models.Station.code == 's2000007').first()
        kaz_pass = db.query(models.Station).filter(models.Station.code == 's2000008').first()
        
        trains = [
            models.Train(train_number='756A', train_type='Сапсан', from_station_id=msk_len.id, to_station_id=spb_mos.id, departure_time='08:00', arrival_time='12:30', duration='4 ч 30 мин', price=4500, platform='3'),
            models.Train(train_number='712', train_type='Ласточка', from_station_id=msk_kur.id, to_station_id=nn_mos.id, departure_time='09:15', arrival_time='12:45', duration='3 ч 30 мин', price=2100, platform='5'),
            models.Train(train_number='002М', train_type='Скорый поезд', from_station_id=msk_kaz.id, to_station_id=kaz_pass.id, departure_time='14:00', arrival_time='06:00', duration='16 ч 00 мин', price=3200, platform='7'),
            models.Train(train_number='6301', train_type='Электричка', from_station_id=msk_yar.id, to_station_id=None, departure_time='18:20', arrival_time='18:50', duration='30 мин', price=80, platform='2'),
        ]
        db.add_all(trains)
        db.commit()

@app.get("/api/stations/", response_model=List[schemas.StationResponse])
def get_stations(city: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Station)
    if city:
        query = query.filter(models.Station.city.ilike(f"%{city}%"))
    return query.all()

@app.get("/api/stations/{station_id}", response_model=schemas.StationResponse)
def get_station(station_id: int, db: Session = Depends(get_db)):
    station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    return station

@app.get("/api/schedule/", response_model=List[schemas.TrainResponse])
def get_schedule(
    from_station: Optional[str] = None,
    to_station: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Train)
    
    if from_station:
        from_stations = db.query(models.Station.id).filter(models.Station.title.ilike(f"%{from_station}%")).subquery()
        query = query.filter(models.Train.from_station_id.in_(from_stations))
    
    if to_station:
        to_stations = db.query(models.Station.id).filter(models.Station.title.ilike(f"%{to_station}%")).subquery()
        query = query.filter(models.Train.to_station_id.in_(to_stations))
    
    trains = query.all()
    
    result = []
    for train in trains:
        from_st = db.query(models.Station).filter(models.Station.id == train.from_station_id).first()
        to_st = db.query(models.Station).filter(models.Station.id == train.to_station_id).first() if train.to_station_id else None
        
        result.append({
            "id": train.id,
            "train_number": train.train_number,
            "train_type": train.train_type,
            "from_station": from_st.title if from_st else "Неизвестно",
            "to_station": to_st.title if to_st else "Неизвестно",
            "departure_time": train.departure_time,
            "arrival_time": train.arrival_time,
            "duration": train.duration,
            "price": train.price,
            "platform": train.platform,
        })
    
    return result