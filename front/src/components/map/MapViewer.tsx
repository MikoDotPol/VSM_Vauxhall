'use client';

import { useEffect, useRef, useState } from 'react';
import { GridMap } from '@/lib/map/GridMap';
import { Viewport } from '@/lib/map/Viewport';
import { CanvasRenderer } from '@/lib/map/CanvasRenderer';
import { MapView } from '@/lib/map/MapView';
import type { PoI } from '@/lib/map/types';

export default function MapViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<MapView | null>(null);
  const mapRef = useRef<GridMap | null>(null);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMode, setCurrentMode] = useState<'view' | 'route'>('route');
  const [hoveredPOI, setHoveredPOI] = useState<{
    poi: PoI;
    screenX: number;
    screenY: number;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;

    const initMap = async () => {
      try {
        const res = await fetch('/api/map');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const mapData = await res.json();
        if (cancelled) return;

        const map = GridMap.fromJSON(mapData);
        mapRef.current = map;

        const renderer = new CanvasRenderer(canvas, {
          background: '#f8fafc',
          cellEmpty: '#ffffff',
          wallColor: '#334155',
          costAccent: '#f59e0b',
          gridColor: 'rgba(0,0,0,0.08)',
          pathColor: '#2563eb',
          startColor: '#16a34a',
          goalColor: '#dc2626',
          poiColor: '#eab308',
          hoverColor: 'rgba(37,99,235,0.3)',
          showPOILabels: true,
          poiLabelColor: '#1e293b',
        });

        const viewport = new Viewport({ initialScale: 32 });
        const view = new MapView(canvas, map, null, viewport, renderer);
        view.mode = 'route';
        view.attach();
        viewRef.current = view;

        view.onStateChange = () => {
          if (cancelled) return;
          const poi = view.getHoveredPOI();
          if (poi) {
            setHoveredPOI({
              poi,
              screenX: mousePosRef.current.x,
              screenY: mousePosRef.current.y,
            });
          } else {
            setHoveredPOI(null);
          }
        };

        const rect = canvas.getBoundingClientRect();
        viewport.fitToMap(map.width, map.height, rect.width, rect.height, 40);
        view.render();
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Ошибка загрузки');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    initMap();

    return () => {
      cancelled = true;
      canvas.removeEventListener('mousemove', handleMouseMove);
      viewRef.current?.detach();
      viewRef.current = null;
    };
  }, []);

  const handleClearRoute = () => {
    viewRef.current?.clearRoute();
  };

  const handleFit = () => {
    if (!viewRef.current || !canvasRef.current || !mapRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    // @ts-expect-error — viewport приватный
    const viewport: Viewport = viewRef.current.viewport;
    viewport.fitToMap(mapRef.current.width, mapRef.current.height, rect.width, rect.height, 40);
    viewRef.current.render();
  };

  const handleModeChange = (mode: 'view' | 'route') => {
    if (viewRef.current) {
      viewRef.current.mode = mode;
      setCurrentMode(mode);
      viewRef.current.render();
    }
  };

  if (error) {
    return (
      <div className="p-4 text-red-600 bg-red-50 border border-red-200 rounded-lg">
        <strong>Ошибка:</strong> {error}
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
      {/* ✅ Canvas БЕЗ pointer-events-none — получает все события мыши */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        style={{ opacity: isLoading ? 0 : 1 }}
      />

      {/* ✅ Toolbar с z-20 — выше canvas, клики по его области попадают в toolbar */}
      <div className="absolute top-3 left-3 z-20 flex gap-1.5 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-gray-200">
        <button
          onClick={() => handleModeChange('route')}
          className={`px-3 py-1.5 text-sm font-medium rounded transition ${
            currentMode === 'route'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Маршрут
        </button>
        <button
          onClick={() => handleModeChange('view')}
          className={`px-3 py-1.5 text-sm font-medium rounded transition ${
            currentMode === 'view'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Просмотр
        </button>
        <div className="w-px bg-gray-300 mx-1"></div>
        <button
          onClick={handleClearRoute}
          className="px-3 py-1.5 text-sm font-medium bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
        >
          Сбросить маршрут
        </button>
        <div className="w-px bg-gray-300 mx-1"></div>
        <button
          onClick={handleFit}
          className="px-3 py-1.5 text-sm font-medium bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
        >
          Вписать
        </button>
      </div>

      {/* ✅ Tooltip при наведении на POI */}
      {hoveredPOI && (
        <div
          className="fixed z-50 bg-white border border-gray-300 px-3 py-2 rounded-lg shadow-lg pointer-events-none"
          style={{
            left: `${hoveredPOI.screenX + 16}px`,
            top: `${hoveredPOI.screenY + 16}px`,
          }}
        >
          <div className="font-bold text-gray-900 text-sm">{hoveredPOI.poi.name}</div>
          <div className="text-xs text-gray-500 mt-0.5">{hoveredPOI.poi.type}</div>
        </div>
      )}

      {/* Loader */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-30">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">Загрузка карты...</span>
        </div>
      )}
    </div>
  );
}