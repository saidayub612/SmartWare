import React, { useState } from 'react';
import {
  X,
  Send,
  ShieldCheck,
  Phone,
  ArrowLeft,
  Lock
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function DirectMessagesModal({
  currentUser,
  chats,
  activeChatId,
  onClose,
  onSendMessage,
  onSelectChat
}) {
  const [inputText, setInputText] = useState('');

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];
  const [selectedChat, setSelectedChat] = useState(activeChat);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChat) return;

    sound.playPop();
    const messageObj = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onSendMessage(selectedChat.id, messageObj);
    setInputText('');
  };

  const quickTemplates = [
    'Can we meet near UKH Main Library entrance?',
    'I am outside the Cafeteria right now.',
    'Thank you so much for finding it!',
    'Let me know when you are free on campus.'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl h-full sm:h-[680px] bg-neutral-950 border border-cyan-950 text-white sm:rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-cyan-950/80 bg-black">
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h3 className="font-bold text-sm tracking-wide flex items-center space-x-1.5 text-white">
                <span>Direct Messages</span>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 font-mono px-2 py-0.5 rounded-full border border-cyan-800/80">
                  Verified Only
                </span>
              </h3>
              <p className="text-[11px] text-cyan-400 font-mono">Post-Verification Contact Release (US-05)</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inner Chat Container */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Threads Sidebar */}
          <div className="w-1/3 border-r border-cyan-950/80 bg-neutral-950 hidden sm:flex flex-col">
            <div className="p-3 font-semibold text-xs text-slate-400 border-b border-cyan-950 font-mono">
              Matched Chats ({chats.length})
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-neutral-900">
              {chats.map((chat) => {
                const isSelected = selectedChat?.id === chat.id;
                return (
                  <div
                    key={chat.id}
                    onClick={() => {
                      sound.playTabClick();
                      setSelectedChat(chat);
                      onSelectChat(chat);
                    }}
                    className={`p-3 cursor-pointer transition flex items-center space-x-2.5 ${
                      isSelected ? 'bg-cyan-950/40 border-l-2 border-cyan-400' : 'hover:bg-neutral-900'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 p-[1.5px] shadow-[0_0_8px_rgba(0,210,255,0.3)]">
                        <img
                          src={chat.otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                          alt="Avatar"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      {chat.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-cyan-400 text-black text-[9px] font-bold flex items-center justify-center">
                          {chat.unreadCount}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-xs truncate text-slate-100">
                        {chat.otherUser?.name || 'Campus Student'}
                      </h4>
                      <p className="text-[10px] text-cyan-400 truncate font-mono">
                        #{chat.itemTag}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {chat.lastMessage}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Conversation Area */}
          {selectedChat ? (
            <div className="flex-1 flex flex-col bg-black">
              {/* Conversation Top Bar */}
              <div className="px-4 py-3 border-b border-cyan-950/80 bg-neutral-950 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <img
                    src={selectedChat.otherUser?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'}
                    alt="Chat user"
                    className="w-9 h-9 rounded-full object-cover border border-cyan-500/50"
                  />
                  <div>
                    <h4 className="font-bold text-xs flex items-center space-x-1.5 text-white">
                      <span>{selectedChat.otherUser?.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Student ID: {selectedChat.otherUser?.studentId} • #{selectedChat.itemTag}
                    </p>
                  </div>
                </div>

                {/* Direct Unlocked Contact Info in Neon Blue */}
                <div className="flex items-center space-x-2">
                  <a
                    href={`tel:${selectedChat.otherUser?.phone}`}
                    className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/60 transition text-xs font-semibold flex items-center space-x-1 shadow-[0_0_10px_rgba(0,210,255,0.2)]"
                    title="Call Finder / Owner"
                  >
                    <Phone className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline font-mono">Call</span>
                  </a>
                </div>
              </div>

              {/* Safety notice banner */}
              <div className="px-4 py-2 bg-neutral-950/90 border-b border-cyan-950 text-[11px] text-slate-400 flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Verified Handover Channel • Coordinate safe campus meetup</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">UKH CSE301</span>
              </div>

              {/* Messages feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                {selectedChat.messages?.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isMine
                            ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white rounded-br-xs shadow-[0_0_15px_rgba(0,210,255,0.35)]'
                            : 'bg-neutral-900 text-slate-200 rounded-bl-xs border border-cyan-950'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1 px-1 font-mono">
                        {msg.time}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Quick suggestion chips */}
              <div className="px-3 py-1.5 overflow-x-auto no-scrollbar flex items-center space-x-2 border-t border-cyan-950 bg-neutral-950">
                {quickTemplates.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputText(template)}
                    className="shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 text-slate-300 border border-neutral-800 hover:border-cyan-800 transition"
                  >
                    {template}
                  </button>
                ))}
              </div>

              {/* Send message form */}
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-cyan-950 bg-black flex items-center space-x-2"
              >
                <input
                  type="text"
                  placeholder="Type a message to coordinate handover..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-neutral-900 border border-cyan-950 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 disabled:opacity-40 text-black transition active:scale-95 shadow-[0_0_12px_rgba(0,210,255,0.5)] font-bold"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2">
              <Lock className="w-10 h-10 opacity-30 text-cyan-400" />
              <h4 className="font-bold text-sm text-slate-300">No Chat Selected</h4>
              <p className="text-xs max-w-xs">
                Chats unlock once an ownership claim is verified and approved.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
