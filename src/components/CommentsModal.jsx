import React, { useState } from 'react';
import { X, Heart } from 'lucide-react';
import { sound } from '../utils/sound';

export default function CommentsModal({ item, currentUser, onClose, onAddComment }) {
  const [newText, setNewText] = useState('');
  const [commentLikes, setCommentLikes] = useState({});

  if (!item) return null;

  const handlePost = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;

    sound.playPop();
    const commentObj = {
      id: `comm-${Date.now()}`,
      user: currentUser,
      text: newText.trim(),
      timeAgo: 'Just now',
      likes: 0
    };

    onAddComment(item.id, commentObj);
    setNewText('');
  };

  const toggleCommentLike = (commentId) => {
    sound.playPop();
    setCommentLikes(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const quickEmojis = ['💙', '⚡', '🙌', '🔍', '👏', '🙏', '🔥'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden h-[85vh] sm:h-[600px] flex flex-col">
        {/* Top Handle */}
        <div className="w-12 h-1.5 bg-neutral-800 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/80">
          <h3 className="font-bold text-sm tracking-wide text-white">Comments & Campus Tips</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item context banner */}
        <div className="px-6 py-3 border-b border-cyan-950 bg-black flex items-center space-x-3">
          <img
            src={item.photoUrl}
            alt={item.title}
            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-cyan-950"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400 truncate">
              <span className="font-semibold text-white font-mono">@{item.author.username}</span> • {item.title}
            </p>
            <p className="text-[11px] text-cyan-400 truncate font-mono">#{item.tagID} • {item.location}</p>
          </div>
        </div>

        {/* Comments Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {(!item.comments || item.comments.length === 0) ? (
            <div className="py-16 text-center text-slate-500 text-xs">
              No comments yet. Have you seen this item on campus? Drop a tip for your fellow student!
            </div>
          ) : (
            item.comments.map((c) => {
              const isLiked = !!commentLikes[c.id];
              return (
                <div key={c.id} className="flex items-start justify-between space-x-3">
                  <div className="flex items-start space-x-3">
                    <img
                      src={c.user.avatar}
                      alt={c.user.name}
                      className="w-8 h-8 rounded-full object-cover shrink-0 border border-cyan-950"
                    />
                    <div className="text-xs space-y-0.5">
                      <div className="leading-snug">
                        <span className="font-semibold text-cyan-300 font-mono mr-1.5">
                          {c.user.username}
                        </span>
                        <span className="text-slate-200">{c.text}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-[10px] text-slate-500 font-medium">
                        <span>{c.timeAgo}</span>
                        <span>{c.likes + (isLiked ? 1 : 0)} likes</span>
                        <button
                          type="button"
                          onClick={() => setNewText(`@${c.user.username} `)}
                          className="hover:text-cyan-400 font-mono"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleCommentLike(c.id)}
                    className="p-1 text-slate-500 hover:text-cyan-400 transition active:scale-125"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isLiked ? 'fill-cyan-400 text-cyan-400 drop-shadow-[0_0_6px_rgba(0,210,255,0.7)]' : ''
                      }`}
                    />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Emoji Bar */}
        <div className="px-6 py-2 border-t border-cyan-950 bg-black flex items-center justify-between text-lg">
          {quickEmojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => setNewText(prev => prev + emoji)}
              className="hover:scale-125 transition active:scale-95 p-1"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handlePost} className="p-4 border-t border-cyan-950 bg-neutral-950 flex items-center space-x-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover border border-cyan-900"
          />
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder={`Add a tip for @${item.author.username}...`}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className="w-full pl-4 pr-12 py-2.5 rounded-full bg-black border border-cyan-950 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            {newText.trim() && (
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400 font-bold text-xs hover:text-cyan-300 active:scale-95 font-mono"
              >
                Post
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
