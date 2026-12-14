import React, { useState } from 'react';
import { X, Copy, Check, QrCode } from 'lucide-react';
import { UKH_USERS } from '../data/initialData';
import { sound } from '../utils/sound';

export default function ShareModal({ item, currentUser, onClose, onOpenBarcode }) {
  const [copied, setCopied] = useState(false);
  const [sentUsers, setSentUsers] = useState({});

  if (!item) return null;

  const shareUrl = `https://laf.ukh.edu.krd/tag/${item.tagID}`;
  const shareText = `🔍 [lostandfound • UKH]\n${item.type.toUpperCase()}: ${item.title}\n📍 Location: ${item.location}\nTag: #${item.tagID}\nLink: ${shareUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    sound.playPop();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendToUser = (userId) => {
    sound.playSuccess();
    setSentUsers(prev => ({ ...prev, [userId]: true }));
  };

  const classmates = UKH_USERS.filter(u => u.id !== currentUser.id);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden flex flex-col">
        {/* Top Handle */}
        <div className="w-12 h-1.5 bg-neutral-800 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/80">
          <h3 className="font-bold text-sm tracking-wide text-white">Share Item</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item preview */}
        <div className="px-6 py-3 border-b border-cyan-950 bg-black flex items-center space-x-3">
          <img
            src={item.photoUrl}
            alt={item.title}
            className="w-12 h-12 rounded-xl object-cover border border-cyan-950"
          />
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-mono text-cyan-400 font-semibold">#{item.tagID}</span>
            <h4 className="font-semibold text-xs truncate text-white">{item.title}</h4>
            <p className="text-[11px] text-slate-400 truncate">📍 {item.location}</p>
          </div>
        </div>

        {/* Direct Send */}
        <div className="p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-400 px-2 font-mono">Send in Direct Message</p>
          <div className="flex items-center space-x-3 overflow-x-auto pb-2 no-scrollbar px-2">
            {classmates.map((user) => {
              const isSent = !!sentUsers[user.id];
              return (
                <div key={user.id} className="flex flex-col items-center space-y-1 shrink-0 w-16">
                  <div className="relative">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover border border-cyan-950"
                    />
                    {isSent && (
                      <div className="absolute inset-0 bg-cyan-500/80 rounded-full flex items-center justify-center">
                        <Check className="w-5 h-5 text-black" />
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-300 truncate w-full text-center">
                    {user.name.split(' ')[0]}
                  </span>
                  <button
                    onClick={() => handleSendToUser(user.id)}
                    disabled={isSent}
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isSent
                        ? 'bg-neutral-900 text-slate-500'
                        : 'bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold active:scale-95 shadow-[0_0_8px_rgba(0,210,255,0.4)]'
                    }`}
                  >
                    {isSent ? 'Sent' : 'Send'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Share Action Row */}
        <div className="p-4 border-t border-cyan-950 grid grid-cols-2 gap-2.5">
          <button
            onClick={handleCopy}
            className="flex items-center justify-center space-x-2 py-3 px-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold transition active:scale-95 border border-cyan-950 hover:border-cyan-500/50 text-slate-200"
          >
            {copied ? <Check className="w-4 h-4 text-cyan-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
            <span>{copied ? 'Copied Link!' : 'Copy Link & Tag'}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenBarcode(item);
            }}
            className="flex items-center justify-center space-x-2 py-3 px-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 text-xs font-extrabold text-black transition active:scale-95 shadow-[0_0_15px_rgba(0,210,255,0.4)]"
          >
            <QrCode className="w-4 h-4" />
            <span>Show QR / Barcode</span>
          </button>
        </div>
      </div>
    </div>
  );
}
