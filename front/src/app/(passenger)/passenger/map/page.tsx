'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSearch } from '@/contexts/SearchContext';
import { STATIONS, type Station } from '@/lib/stations';

// Ленивая загрузка карты
const StationLocationMap = dynamic(
  () => import('@/components/maps/StationLocationMap'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] rounded-2xl bg-gray-100 animate-pulse flex items-center justify-center text-gray-400">
        Загрузка карты...
      </div>
    ),
  }
);

export default function MapPage() {
  const { search, updateSearch } = useSearch();
  const [selectedStation, setSelectedStation] = useState<Station>(STATIONS[0]);

  // Синхронизация: когда меняется fromStation в контексте, обновляем выбранный вокзал
  useEffect(() => {
    if (search.fromStation) {
      const found = STATIONS.find(
        s => s.title.toLowerCase() === search.fromStation.toLowerCase()
      );
      if (found) {
        setSelectedStation(found);
      }
    }
  }, [search.fromStation]);

  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const station = STATIONS.find(s => s.code === e.target.value);
    if (station) {
      setSelectedStation(station);
      updateSearch({ fromStation: station.title });
    }
  };

  return (
    <div className="min-h-screen pb-16">
      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-4">
        
        {/* Кнопка назад и динамический заголовок */}
        <div className="flex items-center gap-3">
          <Link href="/passenger" className="p-2 bg-white rounded-full shadow-sm border border-gray-200 hover:bg-gray-50 transition">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">{selectedStation.title}</h1>
        </div>

        {/* Выбор вокзала */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Выберите вокзал
          </label>
          <select
            value={selectedStation.code}
            onChange={handleStationChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {STATIONS.map(station => (
              <option key={station.code} value={station.code}>
                {station.title} ({station.city})
              </option>
            ))}
          </select>
        </div>

        {/* Карточка с информацией и картой */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div className="space-y-1">
            <p className="text-gray-600">
              <span className="font-medium text-gray-800">Город:</span> {selectedStation.city}
            </p>
            {selectedStation.address && (
              <p className="text-gray-600">
                <span className="font-medium text-gray-800">Адрес:</span> {selectedStation.address}
              </p>
            )}
          </div>

          {/* Сама карта */}
          <StationLocationMap station={selectedStation} />
        </div>
      </main>
    </div>
  );
}