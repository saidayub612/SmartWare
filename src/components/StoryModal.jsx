import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Tag } from 'lucide-react';
import { sound } from '../utils/sound';

export default function StoryModal({ story, onClose, onSelectPostByTag }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = story?.slides || [];
  const currentSlide = slides[slideIndex] || slides[0];

  useEffect(() => {
    if (!currentSlide) return;

    const interval = 50;
    const duration = 4000;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      if (!isPaused) {
        setProgress((prev) => {
          if (prev >= 100) {
            if (slideIndex < slides.length - 1) {
              setSlideIndex(s => s + 1);
              return 0;
            } else {
              clearInterval(timer);
              onClose();
              return 100;
            }
          }
          return prev + step;
        });
      }
    }, interval);

    return () => clearInterval(timer);
  }, [slideIndex, isPaused, slides.length, onClose, currentSlide]);

  if (!story || !currentSlide) return null;

  const handlePrev = (e) => {
    e.stopPropagation();
    sound.playTabClick();
    if (slideIndex > 0) {
      setSlideIndex(s => s - 1);
      setProgress(0);
    }
  };

  const handleNext = (e) => {
    e.stopPropagation();
    sound.playTabClick();
    if (slideIndex < slides.length - 1) {
      setSlideIndex(s => s + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md animate-in fade-in duration-200 select-none"
      onMouseDown={() => setIsPaused(true)}
      onMouseUp={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="relative w-full max-w-sm h-full max-h-[850px] bg-black rounded-none sm:rounded-3xl overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,210,255,0.25)] border border-cyan-950">
        {/* Progress Bars in Neon Cyan */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center space-x-1.5">
          {slides.map((_, i) => (
            <div key={i} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-400 shadow-[0_0_6px_rgba(0,210,255,0.8)] transition-all duration-75"
                style={{
                  width: i < slideIndex ? '100%' : i === slideIndex ? `${progress}%` : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Top Header */}
        <div className="absolute top-6 inset-x-4 z-30 flex items-center justify-between text-white drop-shadow">
          <div className="flex items-center space-x-2.5">
            <img
              src={story.avatar}
              alt={story.title}
              className="w-9 h-9 rounded-full object-cover border-2 border-cyan-400 shadow-[0_0_8px_rgba(0,210,255,0.5)]"
            />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-xs text-white">
                  {story.title}
                </span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded-full font-bold">
                  {story.badge}
                </span>
              </div>
              <span className="text-[10px] text-slate-300">{currentSlide.timeAgo}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/60 text-white hover:bg-neutral-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Story Media */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover"
          />

          {/* Touch zones */}
          <div className="absolute inset-y-0 left-0 w-1/3 z-20 cursor-pointer" onClick={handlePrev} />
          <div className="absolute inset-y-0 right-0 w-1/3 z-20 cursor-pointer" onClick={handleNext} />

          {/* Desktop Chevrons */}
          {slideIndex > 0 && (
            <button
              onClick={handlePrev}
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/60 text-white hover:text-cyan-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/60 text-white hover:text-cyan-400"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Bottom Card Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-30 p-5 bg-gradient-to-t from-black via-black/85 to-transparent pt-16">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800/80 font-mono text-xs font-bold text-cyan-300 flex items-center space-x-1 shadow-[0_0_10px_rgba(0,210,255,0.25)]">
                <Tag className="w-3 h-3 inline mr-1 text-cyan-400" />
                <span>#{currentSlide.tagID}</span>
              </span>
              <span className="text-xs text-slate-300 font-mono">@{currentSlide.author}</span>
            </div>

            <h3 className="font-bold text-base text-white mt-1.5 leading-snug">
              {currentSlide.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 line-clamp-2">
              {currentSlide.description}
            </p>

            {currentSlide.tagID.startsWith('UKH-LAF') && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                  onSelectPostByTag(currentSlide.tagID);
                }}
                className="w-full mt-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-extrabold text-xs hover:from-cyan-300 hover:to-blue-400 transition active:scale-98 flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(0,210,255,0.4)]"
              >
                <span>View Full Item & Submit Claim</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
