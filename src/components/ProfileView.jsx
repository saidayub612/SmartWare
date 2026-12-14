import React, { useState } from 'react';
import {
  ShieldCheck,
  Bookmark,
  Grid,
  Copy,
  Check,
  Lock,
  ChevronDown,
  UserPlus,
  QrCode
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function ProfileView({
  currentUser,
  allUsers,
  items,
  onSwitchUser,
  onSelectItem,
  onOpenCustomerService,
  onOpenAuth,
  onOpenPhonePairing
}) {
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'claims' | 'saved'
  const [copiedHash, setCopiedHash] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // User's own items
  const userItems = items.filter(it => it.author.id === currentUser.id);

  // Items user claimed
  const claimedItems = items.filter(it =>
    it.claims?.some(c => c.claimant.id === currentUser.id)
  );

  // Saved items
  const savedItems = items.filter(it =>
    currentUser.savedItemIds?.includes(it.id)
  );

  const handleCopyHash = () => {
    navigator.clipboard.writeText(currentUser.hashedId);
    sound.playPop();
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="w-full pb-24 text-white">
      {/* Top Bar with Profile Switcher */}
      <div className="sticky top-0 z-20 bg-black/95 backdrop-blur-md px-4 py-3.5 border-b border-cyan-950 flex items-center justify-between">
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center space-x-1.5 font-bold text-sm tracking-wide text-white hover:text-cyan-400 font-mono"
          >
            <span>{currentUser.username}</span>
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          </button>

          {/* Quick Demo Profile Switcher */}
          {showUserDropdown && (
            <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-neutral-950 border border-cyan-900/80 shadow-[0_0_30px_rgba(0,0,0,0.9),0_0_15px_rgba(0,210,255,0.2)] p-2 z-50 animate-in fade-in">
              <div className="px-2 py-1 text-[10px] uppercase font-bold text-cyan-400 font-mono">
                Switch Demo Profile (Team)
              </div>
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    sound.playPop();
                    onSwitchUser(u);
                    setShowUserDropdown(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left transition ${
                    u.id === currentUser.id
                      ? 'bg-cyan-950/80 text-cyan-300 font-semibold border border-cyan-800'
                      : 'hover:bg-neutral-900 text-slate-300'
                  }`}
                >
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="truncate font-semibold">{u.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono truncate">{u.role}</p>
                  </div>
                </button>
              ))}
              <div className="pt-1 mt-1 border-t border-cyan-950">
                <button
                  onClick={() => {
                    sound.playPop();
                    setShowUserDropdown(false);
                    onOpenAuth();
                  }}
                  className="w-full flex items-center space-x-2 p-2 rounded-xl text-left bg-cyan-950/40 hover:bg-cyan-900/40 text-cyan-300 font-semibold text-xs border border-cyan-800/40 transition"
                >
                  <UserPlus className="w-4 h-4 text-cyan-400" />
                  <span>+ Create New Account</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onOpenCustomerService}
          className="text-xs px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-cyan-950 font-semibold text-cyan-300 transition hover:border-cyan-500/50"
        >
          Customer Service (US-01)
        </button>
      </div>

      {/* Profile Bio & Stats */}
      <div className="px-4 py-5 space-y-4">
        <div className="flex items-center space-x-5">
          {/* Avatar with Neon Blue Ring */}
          <div className="w-20 h-20 rounded-full p-[2.5px] bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 shrink-0 shadow-[0_0_20px_rgba(0,210,255,0.4)]">
            <div className="w-full h-full rounded-full p-[2px] bg-black">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="flex-1 grid grid-cols-3 text-center">
            <div>
              <span className="block font-bold text-base text-white">{userItems.length}</span>
              <span className="text-[11px] text-slate-400">Reports</span>
            </div>
            <div>
              <span className="block font-bold text-base text-white">{currentUser.foundCount || 0}</span>
              <span className="text-[11px] text-slate-400">Returned</span>
            </div>
            <div>
              <span className="block font-bold text-base text-cyan-400 font-mono">
                {currentUser.rewardPoints || 0}
              </span>
              <span className="text-[11px] text-slate-400">Karma Pts</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="text-xs space-y-1">
          <h2 className="font-bold text-sm text-white flex items-center space-x-1.5">
            <span>{currentUser.name}</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </h2>
          <p className="text-cyan-400 font-mono font-medium">{currentUser.role}</p>
          <p className="text-slate-300">{currentUser.bio}</p>
        </div>

        {/* Cryptographic SHA-256 Student ID Card (NFR-04 Compliance) */}
        <div className="p-3.5 rounded-2xl bg-neutral-950 border border-cyan-950 space-y-2 shadow-[0_0_15px_rgba(0,210,255,0.15)]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center space-x-1.5 font-mono">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>NFR-04 Cryptographic Student ID Hash</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold">
              UKH Verified
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-black border border-cyan-950">
            <div className="font-mono text-[11px] text-slate-400 truncate mr-2">
              <span className="text-cyan-400 font-semibold">{currentUser.studentId}</span>
              <span className="text-neutral-700 mx-1.5">|</span>
              <span className="text-slate-300">
                {currentUser.hashedId ? `${currentUser.hashedId.slice(0, 12)}...${currentUser.hashedId.slice(-8)}` : 'Generating hash...'}
              </span>
            </div>
            <button
              onClick={handleCopyHash}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-slate-300 shrink-0 hover:text-cyan-400"
              title="Copy Full SHA-256 Hash"
            >
              {copiedHash ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Resolves hexadecimal ambiguity: IDs are stored as irreversible cryptographic SHA-256 hashes.
          </p>
        </div>

        {/* Profile Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => {
              sound.playPop();
              onOpenAuth();
            }}
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-xs transition flex items-center justify-center space-x-1.5 shadow-[0_0_15px_rgba(0,210,255,0.3)]"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Create Account</span>
          </button>

          <button
            onClick={() => {
              sound.playPop();
              onOpenPhonePairing();
            }}
            className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-cyan-800/60 hover:border-cyan-400 text-cyan-300 hover:text-white font-bold text-xs transition flex items-center justify-center space-x-1.5"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
            <span>Open on Phone</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-cyan-950 flex items-center justify-around text-xs">
        <button
          onClick={() => {
            sound.playTabClick();
            setActiveTab('reports');
          }}
          className={`flex-1 py-3 flex items-center justify-center space-x-1.5 border-b-2 font-semibold transition ${
            activeTab === 'reports'
              ? 'border-cyan-400 text-cyan-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Grid className="w-4 h-4" />
          <span>My Reports ({userItems.length})</span>
        </button>

        <button
          onClick={() => {
            sound.playTabClick();
            setActiveTab('claims');
          }}
          className={`flex-1 py-3 flex items-center justify-center space-x-1.5 border-b-2 font-semibold transition ${
            activeTab === 'claims'
              ? 'border-cyan-400 text-cyan-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>My Claims ({claimedItems.length})</span>
        </button>

        <button
          onClick={() => {
            sound.playTabClick();
            setActiveTab('saved');
          }}
          className={`flex-1 py-3 flex items-center justify-center space-x-1.5 border-b-2 font-semibold transition ${
            activeTab === 'saved'
              ? 'border-cyan-400 text-cyan-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved ({savedItems.length})</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-0.5 sm:gap-1 p-0.5 sm:p-2">
        {activeTab === 'reports' &&
          userItems.map(item => (
            <div
              key={item.id}
              onClick={() => {
                sound.playPop();
                onSelectItem(item);
              }}
              className="relative aspect-square cursor-pointer bg-neutral-950 group overflow-hidden border border-cyan-950/40"
            >
              <img
                src={item.photoUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
              />
              <div className="absolute top-1 left-1">
                <span
                  className={`text-[8px] uppercase font-bold font-mono px-1.5 py-0.5 rounded ${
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
            </div>
          ))}

        {activeTab === 'claims' &&
          claimedItems.map(item => (
            <div
              key={item.id}
              onClick={() => {
                sound.playPop();
                onSelectItem(item);
              }}
              className="relative aspect-square cursor-pointer bg-neutral-950 group overflow-hidden border border-cyan-950/40"
            >
              <img
                src={item.photoUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
              />
              <div className="absolute top-1 left-1">
                <span className="text-[8px] uppercase font-bold font-mono px-1.5 py-0.5 rounded bg-cyan-600 text-black">
                  Claimed
                </span>
              </div>
            </div>
          ))}

        {activeTab === 'saved' &&
          savedItems.map(item => (
            <div
              key={item.id}
              onClick={() => {
                sound.playPop();
                onSelectItem(item);
              }}
              className="relative aspect-square cursor-pointer bg-neutral-950 group overflow-hidden border border-cyan-950/40"
            >
              <img
                src={item.photoUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
              />
              <div className="absolute top-1 left-1">
                <span className="text-[8px] uppercase font-bold font-mono px-1.5 py-0.5 rounded bg-neutral-900 text-slate-300">
                  Saved
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
