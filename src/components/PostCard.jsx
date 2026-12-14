import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Clock,
  Sparkles,
  Tag,
  ChevronRight
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function PostCard({
  item,
  currentUser,
  onLike,
  onSave,
  onOpenComments,
  onOpenShare,
  onOpenBarcode,
  onOpenClaim,
  onOpenReviewClaims,
  onOpenChat
}) {
  const [doubleTapHeart, setDoubleTapHeart] = useState(false);
  const [lastTap, setLastTap] = useState(0);
  const [showLaserTag, setShowLaserTag] = useState(false);

  const isLiked = item.likedBy?.includes(currentUser.id);
  const isSaved = currentUser.savedItemIds?.includes(item.id);
  const isAuthor = item.author.id === currentUser.id;

  // Check user claim status
  const userClaim = item.claims?.find(c => c.claimant.id === currentUser.id);

  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap < DOUBLE_TAP_DELAY) {
      sound.playPop();
      if (!isLiked) {
        onLike(item.id);
      }
      setDoubleTapHeart(true);
      setTimeout(() => setDoubleTapHeart(false), 850);
    }
    setLastTap(now);
  };

  const handleLikeClick = () => {
    sound.playPop();
    onLike(item.id);
  };

  const handleSaveClick = () => {
    sound.playPop();
    onSave(item.id);
  };

  // Stepper state calculation
  const getProgressStep = () => {
    if (item.status === 'reunited') return 4;
    if (item.claims?.some(c => c.status === 'approved')) return 3;
    if (item.claims && item.claims.length > 0) return 2;
    return 1;
  };

  const progressStep = getProgressStep();

  return (
    <article className="w-full bg-neutral-950 border-b sm:border border-cyan-950/80 text-white pb-3.5 sm:rounded-3xl sm:mb-5 shadow-2xl overflow-hidden backdrop-blur-md hover:border-cyan-800/60 transition-colors">
      {/* Post Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/60 border-b border-cyan-950/60">
        <div className="flex items-center space-x-3 min-w-0">
          {/* Avatar with Neon Cyan to Electric Blue Ring */}
          <div className="w-10 h-10 rounded-full p-[1.5px] bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-500 shrink-0 shadow-[0_0_12px_rgba(0,210,255,0.3)]">
            <div className="w-full h-full rounded-full p-[1.5px] bg-black">
              <img
                src={item.author.avatar}
                alt={item.author.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-xs text-slate-100 truncate">
                {item.author.username}
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-1.5 py-0.2 rounded border border-cyan-800/60">
                {item.author.studentId}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-[11px] text-slate-400 truncate">
              <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {/* Status Badge */}
          <span
            className={`text-[10px] uppercase font-mono font-extrabold px-2.5 py-1 rounded-full tracking-wider border shadow-sm ${
              item.status === 'reunited'
                ? 'bg-blue-950/70 text-cyan-300 border-cyan-500/50 shadow-[0_0_10px_rgba(0,210,255,0.25)]'
                : item.type === 'lost'
                ? 'bg-rose-950/60 text-rose-400 border-rose-500/50'
                : 'bg-cyan-950/70 text-cyan-300 border-cyan-500/50 shadow-[0_0_8px_rgba(0,210,255,0.25)]'
            }`}
          >
            {item.status === 'reunited' ? '✨ Reunited' : item.type === 'lost' ? '🔴 Seeking' : '🟢 Secured'}
          </span>

          {/* Quick Flip Tag view */}
          <button
            onClick={() => {
              sound.playTabClick();
              setShowLaserTag(!showLaserTag);
            }}
            className={`p-1.5 rounded-lg border transition ${
              showLaserTag
                ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_10px_rgba(0,210,255,0.5)]'
                : 'bg-neutral-900 text-slate-300 border-neutral-800 hover:text-cyan-400 hover:border-cyan-800'
            }`}
            title="Toggle Scannable Physical Tag"
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Media or Physical Laser Tag View */}
      <div
        className="relative w-full aspect-square bg-black overflow-hidden cursor-pointer select-none"
        onClick={handleDoubleTap}
      >
        {!showLaserTag ? (
          <>
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-full h-full object-cover transition duration-300"
              loading="lazy"
            />

            {/* Double Tap Heart Burst */}
            {doubleTapHeart && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Heart className="w-28 h-28 text-cyan-400 fill-cyan-400 animate-heart-burst drop-shadow-[0_0_25px_rgba(0,210,255,0.8)]" />
              </div>
            )}

            {/* Floating TagID Pill */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                onOpenBarcode(item);
              }}
              className="absolute top-3 left-3 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-cyan-800/80 text-cyan-300 font-mono text-[11px] font-bold shadow-[0_0_12px_rgba(0,210,255,0.25)] hover:border-cyan-400 transition"
            >
              <Tag className="w-3 h-3 text-cyan-400" />
              <span>#{item.tagID}</span>
            </div>

            {/* Secret Withheld Badge for Found Items */}
            {item.type === 'found' && item.secretQuestion && (
              <div className="absolute bottom-3 left-3 flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyan-400/90 backdrop-blur-md text-black font-extrabold text-[10px] shadow-[0_0_12px_rgba(0,210,255,0.4)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Anti-Fraud: Detail Withheld</span>
              </div>
            )}
          </>
        ) : (
          /* Interactive Laser Tag & Barcode Card */
          <div className="w-full h-full p-6 bg-gradient-to-br from-neutral-950 via-black to-blue-950/40 flex flex-col items-center justify-center text-center">
            <div className="p-3 bg-white rounded-2xl shadow-2xl border border-cyan-400">
              <svg className="w-44 h-12" viewBox="0 0 200 40">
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
              <span className="font-mono text-xs tracking-widest text-black font-extrabold">{item.tagID}</span>
            </div>

            <h4 className="mt-4 font-bold text-sm text-slate-100">{item.title}</h4>
            <p className="text-xs text-cyan-400 font-mono mt-0.5">#{item.tagID} • UKH Physical Asset</p>
            <p className="text-[11px] text-slate-400 max-w-xs mt-2">
              Auto-generated tracking tag (US-06). Paste into student Telegram chats for immediate claim routing.
            </p>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowLaserTag(false);
              }}
              className="mt-4 px-4 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-xs text-cyan-300 border border-cyan-900 font-semibold"
            >
              Back to Photo
            </button>
          </div>
        )}
      </div>

      {/* Stepper Progress Bar */}
      <div className="px-4 py-2 bg-black/80 border-y border-cyan-950/70 flex items-center justify-between text-[10px] font-semibold text-slate-500 font-mono">
        <div className={`flex items-center space-x-1 ${progressStep >= 1 ? 'text-cyan-400' : ''}`}>
          <span>1. Reported</span>
        </div>
        <ChevronRight className="w-3 h-3 text-neutral-700" />
        <div className={`flex items-center space-x-1 ${progressStep >= 2 ? 'text-cyan-400' : ''}`}>
          <span>2. Claimed ({item.claims?.length || 0})</span>
        </div>
        <ChevronRight className="w-3 h-3 text-neutral-700" />
        <div className={`flex items-center space-x-1 ${progressStep >= 3 ? 'text-blue-400' : ''}`}>
          <span>3. Verified</span>
        </div>
        <ChevronRight className="w-3 h-3 text-neutral-700" />
        <div className={`flex items-center space-x-1 ${progressStep === 4 ? 'text-cyan-300' : ''}`}>
          <span>4. Reunited 🎉</span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLikeClick}
              className="hover:scale-110 active:scale-95 transition"
              title="Reachability Boost"
            >
              <Heart
                className={`w-6 h-6 ${
                  isLiked ? 'fill-cyan-400 text-cyan-400 drop-shadow-[0_0_8px_rgba(0,210,255,0.7)]' : 'text-slate-400 hover:text-white'
                }`}
              />
            </button>

            <button
              onClick={() => onOpenComments(item)}
              className="hover:scale-110 active:scale-95 transition text-slate-400 hover:text-cyan-400"
              title="Comments & Campus Tips"
            >
              <MessageCircle className="w-6 h-6" />
            </button>

            <button
              onClick={() => onOpenShare(item)}
              className="hover:scale-110 active:scale-95 transition text-slate-400 hover:text-cyan-400"
              title="Share in Campus Groups"
            >
              <Share2 className="w-5 h-5" />
            </button>

            <button
              onClick={() => onOpenBarcode(item)}
              className="hover:scale-110 active:scale-95 transition text-slate-400 hover:text-cyan-400"
              title="Digital Passport & QR"
            >
              <QrCode className="w-5 h-5 text-cyan-400" />
            </button>
          </div>

          <button
            onClick={handleSaveClick}
            className="hover:scale-110 active:scale-95 transition"
            title="Save to My List"
          >
            <Bookmark
              className={`w-6 h-6 ${
                isSaved ? 'fill-cyan-400 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            />
          </button>
        </div>

        {/* Upvotes Count */}
        <div className="mt-2 text-xs font-bold text-slate-200">
          {item.likes || 0} campus reachability boosts
        </div>

        {/* Caption */}
        <div className="mt-1 text-xs leading-relaxed space-y-1">
          <div>
            <span className="font-bold text-white mr-1.5 font-mono">
              @{item.author.username}
            </span>
            <span className="font-semibold text-cyan-400 mr-1.5">[{item.title}]</span>
            <span className="text-slate-300">{item.description}</span>
          </div>

          <div className="flex items-center space-x-2 pt-1 text-[11px]">
            <span className="px-2 py-0.5 rounded-md bg-neutral-900 border border-cyan-950 text-cyan-300 font-medium font-mono text-[10px]">
              {item.category}
            </span>
            <span className="flex items-center space-x-1 text-slate-500 font-mono text-[10px]">
              <Clock className="w-3 h-3" />
              <span>{item.date} • {item.time}</span>
            </span>
          </div>
        </div>

        {/* Comments CTA */}
        {item.comments && item.comments.length > 0 ? (
          <button
            onClick={() => onOpenComments(item)}
            className="mt-1.5 text-xs text-slate-400 hover:text-cyan-300 block"
          >
            View all {item.comments.length} student comments
          </button>
        ) : (
          <button
            onClick={() => onOpenComments(item)}
            className="mt-1.5 text-xs text-slate-500 hover:text-cyan-400 block"
          >
            Add a campus tip or sighting...
          </button>
        )}

        {/* CLAIM / VERIFICATION INTERACTION CTA */}
        <div className="mt-3 pt-2.5 border-t border-cyan-950/80">
          {item.status === 'reunited' ? (
            <div className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-cyan-950/30 border border-cyan-500/40 text-cyan-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>Reunited With Rightful Owner 🎉</span>
            </div>
          ) : isAuthor ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onOpenReviewClaims(item)}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition active:scale-98 border border-cyan-950 hover:border-cyan-500/50 flex items-center justify-center space-x-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Review Claims ({item.claims?.length || 0})</span>
                {item.claims?.some(c => c.status === 'pending') && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(0,210,255,0.9)]" />
                )}
              </button>

              <button
                onClick={() => onOpenBarcode(item)}
                className="py-2.5 px-3.5 rounded-2xl bg-black hover:bg-neutral-900 text-slate-300 font-semibold text-xs border border-cyan-950"
              >
                Tag & Poster
              </button>
            </div>
          ) : userClaim ? (
            <div
              onClick={() => {
                if (userClaim.status === 'approved') {
                  onOpenChat(item.author, item);
                } else {
                  alert(`Your claim is currently ${userClaim.status.toUpperCase()}. Awaiting finder review.`);
                }
              }}
              className={`cursor-pointer flex items-center justify-between py-2.5 px-3.5 rounded-2xl border text-xs font-semibold transition ${
                userClaim.status === 'approved'
                  ? 'bg-cyan-950/40 border-cyan-500/60 text-cyan-300 shadow-[0_0_15px_rgba(0,210,255,0.2)]'
                  : 'bg-blue-950/30 border-blue-500/40 text-blue-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>
                  {userClaim.status === 'approved'
                    ? 'Proof Verified! Direct Contact Unlocked'
                    : 'Claim Pending Finder Verification'}
                </span>
              </div>
              <span className="text-[10px] underline font-mono">
                {userClaim.status === 'approved' ? 'Open Chat →' : 'Details'}
              </span>
            </div>
          ) : item.type === 'found' ? (
            <button
              onClick={() => {
                sound.playPop();
                onOpenClaim(item);
              }}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-xs transition active:scale-98 shadow-[0_0_20px_rgba(0,210,255,0.4)] flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>This Belongs to Me (Submit Proof)</span>
            </button>
          ) : (
            <button
              onClick={() => onOpenComments(item)}
              className="w-full py-2.5 px-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-slate-200 font-semibold text-xs border border-cyan-950 hover:border-cyan-800 flex items-center justify-center space-x-1.5 transition active:scale-98"
            >
              <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>I Have Info / Sighted This Item</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
