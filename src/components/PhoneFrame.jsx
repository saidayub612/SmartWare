import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck, PhoneCall, Database, MapPin, Smartphone, QrCode } from 'lucide-react';

export default function PhoneFrame({
  isPhoneMockup,
  children,
  stats,
  mobileInfo,
  onOpenCustomerService,
  onOpenPhonePairing
}) {
  const [sidebarQr, setSidebarQr] = useState('');
  const mobileUrl = mobileInfo?.mobileUrl || `http://${window.location.hostname || '192.168.0.108'}:5173/`;

  useEffect(() => {
    if (mobileUrl) {
      QRCode.toDataURL(mobileUrl, {
        width: 180,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then(url => setSidebarQr(url))
        .catch(() => {});
    }
  }, [mobileUrl]);
  if (!isPhoneMockup) {
    return (
      <div className="min-h-screen bg-black text-white flex justify-center">
        <div className="w-full max-w-[640px] min-h-screen border-x border-cyan-950/60 bg-black flex flex-col relative shadow-2xl">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-3 sm:p-8 relative overflow-hidden select-none">
      {/* Neon Blue & Neon Cyan Ambient Glows */}
      <div className="absolute top-1/4 -left-36 w-96 h-96 bg-cyan-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-36 w-96 h-96 bg-blue-600/20 rounded-full blur-[140px] pointer-events-none" />

      {/* Desktop Left Sidebar */}
      <aside className="hidden xl:flex flex-col w-72 mr-10 space-y-4 shrink-0 animate-in fade-in">
        <div className="p-5 rounded-3xl bg-neutral-950/90 border border-cyan-950 space-y-3 shadow-2xl">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(0,210,255,0.8)]" />
            <h2 className="font-bold text-sm tracking-wide text-white lowercase font-mono">lostandfound</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            University of Kurdistan Hewlêr • CSE301 Team Software Engineering Project.
          </p>

          <div className="flex items-center space-x-1.5 p-2 rounded-xl bg-black border border-cyan-950 text-[11px] text-cyan-400 font-mono">
            <Database className="w-3.5 h-3.5" />
            <span>SQLite Embedded Database Active</span>
          </div>

          <div className="pt-2 border-t border-cyan-950/80 space-y-1.5 text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Team:</span>
              <span className="font-semibold text-cyan-400">Smartware</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Scrum Master:</span>
              <span>Ayoub Ahmed</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Lead Dev:</span>
              <span>Zhima Karkhi</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">UI/UX Lead:</span>
              <span>Nasik Fouad</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Frontend & QA:</span>
              <span>Dareen Ahmed</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Supervisor:</span>
              <span className="text-cyan-400">Ms. Naz</span>
            </div>
          </div>
        </div>

        {/* Live SQLite Campus Metrics in Neon Blue */}
        <div className="p-5 rounded-3xl bg-neutral-950/90 border border-cyan-950 space-y-3 shadow-2xl">
          <h3 className="font-bold text-xs uppercase tracking-wider text-cyan-400 font-mono">
            SQLite Database Stats
          </h3>
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-2xl bg-black border border-cyan-950">
              <span className="block font-bold text-base text-rose-500">{stats.lostCount}</span>
              <span className="text-[10px] text-slate-400">Active Lost</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-black border border-cyan-950">
              <span className="block font-bold text-base text-cyan-400">{stats.foundCount}</span>
              <span className="text-[10px] text-slate-400">Items Found</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-black border border-cyan-950 col-span-2">
              <span className="block font-bold text-base text-blue-400">{stats.reunitedCount}</span>
              <span className="text-[10px] text-slate-400">Reunited With Owners 🎉</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Phone Mockup Frame: Neon Black Titanium with Cyan Accent */}
      <div className="relative w-[393px] h-[844px] max-h-[95vh] rounded-[52px] bg-black p-3 shadow-[0_0_60px_rgba(0,0,0,0.95),0_0_25px_rgba(0,210,255,0.2)] ring-1 ring-cyan-950/80 border-4 border-neutral-900 flex flex-col overflow-hidden">
        {/* Dynamic Island */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-7 bg-neutral-950 rounded-full z-50 flex items-center justify-between px-3 shadow-inner pointer-events-none border border-neutral-900">
          <div className="w-2.5 h-2.5 rounded-full bg-black border border-neutral-800" />
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-950 border border-cyan-800" />
        </div>

        {/* Frame Buttons */}
        <div className="absolute -left-[7px] top-28 w-[3px] h-10 bg-neutral-800 rounded-l" />
        <div className="absolute -left-[7px] top-42 w-[3px] h-12 bg-neutral-800 rounded-l" />
        <div className="absolute -left-[7px] top-58 w-[3px] h-12 bg-neutral-800 rounded-l" />
        <div className="absolute -right-[7px] top-36 w-[3px] h-16 bg-neutral-800 rounded-r" />

        {/* Inner Phone Screen */}
        <div className="relative w-full h-full rounded-[44px] bg-black overflow-y-auto no-scrollbar flex flex-col pt-7">
          {children}
        </div>
      </div>

      {/* Desktop Right Sidebar */}
      <aside className="hidden xl:flex flex-col w-72 ml-10 space-y-4 shrink-0 animate-in fade-in">
        {/* Open on Phone Live QR Widget */}
        <div className="p-4 rounded-3xl bg-neutral-950/90 border border-cyan-500/40 space-y-3 shadow-[0_0_25px_rgba(0,210,255,0.15)] text-center">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-cyan-400 font-bold text-xs">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Open On Phone</span>
            </div>
            <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800">
              LAN
            </span>
          </div>

          <div className="flex justify-center p-2 bg-white rounded-xl shadow-inner border border-cyan-400/60 cursor-pointer" onClick={onOpenPhonePairing}>
            {sidebarQr ? (
              <img src={sidebarQr} alt="Scan with Phone" className="w-32 h-32 rounded" />
            ) : (
              <div className="w-32 h-32 flex items-center justify-center text-black text-[10px]">
                Loading QR...
              </div>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-white">Scan with Camera</p>
            <p className="text-[10px] text-slate-400 leading-tight">
              Connect to same Wi-Fi & scan to test full mobile responsiveness on your phone!
            </p>
          </div>

          <button
            onClick={onOpenPhonePairing}
            className="w-full py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/80 border border-cyan-700/60 text-[11px] font-bold text-cyan-300 transition flex items-center justify-center space-x-1.5"
          >
            <QrCode className="w-3 h-3 text-cyan-400" />
            <span>Expand QR Code & Link</span>
          </button>
        </div>

        <div className="p-5 rounded-3xl bg-neutral-950/90 border border-cyan-950 space-y-3 shadow-2xl">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-200">
              Campus Security Protocol
            </h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            All records persist in SQLite (<span className="font-mono text-cyan-400">server/laf_system.db</span>). Finders withhold 1 secret question to eliminate fraud.
          </p>
          <button
            onClick={onOpenCustomerService}
            className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-cyan-950 text-xs font-semibold text-cyan-300 transition flex items-center justify-center space-x-2 hover:border-cyan-400/50"
          >
            <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
            <span>Open Help Desk / Hotline</span>
          </button>
        </div>

        <div className="p-5 rounded-3xl bg-neutral-950/90 border border-cyan-950 text-xs text-slate-300 space-y-2 shadow-2xl">
          <span className="font-bold text-cyan-400 flex items-center space-x-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>Campus Radar Feature:</span>
          </span>
          <p className="leading-relaxed text-slate-400">
            Use the campus zone tabs at the top of the feed to view items found in your specific building (Library, Lab 3, Cafeteria, etc.).
          </p>
        </div>
      </aside>
    </div>
  );
}
