'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { ExternalLink, MapPin } from 'lucide-react';
import type { Station } from '@/lib/stations';

// Объявляем тип для window.ymaps (TypeScript не знает о Яндекс.Картах)
declare global {
  interface Window {
    ymaps: any;
  }
}

interface StationLocationMapProps {
  station: Station;
}

export default function StationLocationMap({ station }: StationLocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  useEffect(() => {
    // Очищаем предыдущую карту при смене вокзала
    if (mapInstanceRef.current) {
      mapInstanceRef.current.destroy();
      mapInstanceRef.current = null;
      setIsMapLoaded(false);
    }

    // Ждём загрузки API Яндекс.Карт
    const checkYmaps = setInterval(() => {
      if (window.ymaps && mapRef.current && !mapInstanceRef.current) {
        window.ymaps.ready(() => {
          const map = new window.ymaps.Map(mapRef.current, {
            center: station.coordinates,
            zoom: 15,
            controls: ['zoomControl', 'fullscreenControl'],
          });

          const placemark = new window.ymaps.Placemark(
            station.coordinates,
            {
              balloonContentHeader: station.title,
              balloonContentBody: station.address || 'Вокзал',
            },
            {
              preset: 'islands#blueRailwayIcon',
              iconColor: '#2563eb',
            }
          );

          map.geoObjects.add(placemark);
          mapInstanceRef.current = map;
          setIsMapLoaded(true); // Карта загружена — скрываем заглушку
        });
        clearInterval(checkYmaps);
      }
    }, 100);

    return () => {
      clearInterval(checkYmaps);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, [station]); // Пересоздаём карту, если station изменился

  return (
    <div className="w-full space-y-4">
      {/* Скрипт Яндекс.Карт загружается один раз */}
      <Script
        src={`https://api-maps.yandex.ru/2.1/?apikey=${process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY}&lang=ru_RU`}
        strategy="afterInteractive"
      />

      {/* Контейнер карты */}
      <div className="relative w-full h-[400px] rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-gray-100">
        <div ref={mapRef} className="w-full h-full" />

        {/* Заглушка — показывается только если карта ещё не загружена */}
        {!isMapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-gray-100">
            <div className="flex items-center gap-2 text-gray-400">
              <MapPin className="animate-bounce" size={24} />
              <span className="text-sm font-medium">Загрузка карты...</span>
            </div>
          </div>
        )}
      </div>

      {/* Кнопка для построения маршрута */}
      <a
        href={`https://yandex.ru/maps/?rtext=~${station.coordinates[0]},${station.coordinates[1]}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm"
      >
        <ExternalLink size={18} />
        Построить маршрут до вокзала
      </a>
    </div>
  );
}