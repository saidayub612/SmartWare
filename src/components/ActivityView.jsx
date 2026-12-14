import React from 'react';
import { Heart, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { sound } from '../utils/sound';

export default function ActivityView({
  notifications,
  onOpenItem,
  onMarkAllRead
}) {
  return (
    <div className="w-full pb-20 text-white">
      {/* Activity Header */}
      <div className="sticky top-0 z-20 bg-black/90 backdrop-blur-md px-4 py-3.5 border-b border-neutral-800 flex items-center justify-between">
        <h3 className="font-bold text-sm tracking-wide">Notifications & Claims</h3>
        <button
          onClick={() => {
            sound.playPop();
            onMarkAllRead();
          }}
          className="text-xs text-pink-400 hover:text-pink-300 font-medium"
        >
          Mark all read
        </button>
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-neutral-900">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`px-4 py-3.5 flex items-center justify-between space-x-3 transition ${
              !notif.read ? 'bg-neutral-900/60' : 'hover:bg-neutral-950'
            }`}
          >
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              {/* Avatar / Icon */}
              <div className="relative shrink-0">
                <img
                  src={notif.user.avatar}
                  alt={notif.user.name}
                  className="w-11 h-11 rounded-full object-cover border border-neutral-700"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-pink-600 flex items-center justify-center text-white border-2 border-black">
                  {notif.type === 'claim_approved' ? (
                    <CheckCircle2 className="w-3 h-3 text-white" />
                  ) : notif.type === 'like' ? (
                    <Heart className="w-3 h-3 fill-white text-white" />
                  ) : (
                    <ShieldCheck className="w-3 h-3 text-white" />
                  )}
                </div>
              </div>

              <div className="min-w-0 text-xs">
                <p className="leading-snug">
                  <span className="font-bold text-white mr-1">
                    {notif.user.username}
                  </span>
                  <span className="text-neutral-300">{notif.message}</span>
                </p>
                <span className="text-[10px] text-neutral-500 font-medium mt-0.5 block">
                  {notif.timeAgo}
                </span>
              </div>
            </div>

            {/* Action CTA */}
            {notif.itemId && (
              <button
                onClick={() => {
                  sound.playPop();
                  onOpenItem(notif.itemId);
                }}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs font-semibold text-neutral-200 transition active:scale-95 flex items-center space-x-1"
              >
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
