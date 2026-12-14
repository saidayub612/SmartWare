import React from 'react';
import confetti from 'canvas-confetti';
import { X, CheckCircle2, XCircle, MessageCircle, Phone, Mail, ShieldAlert, Award } from 'lucide-react';
import { sound } from '../utils/sound';

export default function ReviewClaimsModal({
  item,
  _currentUser,
  onClose,
  onApproveClaim,
  onRejectClaim,
  onOpenChat
}) {
  if (!item) return null;

  const handleApprove = (claim) => {
    sound.playSuccess();
    try {
      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00d2ff', '#00f2fe', '#3a86ff', '#ffffff']
      });
    } catch {
      // ignore
    }
    onApproveClaim(item.id, claim.id);
  };

  const handleReject = (claim) => {
    sound.playPop();
    onRejectClaim(item.id, claim.id);
  };

  const claims = item.claims || [];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Handle for mobile */}
        <div className="w-12 h-1.5 bg-neutral-800 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/80">
          <div>
            <h3 className="font-bold text-sm tracking-wide text-white">Claims & Proof Verification</h3>
            <p className="text-xs text-cyan-400 font-mono">#{item.tagID} • {claims.length} submission(s)</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Claims List */}
        <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
          {item.secretQuestion && (
            <div className="p-3 bg-neutral-900/90 border border-cyan-950 rounded-2xl text-xs space-y-1">
              <span className="font-semibold text-cyan-400 font-mono">Your Secret Question:</span>
              <p className="text-slate-200">"{item.secretQuestion}"</p>
              {item.secretAnswer && (
                <p className="text-[11px] text-slate-400 font-mono">
                  <span className="font-medium text-cyan-300">Your Expected Answer:</span> {item.secretAnswer}
                </p>
              )}
            </div>
          )}

          {claims.length === 0 ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <ShieldAlert className="w-10 h-10 mx-auto text-cyan-500/40" />
              <p className="text-sm font-medium text-slate-300">No ownership claims submitted yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Share this post's tag <span className="font-mono text-cyan-400">#{item.tagID}</span> in campus groups so the rightful owner can find it!
              </p>
            </div>
          ) : (
            claims.map((claim) => {
              const isApproved = claim.status === 'approved';
              const isRejected = claim.status === 'rejected';

              return (
                <div
                  key={claim.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isApproved
                      ? 'bg-cyan-950/30 border-cyan-500/60 shadow-[0_0_15px_rgba(0,210,255,0.2)]'
                      : isRejected
                      ? 'bg-rose-950/20 border-rose-500/30 opacity-70'
                      : 'bg-neutral-900 border-cyan-950'
                  }`}
                >
                  {/* Claimant Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                    <div className="flex items-center space-x-3">
                      <img
                        src={claim.claimant.avatar}
                        alt={claim.claimant.name}
                        className="w-10 h-10 rounded-full object-cover border border-cyan-800/80 shadow-[0_0_8px_rgba(0,210,255,0.3)]"
                      />
                      <div>
                        <h4 className="font-semibold text-sm leading-tight flex items-center space-x-1.5">
                          <span>{claim.claimant.name}</span>
                          <span className="text-[10px] font-mono text-cyan-400">({claim.claimant.studentId})</span>
                        </h4>
                        <p className="text-xs text-slate-400">Submitted {claim.createdAt}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-full ${
                        isApproved
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(0,210,255,0.3)]'
                          : isRejected
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  {/* Proof Description */}
                  <div className="mt-3 space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-400">Proof Details:</span>
                      <p className="mt-0.5 text-slate-200 bg-black/60 p-2.5 rounded-xl border border-neutral-800">
                        {claim.proofDescription}
                      </p>
                    </div>

                    {claim.secretAnswer && (
                      <div>
                        <span className="font-semibold text-cyan-400 font-mono">Answer to Secret Question:</span>
                        <p className="mt-0.5 text-slate-200 font-mono text-xs bg-cyan-950/40 p-2 rounded-xl border border-cyan-800/40">
                          {claim.secretAnswer}
                        </p>
                      </div>
                    )}

                    {claim.proofPhoto && (
                      <div>
                        <span className="font-semibold text-slate-400">Uploaded Supporting Photo:</span>
                        <img
                          src={claim.proofPhoto}
                          alt="Supporting Proof"
                          className="mt-1 w-28 h-28 object-cover rounded-xl border border-cyan-800/80 shadow-[0_0_10px_rgba(0,210,255,0.25)]"
                        />
                      </div>
                    )}
                  </div>

                  {/* UNLOCKED CONTACT DETAILS (Post-verification US-05 AC1) */}
                  {isApproved && (
                    <div className="mt-4 p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/50 space-y-2 animate-in fade-in shadow-[0_0_15px_rgba(0,210,255,0.2)]">
                      <div className="flex items-center justify-between text-xs font-semibold text-cyan-400">
                        <span className="flex items-center space-x-1 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Owner Verified! Contact Unlocked</span>
                        </span>
                        <span className="text-[11px] text-cyan-300 flex items-center space-x-1 font-mono">
                          <Award className="w-3.5 h-3.5" />
                          <span>+50 Karma Pts</span>
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 space-y-1">
                        <p className="flex items-center space-x-2">
                          <Phone className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-mono">{claim.claimant.phone}</span>
                        </p>
                        <p className="flex items-center space-x-2">
                          <Mail className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{claim.claimant.email}</span>
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onClose();
                          onOpenChat(claim.claimant, item);
                        }}
                        className="w-full mt-2 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 font-extrabold text-xs text-black transition active:scale-95 flex items-center justify-center space-x-1.5 shadow-[0_0_15px_rgba(0,210,255,0.4)]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Open Direct Message to Coordinate Return</span>
                      </button>
                    </div>
                  )}

                  {/* Actions for Pending */}
                  {!isApproved && !isRejected && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleApprove(claim)}
                        className="py-2.5 px-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-[0_0_15px_rgba(0,210,255,0.4)]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Claim</span>
                      </button>

                      <button
                        onClick={() => handleReject(claim)}
                        className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-rose-400 border border-neutral-800 font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Decline</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
