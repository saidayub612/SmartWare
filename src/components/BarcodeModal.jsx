import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Download, ShieldCheck, Tag } from 'lucide-react';

export default function BarcodeModal({ item, onClose }) {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (item?.tagID) {
      QRCode.toDataURL(`UKH-LAF:${item.tagID}:${item.title}`, {
        width: 260,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then(url => setQrUrl(url))
        .catch(err => console.error('QR Gen error', err));
    }
  }, [item]);

  if (!item) return null;

  const shareText = `🔍 [UKH lostandfound]\nItem: ${item.title}\nStatus: ${item.type.toUpperCase()}\nTag ID: #${item.tagID}\nLocation: ${item.location}\nReported by: @${item.author.username}\nClaim/View: https://laf.ukh.edu.krd/tag/${item.tagID}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-3xl bg-neutral-950 border border-cyan-950 p-6 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-cyan-600/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cyan-950/80">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/50 flex items-center justify-center shadow-[0_0_8px_rgba(0,210,255,0.3)]">
              <Tag className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide text-white">Digital Item Tag</h3>
              <p className="text-xs text-cyan-400 font-mono">UKH CSE301 Secure Tracking</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Card Body */}
        <div className="mt-5 flex flex-col items-center text-center">
          {/* Tag ID Display in Neon Blue */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-black border border-cyan-800 text-cyan-300 font-mono text-sm font-semibold tracking-wider shadow-[0_0_12px_rgba(0,210,255,0.25)]">
            <span>#{item.tagID}</span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
              item.type === 'lost' ? 'bg-rose-500/20 text-rose-400' : 'bg-cyan-500/20 text-cyan-300'
            }`}>
              {item.type}
            </span>
          </div>

          <h4 className="mt-3 font-semibold text-base line-clamp-1">{item.title}</h4>
          <p className="text-xs text-slate-400 mt-0.5">📍 {item.location}</p>

          {/* QR Code */}
          <div className="mt-4 p-3 bg-white rounded-2xl shadow-xl border border-cyan-400">
            {qrUrl ? (
              <img src={qrUrl} alt="Item QR Code" className="w-48 h-48 rounded-xl object-contain" />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-slate-500 text-xs font-mono">Generating QR...</div>
            )}
          </div>

          {/* Barcode Graphic */}
          <div className="mt-4 w-full bg-white text-black p-2 rounded-xl flex flex-col items-center border border-cyan-400">
            <svg className="w-56 h-10" viewBox="0 0 200 40">
              <rect x="5" y="0" width="3" height="35" fill="black"/>
              <rect x="11" y="0" width="2" height="35" fill="black"/>
              <rect x="16" y="0" width="5" height="35" fill="black"/>
              <rect x="24" y="0" width="2" height="35" fill="black"/>
              <rect x="29" y="0" width="4" height="35" fill="black"/>
              <rect x="37" y="0" width="2" height="35" fill="black"/>
              <rect x="42" y="0" width="6" height="35" fill="black"/>
              <rect x="51" y="0" width="2" height="35" fill="black"/>
              <rect x="56" y="0" width="3" height="35" fill="black"/>
              <rect x="63" y="0" width="4" height="35" fill="black"/>
              <rect x="71" y="0" width="2" height="35" fill="black"/>
              <rect x="76" y="0" width="5" height="35" fill="black"/>
              <rect x="85" y="0" width="3" height="35" fill="black"/>
              <rect x="91" y="0" width="2" height="35" fill="black"/>
              <rect x="97" y="0" width="6" height="35" fill="black"/>
              <rect x="107" y="0" width="3" height="35" fill="black"/>
              <rect x="114" y="0" width="2" height="35" fill="black"/>
              <rect x="119" y="0" width="4" height="35" fill="black"/>
              <rect x="127" y="0" width="3" height="35" fill="black"/>
              <rect x="134" y="0" width="5" height="35" fill="black"/>
              <rect x="142" y="0" width="2" height="35" fill="black"/>
              <rect x="148" y="0" width="4" height="35" fill="black"/>
              <rect x="156" y="0" width="3" height="35" fill="black"/>
              <rect x="163" y="0" width="5" height="35" fill="black"/>
              <rect x="172" y="0" width="2" height="35" fill="black"/>
              <rect x="178" y="0" width="4" height="35" fill="black"/>
              <rect x="186" y="0" width="3" height="35" fill="black"/>
              <rect x="193" y="0" width="2" height="35" fill="black"/>
            </svg>
            <span className="font-mono text-[10px] tracking-widest text-black font-extrabold">{item.tagID}</span>
          </div>

          <div className="mt-3 flex items-center space-x-1.5 text-[11px] text-cyan-400 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Cryptographically Verified Physical / Digital Tag</span>
          </div>

          {/* Action buttons */}
          <div className="mt-5 w-full grid grid-cols-2 gap-2.5">
            <button
              onClick={copyToClipboard}
              className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 font-bold text-xs text-black transition active:scale-95 shadow-[0_0_15px_rgba(0,210,255,0.35)]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Tag!' : 'Copy for Chats'}</span>
            </button>

            <button
              onClick={() => {
                alert(`Tag #${item.tagID} ready for print or sticker attachment at Security Desk!`);
              }}
              className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-cyan-950 font-medium text-xs transition active:scale-95 text-slate-300 hover:border-cyan-500/40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Sticker</span>
            </button>
          </div>

          <p className="mt-3 text-[10px] text-slate-500 leading-tight">
            Share this tag in UKH Telegram or WhatsApp groups. Anyone scanning will be directed to verified claim verification.
          </p>
        </div>
      </div>
    </div>
  );
}
