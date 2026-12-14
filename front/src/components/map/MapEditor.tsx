'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Save, 
  Undo2, 
  Redo2, 
  Square, 
  Eraser, 
  MapPin, 
  Box,
  Loader2, 
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  Maximize2,
  Trash2
} from 'lucide-react';

import { GridMap } from '@/lib/map/GridMap';
import { Editor } from '@/lib/map/Editor';
import { Viewport } from '@/lib/map/Viewport';
import { CanvasRenderer } from '@/lib/map/CanvasRenderer';
import { MapView, type Mode } from '@/lib/map/MapView';
import { validateMapData } from '@/lib/map/validate';

type Tool = 'wall' | 'erase' | 'cost' | 'poi';

export default function MapEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<MapView | null>(null);
  const editorRef = useRef<Editor | null>(null);
  const mapRef = useRef<GridMap | null>(null);
  const viewportRef = useRef<Viewport | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [mode, setMode] = useState<Mode>('edit');
  const [activeTool, setActiveTool] = useState<Tool>('wall');
  const [costValue, setCostValue] = useState(3);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [mapWidth, setMapWidth] = useState(12);
  const [mapHeight, setMapHeight] = useState(8);

  // Инициализация
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const initEditor = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await fetch('/api/map');
        if (!res.ok) throw new Error('Не удалось загрузить карту');
        
        const rawData = await res.json();
        if (cancelled) return;

        const validData = validateMapData(rawData);
        const map = GridMap.fromJSON(validData);
        mapRef.current = map;
        setMapWidth(map.width);
        setMapHeight(map.height);

        const editor = new Editor(map);
        editorRef.current = editor;

        const viewport = new Viewport({ initialScale: 32 });
        viewportRef.current = viewport;
        const renderer = new CanvasRenderer(canvas);
        
        const view = new MapView(canvas, map, editor, viewport, renderer);
        view.mode = 'edit';
        view.editTool = { kind: 'wall' };
        view.attach();
        viewRef.current = view;

        editor.onChange = () => {
          setCanUndo(editor.canUndo());
          setCanRedo(editor.canRedo());
          view.render();
        };

        const rect = canvas.getBoundingClientRect();
        viewport.fitToMap(map.width, map.height, rect.width, rect.height, 40);
        view.render();

      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Ошибка инициализации');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    initEditor();

    return () => {
      cancelled = true;
      viewRef.current?.detach();
      editorRef.current = null;
      mapRef.current = null;
    };
  }, []);

  // Синхронизация инструмента с MapView
  useEffect(() => {
    if (!viewRef.current) return;
    
    try {
      if (activeTool === 'wall') {
        (viewRef.current as any).editTool = { kind: 'wall' };
      } else if (activeTool === 'erase') {
        (viewRef.current as any).editTool = { kind: 'erase' };
      } else if (activeTool === 'cost') {
        (viewRef.current as any).editTool = { kind: 'cost', value: costValue };
      } else if (activeTool === 'poi') {
        (viewRef.current as any).editTool = { kind: 'poi', poiType: 'custom', poiName: 'POI' };
      }
      viewRef.current.render();
    } catch (err) {
      console.warn('Не удалось установить инструмент:', err);
    }
  }, [activeTool, costValue]);

  // Переключение режима
  const handleModeChange = (newMode: Mode) => {
    if (!viewRef.current) return;
    viewRef.current.mode = newMode;
    setMode(newMode);
    viewRef.current.render();
  };

  // Сохранение
  const handleSave = async () => {
    if (!mapRef.current) {
      setError('Карта не инициализирована');
      return;
    }
    
    setIsSaving(true);
    setError(null);

    try {
      const mapData = mapRef.current.toJSON();
      
      const res = await fetch('/api/map', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mapData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Ошибка сервера');
      }

      alert('Карта успешно сохранена!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setIsSaving(false);
    }
  };

  // Undo / Redo
  const handleUndo = () => {
    editorRef.current?.undo();
  };
  const handleRedo = () => {
    editorRef.current?.redo();
  };

  // Clear (очистить всю карту)
  const handleClear = () => {
    if (!editorRef.current || !mapRef.current) return;
    if (!confirm('Очистить всю карту? Все стены и POI будут удалены.')) return;
    editorRef.current.clear();
    viewRef.current?.render();
  };

  // Clear route
  const handleClearRoute = () => {
    viewRef.current?.clearRoute();
  };

  // Fit
  const handleFit = () => {
    if (!viewRef.current || !canvasRef.current || !mapRef.current || !viewportRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    viewportRef.current.fitToMap(mapRef.current.width, mapRef.current.height, rect.width, rect.height, 40);
    viewRef.current.render();
  };

  // Resize
  const handleResize = () => {
    if (!mapRef.current || !editorRef.current || !viewRef.current || !viewportRef.current || !canvasRef.current) return;
    
    const w = parseInt(String(mapWidth), 10);
    const h = parseInt(String(mapHeight), 10);

    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      alert('Некорректные размеры');
      return;
    }
    if (w === mapRef.current.width && h === mapRef.current.height) return;

    const shrinking = w < mapRef.current.width || h < mapRef.current.height;
    const issues: string[] = [];
    
    if (shrinking) {
      let lostCells = 0;
      mapRef.current.forEachCell((cell, p) => {
        if (p.x < w && p.y < h) return;
        if (!cell.walkable || cell.cost !== 1) lostCells++;
      });
      if (lostCells > 0) issues.push(`${lostCells} клеток (стены/cost)`);
      
      const lostPOIs = mapRef.current.pois.filter(
        (p) => p.position.x >= w || p.position.y >= h
      ).length;
      if (lostPOIs > 0) issues.push(`${lostPOIs} POI`);
    }
    
    if (editorRef.current.canUndo() || editorRef.current.canRedo()) {
      issues.push('история undo');
    }

    if (issues.length > 0) {
      const ok = confirm(`При изменении размера будет потеряно: ${issues.join(', ')}. Продолжить?`);
      if (!ok) return;
    }

    const { removedPOIs } = mapRef.current.resize(w, h);
    editorRef.current.resetHistory();

    if (viewRef.current.start && !mapRef.current.inBounds(viewRef.current.start)) {
      viewRef.current.start = null;
    }
    if (viewRef.current.goal && !mapRef.current.inBounds(viewRef.current.goal)) {
      viewRef.current.goal = null;
    }
    viewRef.current.recomputePath();

    const rect = canvasRef.current.getBoundingClientRect();
    viewportRef.current.fitToMap(w, h, rect.width, rect.height, 40);
    viewRef.current.render();

    if (removedPOIs.length > 0) {
      console.log('Удалены POI:', removedPOIs.map((p) => p.id));
    }
  };

  // Export JSON
  const handleExport = () => {
    if (!mapRef.current) return;
    const data = mapRef.current.toJSON();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'map.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !mapRef.current || !editorRef.current || !viewRef.current) return;
    
    try {
      const text = await file.text();
      const incoming = GridMap.fromJSON(JSON.parse(text));
      
      // Заменяем содержимое текущей карты
      mapRef.current.forEachCell((_cell, p) => {
        if (incoming.inBounds(p)) {
          mapRef.current!.setCell(p, incoming.getCell(p));
        }
      });
      for (const poi of [...mapRef.current.pois]) {
        mapRef.current.removePoI(poi.id);
      }
      for (const poi of incoming.pois) {
        mapRef.current.addPoI(poi);
      }
      
      setMapWidth(mapRef.current.width);
      setMapHeight(mapRef.current.height);
      
      viewRef.current.recomputePath();
      viewRef.current.render();
    } catch (err) {
      alert(`Ошибка импорта: ${err instanceof Error ? err.message : 'Неизвестная ошибка'}`);
    }
    
    e.target.value = '';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Верхняя панель: Заголовок и Сохранение */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Редактор карты вокзала</h2>
          <p className="text-xs text-gray-500">Административная панель</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Сохранение...' : 'Сохранить карту'}
        </button>
      </div>

      {/* Панель инструментов */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-gray-200 bg-white">
        {/* Режимы */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-200">
          <span className="text-xs font-semibold text-gray-600 mr-1">Режим:</span>
          <ToolButton 
            active={mode === 'view'} 
            onClick={() => handleModeChange('view')} 
            label="View" 
          />
          <ToolButton 
            active={mode === 'edit'} 
            onClick={() => handleModeChange('edit')} 
            label="Edit" 
          />
          <ToolButton 
            active={mode === 'route'} 
            onClick={() => handleModeChange('route')} 
            label="Route" 
          />
        </div>

        {/* Инструменты редактирования */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-200" style={{ opacity: mode === 'edit' ? 1 : 0.5 }}>
          <ToolButton 
            active={activeTool === 'wall'} 
            onClick={() => { setActiveTool('wall'); handleModeChange('edit'); }} 
            icon={<Box size={16} />} 
            label="Wall" 
          />
          <ToolButton 
            active={activeTool === 'erase'} 
            onClick={() => { setActiveTool('erase'); handleModeChange('edit'); }} 
            icon={<Eraser size={16} />} 
            label="Erase" 
          />
          <ToolButton 
            active={activeTool === 'cost'} 
            onClick={() => { setActiveTool('cost'); handleModeChange('edit'); }} 
            label="Cost" 
          />
          <input
            type="number"
            min={1}
            max={20}
            value={costValue}
            onChange={(e) => setCostValue(parseInt(e.target.value) || 3)}
            className="w-14 px-2 py-1.5 text-sm border border-gray-300 rounded"
            disabled={mode !== 'edit' || activeTool !== 'cost'}
          />
          <ToolButton 
            active={activeTool === 'poi'} 
            onClick={() => { setActiveTool('poi'); handleModeChange('edit'); }} 
            icon={<MapPin size={16} />} 
            label="POI" 
          />
        </div>

        {/* История */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-200" style={{ opacity: mode === 'edit' ? 1 : 0.5 }}>
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Отменить"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Повторить"
          >
            <Redo2 size={16} />
          </button>
          <button
            onClick={handleClear}
            disabled={mode !== 'edit'}
            className="p-2 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Очистить карту"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Маршрут */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-200" style={{ opacity: mode === 'route' ? 1 : 0.5 }}>
          <button
            onClick={handleClearRoute}
            disabled={mode !== 'route'}
            className="px-3 py-1.5 text-sm rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Clear route
          </button>
        </div>

        {/* Fit */}
        <button
          onClick={handleFit}
          className="p-2 rounded hover:bg-gray-100"
          title="Вписать карту"
        >
          <Maximize2 size={16} />
        </button>

        {/* Resize */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-200">
          <span className="text-xs text-gray-600">Size:</span>
          <input
            type="number"
            min={1}
            max={500}
            value={mapWidth}
            onChange={(e) => setMapWidth(parseInt(e.target.value) || 1)}
            className="w-14 px-2 py-1.5 text-sm border border-gray-300 rounded"
          />
          <span className="text-xs text-gray-600">×</span>
          <input
            type="number"
            min={1}
            max={500}
            value={mapHeight}
            onChange={(e) => setMapHeight(parseInt(e.target.value) || 1)}
            className="w-14 px-2 py-1.5 text-sm border border-gray-300 rounded"
          />
          <button
            onClick={handleResize}
            className="px-3 py-1.5 text-sm rounded hover:bg-gray-100 border border-gray-300"
          >
            Resize
          </button>
        </div>

        {/* Import / Export */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleImportClick}
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded hover:bg-gray-100 border border-gray-300"
          >
            <Upload size={14} />
            Import JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            onClick={handleExport}
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded hover:bg-gray-100 border border-gray-300"
          >
            <Download size={14} />
            Export JSON
          </button>
        </div>
      </div>

      {/* Область Canvas */}
      <div className="relative bg-gray-100">
        <canvas 
          ref={canvasRef} 
          className="w-full h-[600px] cursor-crosshair block"
        />
        
        {/* Loader */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
            <div className="flex items-center gap-3">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              <span className="text-gray-600 font-medium">Загрузка редактора...</span>
            </div>
          </div>
        )}

        {/* Ошибка */}
        {error && (
          <div className="absolute top-4 right-4 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 shadow-sm z-20">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

// Вспомогательный компонент для кнопок инструментов
function ToolButton({ active, onClick, icon, label }: { 
  active: boolean; 
  onClick: () => void; 
  icon?: React.ReactNode; 
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}