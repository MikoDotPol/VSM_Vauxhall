'use client';

import { useState, useEffect } from 'react';
import { Check, ChevronsUpDown, MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { fetchStations, type Station } from '@/lib/api';

interface StationComboboxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function StationCombobox({ value, onChange, placeholder }: StationComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStations = async () => {
      try {
        setIsLoading(true);
        const data = await fetchStations();
        setStations(data);
      } catch (err) {
        setError('Не удалось загрузить станции');
        console.error('Failed to load stations:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadStations();
  }, []);

  const filteredStations = stations.filter(
    (station) =>
      station.title.toLowerCase().includes(search.toLowerCase()) ||
      station.city.toLowerCase().includes(search.toLowerCase())
  );

  const selectedStation = stations.find((s) => s.title === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between text-left font-normal"
        >
          {isLoading ? (
            <span className="flex items-center gap-2 text-gray-400">
              <Loader2 size={16} className="animate-spin" />
              Загрузка...
            </span>
          ) : selectedStation ? (
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-gray-400" />
              {selectedStation.title} ({selectedStation.city})
            </span>
          ) : (
            <span className="flex items-center gap-2 text-gray-400">
              <MapPin size={16} />
              {placeholder}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 bg-white shadow-lg border border-gray-200 z-50" align="start" style={{ width: 'var(--radix-popover-trigger-width)' }}>
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Поиск станции..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 size={16} className="animate-spin mr-2" />
                <span className="text-sm text-gray-500">Загрузка...</span>
              </div>
            ) : error ? (
              <div className="py-4 text-center text-sm text-red-500">{error}</div>
            ) : (
              <>
                <CommandEmpty>Станция не найдена.</CommandEmpty>
                <CommandGroup>
                  {filteredStations.map((station) => (
                    <CommandItem
                      key={station.id}
                      value={station.title}
                      onSelect={() => {
                        onChange(station.title);
                        setOpen(false);
                        setSearch('');
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === station.title ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      {station.title} ({station.city})
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}