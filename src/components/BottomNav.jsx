import React from 'react';
import { Home, Compass, Plus, Bell } from 'lucide-react';
import { sound } from '../utils/sound';

export default function BottomNav({
  activeTab,
  onSelectTab,
  unreadNotifs,
  currentUser
}) {
  const handleTab = (tab) => {
    sound.playTabClick();
    onSelectTab(tab);
  };

  return (
    <nav className="fixed bottom-3 inset-x-0 z-40 px-4 select-none safe-area-bottom pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto bg-black/90 backdrop-blur-2xl border border-cyan-950/80 rounded-full px-5 py-2 shadow-[0_0_30px_rgba(0,0,0,0.9),0_0_15px_rgba(0,210,255,0.15)] flex items-center justify-between">
        {/* Home */}
        <button
          onClick={() => handleTab('feed')}
          className="flex flex-col items-center py-1 px-2 transition active:scale-90"
        >
          <Home
            className={`w-5 h-5 transition ${
              activeTab === 'feed'
                ? 'text-cyan-400 stroke-[2.5] drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]'
                : 'text-slate-400 hover:text-white stroke-[1.8]'
            }`}
          />
          <span className={`text-[9px] mt-0.5 font-medium ${
            activeTab === 'feed' ? 'text-cyan-400 font-bold' : 'text-slate-400'
          }`}>
            Feed
          </span>
        </button>

        {/* Explore / Radar */}
        <button
          onClick={() => handleTab('explore')}
          className="flex flex-col items-center py-1 px-2 transition active:scale-90"
        >
          <Compass
            className={`w-5 h-5 transition ${
              activeTab === 'explore'
                ? 'text-cyan-400 stroke-[2.5] drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]'
                : 'text-slate-400 hover:text-white stroke-[1.8]'
            }`}
          />
          <span className={`text-[9px] mt-0.5 font-medium ${
            activeTab === 'explore' ? 'text-cyan-400 font-bold' : 'text-slate-400'
          }`}>
            Radar
          </span>
        </button>

        {/* Center Post (+) Button: Glowing Neon Blue */}
        <button
          onClick={() => handleTab('create')}
          className="relative -top-3 p-1 transition active:scale-90 group"
          title="Create Lost or Found Report"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 p-[2px] shadow-[0_0_20px_rgba(0,210,255,0.6)] group-hover:scale-105 transition">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-cyan-400 group-hover:bg-transparent group-hover:text-black transition">
              <Plus className="w-6 h-6 stroke-[3]" />
            </div>
          </div>
        </button>

        {/* Activity / Alerts */}
        <button
          onClick={() => handleTab('activity')}
          className="relative flex flex-col items-center py-1 px-2 transition active:scale-90"
        >
          <div className="relative">
            <Bell
              className={`w-5 h-5 transition ${
                activeTab === 'activity'
                  ? 'text-cyan-400 stroke-[2.5] drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]'
                  : 'text-slate-400 hover:text-white stroke-[1.8]'
              }`}
            />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(0,210,255,0.9)] ring-2 ring-black" />
            )}
          </div>
          <span className={`text-[9px] mt-0.5 font-medium ${
            activeTab === 'activity' ? 'text-cyan-400 font-bold' : 'text-slate-400'
          }`}>
            Alerts
          </span>
        </button>

        {/* Profile / Passport */}
        <button
          onClick={() => handleTab('profile')}
          className="flex flex-col items-center py-1 px-2 transition active:scale-90"
        >
          <div
            className={`w-5 h-5 rounded-full p-[1px] transition ${
              activeTab === 'profile'
                ? 'bg-cyan-400 shadow-[0_0_8px_rgba(0,210,255,0.8)]'
                : 'border border-slate-700'
            }`}
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <span className={`text-[9px] mt-0.5 font-medium ${
            activeTab === 'profile' ? 'text-cyan-400 font-bold' : 'text-slate-400'
          }`}>
            Passport
          </span>
        </button>
      </div>
    </nav>
  );
}
