'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useSearch } from '@/contexts/SearchContext';
import { StationCombobox } from '@/components/passenger/StationCombobox';
import MapViewer from '@/components/map/MapViewer';
import { ArrowLeft, Clock, Info, Coffee, ShoppingBag, MousePointerClick } from 'lucide-react';

export default function WaitPage() {
  const { search, updateSearch } = useSearch();

  // Синхронизация: если выбран вокзал на главной — подставляем его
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
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-lg">Навигация по вокзалу</h2>
          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
            Интерактивная карта
          </span>
        </div>
        
        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <MousePointerClick className="text-blue-600 mt-0.5 flex-shrink-0" size={18} />
          <p className="text-sm text-gray-600">
            <strong>Как построить маршрут:</strong> Кликните на карте, чтобы выбрать точку старта (появится зелёная метка S). 
            Затем кликните на точку назначения (появится красная метка G и синий маршрут). 
            Используйте <strong>колесо мыши</strong> для зума и <strong>зажатую левую кнопку</strong> для перемещения карты.
          </p>
        </div>

        {/* Canvas-карта */}
        <MapViewer />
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