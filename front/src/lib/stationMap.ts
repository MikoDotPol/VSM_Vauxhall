export type POIType = 
  | 'entrance'
  | 'platform'
  | 'hall'
  | 'cashier'
  | 'cafe'
  | 'toilet'
  | 'info'
  | 'luggage'
  | 'metro'
  | 'elevator'
  | 'waypoint';

export interface MapPoint {
  id: string;
  label: string;
  type: POIType;
  x: number;
  y: number;
  floor: 1 | 2;
  description?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
}

export interface PathResult {
  path: string[];
  coordinates: [number, number][];
  totalDistance: number;
}

// Точки интереса вокзала
export const MAP_POINTS: MapPoint[] = [
  // === ПЕРВЫЙ ЭТАЖ ===
  {
    id: 'entrance-main',
    label: 'Главный вход',
    type: 'entrance',
    x: 100,
    y: 300,
    floor: 1,
    description: 'Вход со стороны Комсомольской площади'
  },
  {
    id: 'cashier-long',
    label: 'Кассы дальнего следования',
    type: 'cashier',
    x: 200,
    y: 200,
    floor: 1
  },
  {
    id: 'cashier-suburban',
    label: 'Пригородные кассы',
    type: 'cashier',
    x: 200,
    y: 400,
    floor: 1
  },
  {
    id: 'cafe-1',
    label: 'Кафе',
    type: 'cafe',
    x: 400,
    y: 200,
    floor: 1
  },
  {
    id: 'toilet-1',
    label: 'Туалет',
    type: 'toilet',
    x: 400,
    y: 400,
    floor: 1
  },
  {
    id: 'info-desk',
    label: 'Справочное бюро',
    type: 'info',
    x: 600,
    y: 300,
    floor: 1
  },
  {
    id: 'luggage',
    label: 'Камера хранения',
    type: 'luggage',
    x: 500,
    y: 200,
    floor: 1
  },
  {
    id: 'metro-entrance',
    label: 'Переход в метро',
    type: 'metro',
    x: 500,
    y: 400,
    floor: 1,
    description: 'Станция Комсомольская'
  },
  
  // Промежуточные точки для создания угловатых маршрутов к платформам
  { id: 'wp-before-platforms', label: '', type: 'waypoint', x: 700, y: 300, floor: 1 },
  { id: 'wp-to-p1', label: '', type: 'waypoint', x: 750, y: 150, floor: 1 },
  { id: 'wp-to-p2', label: '', type: 'waypoint', x: 750, y: 250, floor: 1 },
  { id: 'wp-to-p3', label: '', type: 'waypoint', x: 750, y: 350, floor: 1 },
  { id: 'wp-to-p4', label: '', type: 'waypoint', x: 750, y: 450, floor: 1 },
  
  // === ВТОРОЙ ЭТАЖ ===
  {
    id: 'main-hall-2',
    label: 'Главный зал',
    type: 'hall',
    x: 300,
    y: 300,
    floor: 2
  },
  {
    id: 'waiting-hall-1',
    label: 'Зал ожидания №1',
    type: 'hall',
    x: 500,
    y: 250,
    floor: 2
  },
  {
    id: 'waiting-hall-2',
    label: 'Зал ожидания №2',
    type: 'hall',
    x: 500,
    y: 350,
    floor: 2
  },
  {
    id: 'cafe-2',
    label: 'Кафе (2 этаж)',
    type: 'cafe',
    x: 650,
    y: 300,
    floor: 2
  },
  {
    id: 'elevator-1',
    label: 'Лифт',
    type: 'elevator',
    x: 200,
    y: 300,
    floor: 2
  },
  
  // === ПЛАТФОРМЫ ===
  { id: 'platform-1', label: 'Платформа 1', type: 'platform', x: 850, y: 150, floor: 1 },
  { id: 'platform-2', label: 'Платформа 2', type: 'platform', x: 850, y: 250, floor: 1 },
  { id: 'platform-3', label: 'Платформа 3', type: 'platform', x: 850, y: 350, floor: 1 },
  { id: 'platform-4', label: 'Платформа 4', type: 'platform', x: 850, y: 450, floor: 1 }
];

