const API_BASE_URL = 'http://localhost:8000/api';

export interface Station {
  id: number;
  code: string;
  title: string;
  city: string;
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Train {
  id: number;
  train_number: string;
  train_type: string;
  from_station: string;
  to_station: string;
  departure_time: string;
  arrival_time: string;
  duration: string;
  price: number;
  platform?: string;
}

export async function fetchStations(city?: string): Promise<Station[]> {
  const params = city ? `?city=${encodeURIComponent(city)}` : '';
  const res = await fetch(`${API_BASE_URL}/stations/${params}`);
  if (!res.ok) throw new Error('Failed to fetch stations');
  return res.json();
}

export async function fetchSchedule(fromStation?: string, toStation?: string): Promise<Train[]> {
  const params = new URLSearchParams();
  if (fromStation) params.set('from_station', fromStation);
  if (toStation) params.set('to_station', toStation);
  
  const queryString = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE_URL}/schedule/${queryString}`);
  if (!res.ok) throw new Error('Failed to fetch schedule');
  return res.json();
}