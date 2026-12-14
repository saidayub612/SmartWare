import React from 'react';
import {
  Heart,
  Send,
  Smartphone,
  Monitor,
  Volume2,
  VolumeX,
  Database,
  QrCode,
  UserPlus
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function Navbar({
  currentUser,
  unreadNotifs,
  unreadChats,
  onOpenActivity,
  onOpenDMs,
  soundMuted,
  onToggleSound,
  isPhoneMockup,
  onToggleMockup,
  onOpenPhonePairing,
  onOpenAuth
}) {
  return (
    <header className="sticky top-0 z-30 w-full bg-black/95 backdrop-blur-md border-b border-cyan-950/80 px-3 sm:px-4 py-2.5 select-none">
      <div className="flex items-center justify-between max-w-lg mx-auto sm:max-w-none">
        {/* Brand: lostandfound */}
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center p-0.5 shadow-[0_0_15px_rgba(0,210,255,0.35)] shrink-0">
            <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center font-black text-cyan-400 text-[11px] sm:text-xs tracking-tighter">
              LF
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white font-mono lowercase">
                lost<span className="text-cyan-400 drop-shadow-[0_0_8px_rgba(0,210,255,0.6)]">and</span>found
              </span>
              <span className="text-[9px] font-mono uppercase font-bold px-1 py-0.2 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 hidden xs:inline">
                UKH
              </span>
            </div>
            <div className="flex items-center space-x-1 text-[9px] sm:text-[10px] text-cyan-400 font-medium font-mono">
              <Database className="w-2.5 h-2.5 text-cyan-400" />
              <span>sqlite active</span>
            </div>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 text-white">
          {/* Open on Phone Button with QR Icon */}
          <button
            onClick={() => {
              sound.playPop();
              onOpenPhonePairing();
            }}
            className="flex items-center space-x-1 px-2 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400 hover:bg-cyan-900/60 text-[11px] font-semibold transition shadow-[0_0_10px_rgba(0,210,255,0.2)]"
            title="Open on Real Phone (Scan QR Code)"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Phone QR</span>
          </button>

          {/* Account & Create Account Pill */}
          <button
            onClick={() => {
              sound.playPop();
              onOpenAuth();
            }}
            className="flex items-center space-x-1.5 p-1 sm:px-2 sm:py-1 rounded-full bg-neutral-950 border border-cyan-900/60 hover:border-cyan-400/80 text-xs text-slate-300 hover:text-cyan-300 transition"
            title="Create SQLite Account or Switch User"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-5 h-5 rounded-full object-cover border border-cyan-500/60"
              />
            ) : (
              <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span className="hidden md:inline font-mono text-[11px] font-semibold text-cyan-300 truncate max-w-[80px]">
              @{currentUser?.username || 'account'}
            </span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            onClick={onToggleSound}
            className="p-1 rounded-xl hover:bg-neutral-900 text-slate-400 hover:text-cyan-400 transition"
            title={soundMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          {/* Desktop Phone Mockup Toggle */}
          <button
            onClick={onToggleMockup}
            className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-neutral-950 border border-cyan-900/60 hover:border-cyan-400/80 text-xs font-medium text-slate-300 transition"
            title="Toggle between Phone Mockup and Wide Laptop View"
          >
            {isPhoneMockup ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px]">Laptop View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px]">Phone View</span>
              </>
            )}
          </button>

          {/* Activity / Notifications Icon */}
          <button
            onClick={() => {
              sound.playPop();
              onOpenActivity();
            }}
            className="relative p-1 hover:scale-110 active:scale-95 transition text-slate-200"
            title="Activity & Notifications"
          >
            <Heart className="w-4 h-4 sm:w-5 sm:h-5 hover:text-cyan-400 transition" />
            {unreadNotifs > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,210,255,0.8)] ring-2 ring-black" />
            )}
          </button>

          {/* Direct Messages Icon */}
          <button
            onClick={() => {
              sound.playPop();
              onOpenDMs();
            }}
            className="relative p-1 hover:scale-110 active:scale-95 transition text-slate-200"
            title="Direct Messages"
          >
            <Send className="w-4 h-4 sm:w-5 sm:h-5 -rotate-12 hover:text-cyan-400 transition" />
            {unreadChats > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-cyan-400 text-black font-bold text-[9px] flex items-center justify-center ring-1 ring-black shadow-[0_0_8px_rgba(0,210,255,0.7)]">
                {unreadChats}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
