import React, { useState, useMemo } from 'react';
import { Search, Filter, Heart, MessageCircle, X, MapPin } from 'lucide-react';
import { CATEGORIES, CAMPUS_LOCATIONS } from '../data/initialData';
import { sound } from '../utils/sound';

export default function ExploreView({ items, onSelectItem }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'lost' | 'found' | 'reunited'
  const [selectedLocation, setSelectedLocation] = useState('All');

  // Real-time filtering (< 0.5s meeting NFR-01)
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedType === 'lost' && item.type !== 'lost') return false;
      if (selectedType === 'found' && (item.type !== 'found' || item.status === 'reunited')) return false;
      if (selectedType === 'reunited' && item.status !== 'reunited') return false;

      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedLocation !== 'All' && item.location !== selectedLocation) return false;

      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.tagID.toLowerCase().includes(query) ||
        item.author.username.toLowerCase().includes(query) ||
        item.author.name.toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery, selectedCategory, selectedType, selectedLocation]);

  return (
    <div className="w-full pb-24 text-white">
      {/* Search Bar Header */}
      <div className="sticky top-0 z-20 bg-black/95 backdrop-blur-md px-4 py-3 border-b border-cyan-950 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400" />
          <input
            type="text"
            placeholder="Search items, tags (#UKH-LAF), locations, students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-neutral-950 border border-cyan-950 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'lost', label: '🔴 Lost Only' },
            { id: 'found', label: '🟢 Found Only' },
            { id: 'reunited', label: '✨ Reunited' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playTabClick();
                setSelectedType(tab.id);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full font-semibold transition active:scale-95 ${
                selectedType === tab.id
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black shadow-[0_0_12px_rgba(0,210,255,0.4)] font-bold'
                  : 'bg-neutral-950 text-slate-400 border border-neutral-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Campus Location Filter Dropdown */}
        <div className="flex items-center space-x-2">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-cyan-950 text-[11px] text-slate-300 focus:outline-none focus:border-cyan-400 truncate font-mono"
          >
            <option value="All">All Campus Locations</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-[11px]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playTabClick();
                setSelectedCategory(cat);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-lg font-medium transition ${
                selectedCategory === cat
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold shadow-[0_0_8px_rgba(0,210,255,0.2)]'
                  : 'bg-neutral-950 text-slate-400 border border-neutral-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="px-4 py-2 text-xs text-slate-400 flex items-center justify-between font-mono">
        <span>Found {filteredItems.length} result(s)</span>
        {selectedCategory !== 'All' && (
          <span className="text-[11px] text-cyan-400">Category: {selectedCategory}</span>
        )}
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-20 text-center text-slate-500 space-y-2 px-6">
          <Filter className="w-10 h-10 mx-auto text-cyan-500/30" />
          <h4 className="font-semibold text-sm text-slate-300">No matching items found</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Try adjusting your search terms, removing filters, or report a new lost/found item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1 p-0.5 sm:p-2">
          {filteredItems.map((item, idx) => {
            const isLarge = idx % 7 === 1;

            return (
              <div
                key={item.id}
                onClick={() => {
                  sound.playPop();
                  onSelectItem(item);
                }}
                className={`relative group cursor-pointer overflow-hidden bg-neutral-950 aspect-square border border-cyan-950/40 ${
                  isLarge ? 'col-span-2 row-span-2' : ''
                }`}
              >
                <img
                  src={item.photoUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Status Badge in corner */}
                <div className="absolute top-1.5 left-1.5">
                  <span
                    className={`text-[9px] uppercase font-bold font-mono px-1.5 py-0.5 rounded shadow ${
                      item.status === 'reunited'
                        ? 'bg-blue-600 text-white'
                        : item.type === 'lost'
                        ? 'bg-rose-600 text-white'
                        : 'bg-cyan-500 text-black'
                    }`}
                  >
                    {item.status === 'reunited' ? 'Reunited' : item.type}
                  </span>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-2 text-white">
                  <div className="text-right">
                    <span className="font-mono text-[9px] bg-black px-1.5 py-0.5 rounded text-cyan-400 border border-cyan-950">
                      #{item.tagID}
                    </span>
                  </div>

                  <div className="text-center space-y-1">
                    <p className="font-semibold text-xs line-clamp-1">{item.title}</p>
                    <div className="flex items-center justify-center space-x-3 text-xs">
                      <span className="flex items-center space-x-1">
                        <Heart className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400" />
                        <span>{item.likes || 0}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <MessageCircle className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400" />
                        <span>{item.comments?.length || 0}</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-300 truncate">
                    📍 {item.location}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
