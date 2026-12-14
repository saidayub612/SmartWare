import React from 'react';
import { Plus } from 'lucide-react';
import { STORIES_DATA } from '../data/initialData';
import { sound } from '../utils/sound';

export default function StoriesBar({ onOpenStory, onCreatePost, currentUser }) {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-3 px-4 border-b border-cyan-950/70 bg-black/80">
      <div className="flex items-center space-x-4">
        {/* Current User: Add New Item Report Story */}
        <div
          onClick={() => {
            sound.playPop();
            onCreatePost();
          }}
          className="flex flex-col items-center space-y-1.5 cursor-pointer shrink-0 group"
        >
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-16 h-16 rounded-full object-cover p-0.5 border-2 border-cyan-900 group-hover:border-cyan-400 transition"
            />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 text-black flex items-center justify-center border-2 border-black shadow-[0_0_8px_rgba(0,210,255,0.7)]">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
          <span className="text-[11px] text-slate-300 font-medium truncate max-w-[64px]">
            Report Item
          </span>
        </div>

        {/* Campus Story Channels with Electric Cyan & Blue Ring */}
        {STORIES_DATA.map((story) => (
          <div
            key={story.id}
            onClick={() => {
              sound.playPop();
              onOpenStory(story);
            }}
            className="flex flex-col items-center space-y-1.5 cursor-pointer shrink-0 group"
          >
            {/* Neon Blue Gradient Ring */}
            <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 group-hover:scale-105 transition-transform duration-200 shadow-[0_0_12px_rgba(0,210,255,0.3)]">
              <div className="w-full h-full rounded-full p-[2px] bg-black">
                <img
                  src={story.avatar}
                  alt={story.title}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
            <span className="text-[11px] text-slate-300 font-medium truncate max-w-[68px]">
              {story.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
