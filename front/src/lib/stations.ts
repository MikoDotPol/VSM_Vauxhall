export type Station = {
  code: string;
  title: string;
  city: string;
  coordinates: [number, number]; // [широта, долгота]
  address?: string;
};

export const STATIONS: Station[] = [
  {
    code: 's2000001',
    title: 'Ленинградский вокзал',
    city: 'Москва',
    coordinates: [55.7756, 37.6543],
    address: 'Комсомольская площадь, 3',
  },
  {
    code: 's2000002',
    title: 'Курский вокзал',
    city: 'Москва',
    coordinates: [55.7522, 37.6633],
    address: 'Земляной Вал, 29',
  },
  {
    code: 's2000003',
    title: 'Казанский вокзал',
    city: 'Москва',
    coordinates: [55.7765, 37.6563],
    address: 'Комсомольская площадь, 2',
  },
  {
    code: 's2000004',
    title: 'Ярославский вокзал',
    city: 'Москва',
    coordinates: [55.7763, 37.6583],
    address: 'Комсомольская площадь, 5',
  },
  {
    code: 's2000005',
    title: 'Московский вокзал',
    city: 'Санкт-Петербург',
    coordinates: [59.9275, 30.3609],
    address: 'Невский проспект, 85',
  },
  {
    code: 's2000006',
    title: 'Ладожский вокзал',
    city: 'Санкт-Петербург',
    coordinates: [59.9301, 30.4894],
    address: 'Заневский проспект, 73',
  },
  {
    code: 's2000007',
    title: 'Московский вокзал',
    city: 'Нижний Новгород',
    coordinates: [56.3105, 43.9981],
    address: 'Революционная улица, 53',
  },
  {
    code: 's2000008',
    title: 'Казань-Пассажирская',
    city: 'Казань',
    coordinates: [55.7761, 49.1019],
    address: 'Привокзальная площадь, 1',
  },
];

// Поиск вокзала по коду
export function getStationByCode(code: string): Station | undefined {
  return STATIONS.find(station => station.code === code);
}

// Поиск вокзала по названию (для работы с SearchContext)
export function getStationByName(name: string): Station | undefined {
  if (!name) return undefined;
  return STATIONS.find(
    station => station.title.toLowerCase() === name.toLowerCase()
  );
}

// Поиск вокзалов по городу
export function getStationsByCity(city: string): Station[] {
  return STATIONS.filter(
    station => station.city.toLowerCase() === city.toLowerCase()
  );
}