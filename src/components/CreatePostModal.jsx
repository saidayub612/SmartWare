import React, { useState } from 'react';
import {
  X,
  Upload,
  ShieldCheck,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { CATEGORIES, CAMPUS_LOCATIONS } from '../data/initialData';
import { sound } from '../utils/sound';

export default function CreatePostModal({ currentUser, onClose, onCreateReport }) {
  const [type, setType] = useState('lost'); // 'lost' | 'found'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('12:00');

  // Photo
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80');

  // Anti-Fraud Secret Question (for Found Items - R8 / US-03 AC2)
  const [withholdSecret, setWithholdSecret] = useState(true);
  const [secretQuestion, setSecretQuestion] = useState('What specific sticker or serial number is on the backside?');
  const [secretAnswer, setSecretAnswer] = useState('Blue UKH crest sticker');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const samplePresets = [
    {
      title: 'Apple AirPods 3rd Gen',
      category: 'Electronics',
      photo: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80'
    },
    {
      title: 'UKH Student ID Card & Lanyard',
      category: 'IDs & Cards',
      photo: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80'
    },
    {
      title: 'Car Key Fob with Metal Ring',
      category: 'Keys & Wallets',
      photo: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80'
    },
    {
      title: 'Matte Hydro Flask 32oz (Navy)',
      category: 'Accessories',
      photo: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80'
    }
  ];

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide an item name.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide an item description.');
      return;
    }

    setSubmitting(true);
    sound.playPop();

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const tagID = `UKH-LAF-${randomSuffix}`;

    setTimeout(() => {
      const newReport = {
        id: `item-${Date.now()}`,
        type,
        tagID,
        title: title.trim(),
        category,
        description: description.trim(),
        location,
        date,
        time,
        photoUrl,
        author: currentUser,
        likes: 1,
        likedBy: [currentUser.id],
        savedBy: [],
        status: 'active',
        secretQuestion: type === 'found' && withholdSecret ? secretQuestion.trim() : '',
        secretAnswer: type === 'found' && withholdSecret ? secretAnswer.trim() : '',
        comments: [],
        claims: []
      };

      onCreateReport(newReport);
      setSubmitting(false);
      sound.playSuccess();
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile Drag Indicator */}
        <div className="w-12 h-1.5 bg-neutral-800 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/80">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm tracking-wide text-white">Create New Report</span>
            <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-800/80">
              US-02 / US-03
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 no-scrollbar">
          {error && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-rose-950/30 border border-rose-500/50 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Type Selector (Lost vs Found) */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-black rounded-2xl border border-cyan-950">
            <button
              type="button"
              onClick={() => {
                sound.playTabClick();
                setType('lost');
              }}
              className={`py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center space-x-2 ${
                type === 'lost'
                  ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🔴 I Lost Something</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playTabClick();
                setType('found');
              }}
              className={`py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center space-x-2 ${
                type === 'found'
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-extrabold shadow-[0_0_12px_rgba(0,210,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🟢 I Found Something</span>
            </button>
          </div>

          {/* Photo */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Item Photo *
            </label>
            <div className="flex items-start space-x-3">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-neutral-900 border border-cyan-950 shrink-0 shadow-[0_0_10px_rgba(0,210,255,0.2)]">
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-2">
                <label className="flex items-center justify-center space-x-2 w-full py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-cyan-950 cursor-pointer text-xs font-medium text-slate-200 transition active:scale-98 hover:border-cyan-500/50">
                  <Upload className="w-4 h-4 text-cyan-400" />
                  <span>Upload from Phone Camera / Files</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>

                {/* Quick Presets */}
                <div className="text-[11px] text-slate-400 font-mono">Or pick campus sample:</div>
                <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-1">
                  {samplePresets.map((pr, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setPhotoUrl(pr.photo);
                        setTitle(pr.title);
                        setCategory(pr.category);
                      }}
                      className="shrink-0 text-[10px] px-2 py-1 rounded-md bg-neutral-900 border border-cyan-950 hover:border-cyan-400 text-slate-300 truncate max-w-[110px]"
                    >
                      {pr.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-300">
              Item Title / Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Apple AirPods Pro 2, Blue UKH Lanyard..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
          </div>

          {/* Category & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Campus Location *
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {CAMPUS_LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Date {type === 'lost' ? 'Lost' : 'Found'}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Time (approx)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-300">
              Description *
            </label>
            <textarea
              rows={3}
              placeholder="Provide key details, condition, room number, or where it is safely kept..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none transition"
            />
          </div>

          {/* Anti-Fraud Withheld Secret Detail for Found Items */}
          {type === 'found' && (
            <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-800/50 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-cyan-300 flex items-center space-x-1.5 cursor-pointer font-mono">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Withhold 1 Secret Detail (Prevents Fraud)</span>
                </label>
                <input
                  type="checkbox"
                  checked={withholdSecret}
                  onChange={(e) => setWithholdSecret(e.target.checked)}
                  className="rounded text-cyan-400 focus:ring-0 w-4 h-4 cursor-pointer bg-black"
                />
              </div>

              {withholdSecret && (
                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Secret Security Question (claimant must answer this):
                    </label>
                    <input
                      type="text"
                      value={secretQuestion}
                      onChange={(e) => setSecretQuestion(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black border border-cyan-900/80 text-xs text-white"
                      placeholder="e.g. What color is the lanyard?"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Your Secret Answer (kept private):
                    </label>
                    <input
                      type="text"
                      value={secretAnswer}
                      onChange={(e) => setSecretAnswer(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-black border border-cyan-900/80 text-xs text-white"
                      placeholder="e.g. Red braided cord"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 font-extrabold text-xs text-black transition active:scale-98 shadow-[0_0_20px_rgba(0,210,255,0.4)] flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <span>Minting ItemTag & Saving...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Publish Report & Mint Tag</span>
                </>
              )}
            </button>
            <p className="mt-2 text-center text-[10px] text-slate-500 font-mono">
              Will auto-generate unique ItemTag ID and scannable QR Code (US-06)
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
