import React, { useState } from 'react';
import { X, ShieldCheck, AlertCircle, Camera, Lock } from 'lucide-react';
import { sound } from '../utils/sound';

export default function ClaimModal({ item, currentUser, onClose, onSubmitClaim }) {
  const [proofDescription, setProofDescription] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [proofPhoto, setProofPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!item) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!proofDescription.trim()) {
      setError('Please provide proof details describing your item.');
      return;
    }
    if (item.secretQuestion && !secretAnswer.trim()) {
      setError('Please answer the verification security question.');
      return;
    }

    setSubmitting(true);
    sound.playPop();

    setTimeout(() => {
      const claimRecord = {
        id: `claim-${Date.now()}`,
        claimant: currentUser,
        proofDescription,
        secretAnswer,
        proofPhoto: proofPhoto || null,
        status: 'pending',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        adminNote: 'Awaiting finder / security review'
      };

      onSubmitClaim(item.id, claimRecord);
      setSubmitting(false);
      sound.playSuccess();
      onClose();
    }, 400);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setProofPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Handle for mobile */}
        <div className="w-12 h-1.5 bg-neutral-800 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center shadow-[0_0_10px_rgba(0,210,255,0.3)]">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide text-white">Prove Ownership</h3>
              <p className="text-xs text-cyan-400 font-mono">VerificationRecord (US-07)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 no-scrollbar">
          {/* Target Item preview */}
          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-neutral-900/90 border border-cyan-950">
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-14 h-14 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80 font-mono">
                  #{item.tagID}
                </span>
                <span className="text-xs text-slate-400 truncate">{item.category}</span>
              </div>
              <h4 className="font-semibold text-sm truncate mt-0.5">{item.title}</h4>
              <p className="text-[11px] text-slate-400 truncate">Found at {item.location}</p>
            </div>
          </div>

          {/* Privacy Note in Neon Blue */}
          <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-cyan-300 text-xs leading-relaxed">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-cyan-400" />
            <span>
              Per UKH campus security guidelines, finder contact info is protected. Once your proof is approved by the finder or campus security, direct contact and DMs unlock immediately.
            </span>
          </div>

          {error && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-rose-950/30 border border-rose-500/50 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Withheld Secret Question */}
          {item.secretQuestion && (
            <div className="space-y-1.5 p-3.5 rounded-2xl bg-blue-950/30 border border-cyan-900/60">
              <label className="block text-xs font-semibold text-cyan-300 flex items-center space-x-1.5 font-mono">
                <span>🔐 Finder's Security Verification Question</span>
              </label>
              <p className="text-xs text-slate-200 italic bg-black/60 p-2.5 rounded-xl border border-cyan-950">
                "{item.secretQuestion}"
              </p>
              <input
                type="text"
                placeholder="Type your answer to this question..."
                value={secretAnswer}
                onChange={(e) => {
                  setSecretAnswer(e.target.value);
                  setError('');
                }}
                className="w-full mt-2 px-3.5 py-2.5 rounded-xl bg-black border border-cyan-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>
          )}

          {/* Proof description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Proof Description & Distinguishing Features *
            </label>
            <textarea
              rows={3}
              placeholder="Describe unique details (e.g. scratch on corner, wallpaper, specific items inside, when and where you lost it)..."
              value={proofDescription}
              onChange={(e) => {
                setProofDescription(e.target.value);
                setError('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition resize-none"
            />
          </div>

          {/* Optional Supporting Photo */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Supporting Photo or Receipt (Optional)
            </label>
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 cursor-pointer text-xs font-medium text-slate-300 transition active:scale-95">
                <Camera className="w-4 h-4 text-cyan-400" />
                <span>Upload Proof Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {proofPhoto && (
                <div className="relative">
                  <img
                    src={proofPhoto}
                    alt="Proof Preview"
                    className="w-10 h-10 rounded-lg object-cover border border-cyan-400 shadow-[0_0_8px_rgba(0,210,255,0.5)]"
                  />
                  <button
                    type="button"
                    onClick={() => setProofPhoto(null)}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 rounded-full text-white text-[10px] flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-sm transition active:scale-98 shadow-[0_0_20px_rgba(0,210,255,0.4)] flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <span>Submitting Verification...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Submit Ownership Claim</span>
                </>
              )}
            </button>
            <p className="mt-2 text-center text-[11px] text-slate-500 font-mono">
              Submitted as <span className="font-semibold text-slate-300">{currentUser.name}</span> ({currentUser.studentId})
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
