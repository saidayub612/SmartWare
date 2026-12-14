import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Smartphone,
  Copy,
  Check,
  Wifi,
  Database
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function OpenOnPhoneModal({
  isOpen,
  onClose,
  mobileInfo
}) {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // Network URL: mobileInfo.mobileUrl or detected fallback
  const phoneUrl = mobileInfo?.mobileUrl || `http://${window.location.hostname || '192.168.0.108'}:5173/`;

  useEffect(() => {
    if (isOpen && phoneUrl) {
      QRCode.toDataURL(phoneUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then(url => setQrUrl(url))
        .catch(err => console.error('QR Gen error:', err));
    }
  }, [isOpen, phoneUrl]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(phoneUrl);
    sound.playPop();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-3xl bg-neutral-950 border border-cyan-900/80 p-6 text-white shadow-[0_0_60px_rgba(0,0,0,0.95),0_0_25px_rgba(0,210,255,0.2)] overflow-hidden flex flex-col text-center">
        {/* Glow accent */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-cyan-950 shrink-0">
          <div className="flex items-center space-x-2 text-left">
            <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(0,210,255,0.3)]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight text-white font-mono lowercase">
                open on phone
              </h3>
              <p className="text-[10px] text-cyan-400 font-mono">Mobile LAN Pairing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4 flex flex-col items-center">
          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-2xl shadow-[0_0_25px_rgba(0,210,255,0.3)] border-2 border-cyan-400/80">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt="Scan to open on phone"
                className="w-48 h-48 rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-black text-xs">
                Generating QR...
              </div>
            )}
          </div>

          {/* Quick instructions */}
          <div className="text-xs text-slate-300 space-y-1.5 text-center">
            <p className="font-bold text-white flex items-center justify-center space-x-1.5">
              <Wifi className="w-3.5 h-3.5 text-cyan-400" />
              <span>Connect phone to the same Wi-Fi</span>
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Open your phone camera, scan this QR code, and tap the link to launch the native mobile app!
            </p>
          </div>

          {/* URL Pill & Copy Button */}
          <div className="w-full flex items-center justify-between p-2.5 rounded-xl bg-black border border-cyan-950 text-xs">
            <span className="font-mono text-cyan-300 truncate max-w-[200px] text-[11px]">
              {phoneUrl}
            </span>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-cyan-900/60 text-cyan-400 hover:text-white text-[11px] font-semibold transition flex items-center space-x-1"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Live SQLite Info Banner */}
          <div className="w-full p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-900/40 text-[10px] text-cyan-400 flex items-center justify-center space-x-1.5 font-mono">
            <Database className="w-3 h-3" />
            <span>SQLite Active • Real-time Sync via Reverse Proxy</span>
          </div>
        </div>

        {/* Footer Close */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold text-slate-300 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}
