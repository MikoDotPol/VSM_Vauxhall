'use client';

import { useState } from 'react';
import { 
  MAP_POINTS, 
  GRAPH_EDGES, 
  getPointById, 
  findShortestPath, 
  type MapPoint 
} from '@/lib/stationMap';

interface StationMapProps {
  selectedFrom?: string;
  selectedTo?: string;
  onFromChange?: (id: string | undefined) => void;
  onToChange?: (id: string | undefined) => void;
}

const POI_COLORS: Record<string, string> = {
  entrance: '#64748b',
  platform: '#9ca3af',
  hall: '#64748b',
  cashier: '#64748b',
  cafe: '#64748b',
  toilet: '#64748b',
  info: '#64748b',
  luggage: '#64748b',
  metro: '#64748b',
  elevator: '#64748b',
  waypoint: 'transparent',
};

export default function StationMap({ 
  selectedFrom, 
  selectedTo, 
  onFromChange, 
  onToChange 
}: StationMapProps) {
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [currentFloor, setCurrentFloor] = useState<1 | 2>(1);

  // Пересчитываем маршрут при каждом изменении выбора
  const route = selectedFrom && selectedTo 
    ? findShortestPath(selectedFrom, selectedTo) 
    : null;

  const handlePointClick = (point: MapPoint) => {
    if (point.type === 'waypoint') return;
    
    if (!selectedFrom) {
      onFromChange?.(point.id);
    } else if (!selectedTo && point.id !== selectedFrom) {
      onToChange?.(point.id);
    } else {
      onFromChange?.(point.id);
      onToChange?.(undefined);
    }
  };

  const visiblePoints = MAP_POINTS.filter(p => p.floor === currentFloor);

  return (
    <div className="w-full">
      {/* Переключатель этажей */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setCurrentFloor(1)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            currentFloor === 1
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          1 этаж
        </button>
        <button
          onClick={() => setCurrentFloor(2)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            currentFloor === 2
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          2 этаж
        </button>
      </div>

      <svg 
        viewBox="0 0 1000 600" 
        className="w-full h-auto bg-white border-2 border-gray-300 rounded-lg"
      >
        {/* ФОН: ЗДАНИЕ ВОКЗАЛА */}
        <g id="building">
          <rect 
            x="50" y="100" width="750" height="400" 
            fill={currentFloor === 1 ? "#f3f4f6" : "#e5e7eb"}
            stroke="#9ca3af" strokeWidth="3" rx="8"
            opacity={currentFloor === 1 ? 1 : 0.3}
          />
          
          <rect 
            x="150" y="200" width="550" height="200" 
            fill={currentFloor === 2 ? "#e5e7eb" : "#f3f4f6"}
            stroke="#9ca3af" strokeWidth="3" rx="4"
            opacity={currentFloor === 2 ? 1 : 0.3}
          />
          
          {/* Платформы */}
          {[150, 250, 350, 450].map((y, i) => (
            <g key={i}>
              <rect 
                x="800" y={y} width="150" height="60" 
                fill="#6b7280" stroke="#4b5563" strokeWidth="3" rx="4"
              />
              <text 
                x="875" y={y + 35} 
                textAnchor="middle" fontSize="18" fontWeight="bold"
                fill="#ffffff"
              >
                П{i + 1}
              </text>
            </g>
          ))}
        </g>

        {/* РЁБРА ГРАФА (серая пунктирная сетка) */}
        <g id="graph-edges">
          {GRAPH_EDGES.map((edge, i) => {
            const fromPoint = getPointById(edge.from);
            const toPoint = getPointById(edge.to);
            
            if (!fromPoint || !toPoint) return null;
            if (fromPoint.floor !== currentFloor && toPoint.floor !== currentFloor) {
              return null;
            }

            return (
              <line
                key={i}
                x1={fromPoint.x}
                y1={fromPoint.y}
                x2={toPoint.x}
                y2={toPoint.y}
                stroke="#cbd5e1"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="4 4"
                opacity="0.5"
              />
            );
          })}
        </g>

        {/* АКТИВНЫЙ МАРШРУТ */}
        {route && route.coordinates.length > 1 && (
          <g id="route-active">
            {/* Подложка для контраста */}
            <polyline
              points={route.coordinates.map(p => p.join(',')).join(' ')}
              fill="none"
              stroke="#1e40af"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.3"
            />
            
            {/* Основной маршрут */}
            <polyline
              points={route.coordinates.map(p => p.join(',')).join(' ')}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="5"
              strokeDasharray="12 8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* ТОЧКИ ИНТЕРЕСА */}
        <g id="poi">
          {visiblePoints.map(point => {
            if (point.type === 'waypoint') return null;
            
            const isSelectedFrom = point.id === selectedFrom;
            const isSelectedTo = point.id === selectedTo;
            const isHovered = point.id === hoveredPoint;
            
            let color = POI_COLORS[point.type] || '#64748b';
            let radius = 12;
            
            if (isSelectedFrom) {
              color = '#3b82f6';
              radius = 16;
            } else if (isSelectedTo) {
              color = '#ef4444';
              radius = 16;
            } else if (isHovered) {
              radius = 14;
            }

            return (
              <g 
                key={point.id}
                onClick={() => handlePointClick(point)}
                onMouseEnter={() => setHoveredPoint(point.id)}
                onMouseLeave={() => setHoveredPoint(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius}
                  fill={color}
                  stroke="white"
                  strokeWidth="3"
                  className="transition-all duration-200"
                />
                
                {/* Подпись сверху */}
                <text
                  x={point.x}
                  y={point.y - 22}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#1e293b"
                  fontWeight={isSelectedFrom || isSelectedTo ? 'bold' : '600'}
                  className="pointer-events-none select-none"
                >
                  {point.label}
                </text>
                
                {/* Tooltip при наведении */}
                {isHovered && point.description && (
                  <g>
                    <rect
                      x={point.x - 70}
                      y={point.y + 20}
                      width="140"
                      height="28"
                      fill="#1f2937"
                      rx="6"
                      opacity="0.95"
                    />
                    <text
                      x={point.x}
                      y={point.y + 38}
                      textAnchor="middle"
                      fontSize="11"
                      fill="white"
                    >
                      {point.description}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* ЛЕГЕНДА */}
        <g id="legend" transform="translate(20, 20)">
          <rect width="200" height="110" fill="white" stroke="#d1d5db" strokeWidth="2" rx="6" opacity="0.98"/>
          <text x="10" y="22" fontSize="13" fontWeight="bold" fill="#1e293b">Легенда</text>
          
          <circle cx="20" cy="45" r="7" fill="#3b82f6" stroke="white" strokeWidth="2"/>
          <text x="35" y="49" fontSize="11" fill="#1e293b" fontWeight="600">Я здесь</text>
          
          <circle cx="20" cy="70" r="7" fill="#ef4444" stroke="white" strokeWidth="2"/>
          <text x="35" y="74" fontSize="11" fill="#1e293b" fontWeight="600">Мне нужно</text>
          
          <circle cx="20" cy="95" r="7" fill="#64748b" stroke="white" strokeWidth="2"/>
          <text x="35" y="99" fontSize="11" fill="#1e293b" fontWeight="600">Объект</text>
        </g>
      </svg>
      

    </div>
  );
}