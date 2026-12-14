'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearch } from '@/contexts/SearchContext';
import { StationCombobox } from '@/components/passenger/StationCombobox';
import MapViewer from '@/components/map/MapViewer';
import { MAP_POINTS } from '@/lib/stationMap';
import { ArrowLeft, Clock, Info, Coffee, ShoppingBag } from 'lucide-react';

export default function WaitPage() {
  const { search, updateSearch } = useSearch();

  // Состояние для select
  const [selectedFrom, setSelectedFrom] = useState<string | undefined>('entrance-main');
  const [selectedTo, setSelectedTo] = useState<string | undefined>('platform-3');

  // Синхронизация: если выбран вокзал на главной - подставляем его
  useEffect(() => {
    const updates: Record<string, string> = {};
    if (!search.station && search.fromStation) {
      updates.station = search.fromStation;
    }
    if (!search.waitTime && search.time) {
      updates.waitTime = search.time;
    }
    if (Object.keys(updates).length > 0) {
      updateSearch(updates);
    }
  }, [search.station, search.fromStation, search.waitTime, search.time, updateSearch]);

  const fromPoint = MAP_POINTS.find(p => p.id === selectedFrom);
  const toPoint = MAP_POINTS.find(p => p.id === selectedTo);

  // Показываем только точки, у которых есть название
  const selectablePoints = MAP_POINTS.filter(p => p.label && p.type !== 'waypoint');

  return (
    <div className="max-w-4xl mx-auto px-4 pt-6 pb-8 space-y-6">
      
      {/* Заголовок */}
      <div className="flex items-center gap-3">
        <Link href="/passenger" className="p-2 bg-white rounded-full shadow-sm border border-gray-200 hover:bg-gray-50 transition">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">Ожидание поезда</h1>
      </div>

      {/* Параметры ожидания */}
      <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h2 className="flex items-center gap-2 font-bold text-gray-800">
          <Clock size={20} /> Параметры ожидания
        </h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Вокзал</label>
          <StationCombobox
            value={search.station}
            onChange={(val) => updateSearch({ station: val })}
            placeholder="Выберите вокзал"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Время прибытия / отправления</label>
          <input
            type="time"
            value={search.waitTime || ''}
            onChange={(e) => updateSearch({ waitTime: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
          />
        </div>
      </section>

      {/* Навигация по вокзалу */}
      <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h2 className="font-bold text-gray-800 text-lg">Навигация по вокзалу</h2>
        <p className="text-sm text-gray-600">
          Выберите точки на карте или используйте списки ниже. Маршрут построится автоматически.
        </p>

        {/* Селекторы точек */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Я сейчас здесь</label>
            <select
              value={selectedFrom || ''}
              onChange={(e) => setSelectedFrom(e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— выберите точку —</option>
              {selectablePoints.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Мне нужно в</label>
            <select
              value={selectedTo || ''}
              onChange={(e) => setSelectedTo(e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— выберите точку —</option>
              {selectablePoints.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Новая Canvas-карта */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <MapViewer />
        </div>

        {/* Текстовое описание */}
        {fromPoint && toPoint && (
          <p className="text-sm text-gray-600 flex items-center gap-2 pt-2 border-t border-gray-100">
            <span className="inline-block w-3 h-3 rounded-full bg-blue-600"></span>
            <span className="font-medium">{fromPoint.label}</span>
            <span className="text-gray-400">→</span>
            <span className="inline-block w-3 h-3 rounded-full bg-red-600"></span>
            <span className="font-medium">{toPoint.label}</span>
          </p>
        )}
      </section>

      {/* Информация о вокзале */}
      <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="flex items-center gap-2 font-bold text-gray-800 mb-4">
          <Info size={20} /> Информация о вокзале
        </h2>
        <p className="text-gray-500 text-sm">
          Здесь будет отображаться информация о залах ожидания, кассах и правилах вокзала.
        </p>
      </section>

      {/* Сервисы */}
      <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="flex items-center gap-2 font-bold text-gray-800 mb-4">
          <Coffee size={20} /> Сервисы на вокзале
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            <Coffee size={18} className="text-gray-400" /> Кофейня
          </div>
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            <ShoppingBag size={18} className="text-gray-400" /> Магазины
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">Интеграция с сервисами появится позже.</p>
      </section>
    </div>
  );
}