// Рёбра графа — связи между точками с весом (расстоянием)
export const GRAPH_EDGES: GraphEdge[] = [
  // Первый этаж: основная сеть
  { from: 'entrance-main', to: 'cashier-long', weight: 141 },
  { from: 'entrance-main', to: 'cashier-suburban', weight: 141 },
  { from: 'cashier-long', to: 'cafe-1', weight: 200 },
  { from: 'cashier-suburban', to: 'toilet-1', weight: 200 },
  { from: 'cafe-1', to: 'luggage', weight: 100 },
  { from: 'toilet-1', to: 'metro-entrance', weight: 100 },
  { from: 'luggage', to: 'info-desk', weight: 141 },
  { from: 'metro-entrance', to: 'info-desk', weight: 141 },
  
  // Путь к точкам ветвления
  { from: 'info-desk', to: 'wp-before-platforms', weight: 100 },
  
  // Ветвление к платформам (параллельные маршруты)
  { from: 'wp-before-platforms', to: 'wp-to-p1', weight: 212 },
  { from: 'wp-before-platforms', to: 'wp-to-p2', weight: 71 },
  { from: 'wp-before-platforms', to: 'wp-to-p3', weight: 71 },
  { from: 'wp-before-platforms', to: 'wp-to-p4', weight: 212 },
  { from: 'wp-to-p1', to: 'platform-1', weight: 100 },
  { from: 'wp-to-p2', to: 'platform-2', weight: 100 },
  { from: 'wp-to-p3', to: 'platform-3', weight: 100 },
  { from: 'wp-to-p4', to: 'platform-4', weight: 100 },
  
  // Второй этаж
  { from: 'elevator-1', to: 'main-hall-2', weight: 100 },
  { from: 'main-hall-2', to: 'waiting-hall-1', weight: 224 },
  { from: 'main-hall-2', to: 'waiting-hall-2', weight: 224 },
  { from: 'waiting-hall-1', to: 'cafe-2', weight: 180 },
  { from: 'waiting-hall-2', to: 'cafe-2', weight: 180 },
  
  // Переход между этажами через лифт
  { from: 'elevator-1', to: 'entrance-main', weight: 100 },
  { from: 'elevator-1', to: 'info-desk', weight: 424 }
];

// Получение точки по ID (возвращает undefined, если не найдена)
export function getPointById(id: string): MapPoint | undefined {
  return MAP_POINTS.find(p => p.id === id);
}

// Получение точки по ID с гарантией (бросает ошибку, если не найдена)
export function getPointByIdOrThrow(id: string): MapPoint {
  const point = MAP_POINTS.find(p => p.id === id);
  if (!point) {
    throw new Error(`Точка с id "${id}" не найдена в MAP_POINTS`);
  }
  return point;
}

// Алгоритм Дейкстры для поиска кратчайшего пути между двумя точками
export function findShortestPath(
  fromId: string,
  toId: string
): PathResult | null {
  const fromPoint = getPointById(fromId);
  const toPoint = getPointById(toId);
  
  if (!fromPoint || !toPoint) {
    return null;
  }

  // Строим карту смежности (список соседей для каждой точки)
  const adjacencyList: Map<string, { to: string; weight: number }[]> = new Map();
  
  MAP_POINTS.forEach(point => {
    adjacencyList.set(point.id, []);
  });
  
  // Граф неориентированный: каждое ребро добавляется в обе стороны
  GRAPH_EDGES.forEach(edge => {
    adjacencyList.get(edge.from)?.push({ to: edge.to, weight: edge.weight });
    adjacencyList.get(edge.to)?.push({ to: edge.from, weight: edge.weight });
  });

  // Инициализация: расстояние до стартовой точки = 0, до остальных = ∞
  const distances: Map<string, number> = new Map();
  const previous: Map<string, string | null> = new Map();
  const unvisited: Set<string> = new Set();

  MAP_POINTS.forEach(point => {
    distances.set(point.id, point.id === fromId ? 0 : Infinity);
    previous.set(point.id, null);
    unvisited.add(point.id);
  });

  // Основной цикл алгоритма
  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let minDistance = Infinity;

    // Находим непосещённую точку с минимальным расстоянием
    unvisited.forEach(id => {
      const distance = distances.get(id) ?? Infinity;
      if (distance < minDistance) {
        minDistance = distance;
        currentId = id;
      }
    });

    if (currentId === null || minDistance === Infinity) {
      break;
    }
    
    if (currentId === toId) {
      break;
    }

    unvisited.delete(currentId);

    const neighbors = adjacencyList.get(currentId) || [];
    const currentDistance = distances.get(currentId) ?? Infinity;

    // Обновляем расстояния до соседей
    neighbors.forEach(neighbor => {
      const newDistance = currentDistance + neighbor.weight;
      const oldDistance = distances.get(neighbor.to) ?? Infinity;

      if (newDistance < oldDistance) {
        distances.set(neighbor.to, newDistance);
        previous.set(neighbor.to, currentId);
      }
    });
  }

  // Восстанавливаем путь от конечной точки к начальной
  const path: string[] = [];
  let current: string | null = toId;

  while (current !== null) {
    path.unshift(current);
    current = previous.get(current) ?? null;
  }

  // Если путь не начинается со стартовой точки — маршрута не существует
  if (path[0] !== fromId) {
    return null;
  }

  // Преобразуем ID точек в координаты для отрисовки
  const coordinates: [number, number][] = path.map(id => {
    const point = getPointByIdOrThrow(id);
    return [point.x, point.y];
  });

  return {
    path,
    coordinates,
    totalDistance: distances.get(toId) ?? Infinity
  };
}