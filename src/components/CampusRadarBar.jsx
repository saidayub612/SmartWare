import React from 'react';
import { MapPin } from 'lucide-react';
import { sound } from '../utils/sound';

const CAMPUS_ZONES = [
  { id: 'All', name: 'All Campus', icon: '🏛️' },
  { id: 'UKH Main Library (2nd Floor)', name: 'Main Library 2F', icon: '📚' },
  { id: 'Computer Lab 3 (Engineering Block)', name: 'Comp Lab 3', icon: '💻' },
  { id: 'Campus Cafeteria & Courtyard', name: 'Cafeteria & Court', icon: '☕' },
  { id: 'Main Building Atrium', name: 'Main Atrium', icon: '🏢' },
  { id: 'Auditorium Hall A', name: 'Auditorium A', icon: '🎭' },
  { id: 'Parking Lot B (North Gate)', name: 'Parking Lot B', icon: '🚗' },
  { id: 'Sports Hall & Gymnasium', name: 'Sports Complex', icon: '🏟️' },
  { id: 'Student Center Lounge', name: 'Student Lounge', icon: '🛋️' },
];

export default function CampusRadarBar({ selectedZone, onSelectZone, items = [] }) {
  const getZoneCounts = (zoneId) => {
    if (zoneId === 'All') return { total: items.length };
    const matching = items.filter(it => it.location === zoneId);
    return {
      total: matching.length,
      lost: matching.filter(it => it.type === 'lost' && it.status !== 'reunited').length,
      found: matching.filter(it => it.type === 'found' && it.status !== 'reunited').length
    };
  };

  return (
    <div className="w-full bg-black/90 backdrop-blur-md border-b border-cyan-950/70 py-2.5 px-3 select-none">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-cyan-400">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 drop-shadow-[0_0_6px_rgba(0,210,255,0.7)]" />
          <span className="tracking-wide uppercase text-[11px] font-mono">UKH Live Radar</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500">Tap zone to filter</span>
      </div>

      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5">
        {CAMPUS_ZONES.map((zone) => {
          const isSelected = selectedZone === zone.id;
          const counts = getZoneCounts(zone.id);

          return (
            <button
              key={zone.id}
              onClick={() => {
                sound.playTabClick();
                onSelectZone(zone.id);
              }}
              className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-full transition-all text-xs font-semibold active:scale-95 border ${
                isSelected
                  ? 'bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-500 text-black border-cyan-300 font-bold shadow-[0_0_15px_rgba(0,210,255,0.45)]'
                  : 'bg-neutral-950 text-slate-300 border-neutral-800 hover:border-cyan-800/60 hover:text-white'
              }`}
            >
              <span>{zone.icon}</span>
              <span>{zone.name}</span>
              {counts.total > 0 && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected
                      ? 'bg-black/30 text-black'
                      : 'bg-cyan-950/80 text-cyan-300 border border-cyan-900/60'
                  }`}
                >
                  {counts.total}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
