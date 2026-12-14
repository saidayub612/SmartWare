import React, { useState } from 'react';
import { X, HelpCircle, Phone, CheckCircle2, Send } from 'lucide-react';
import { sound } from '../utils/sound';

export default function CustomerServiceModal({ currentUser, onClose }) {
  const [topic, setTopic] = useState('password_reset');
  const [nationalId, setNationalId] = useState(currentUser.studentId || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [issueDetails, setIssueDetails] = useState('');
  const [ticketSubmitted, setTicketSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    sound.playSuccess();
    setTicketSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-neutral-950 border border-cyan-950 text-white shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,210,255,0.2)] overflow-hidden p-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cyan-950/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide text-white">Customer Service & Security</h3>
              <p className="text-xs text-cyan-400 font-mono">UKH Campus Support (US-01 AC2)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-neutral-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {ticketSubmitted ? (
          <div className="py-8 text-center space-y-3 animate-in zoom-in-95">
            <CheckCircle2 className="w-12 h-12 text-cyan-400 mx-auto drop-shadow-[0_0_12px_rgba(0,210,255,0.7)]" />
            <h4 className="font-bold text-sm text-white">Support Ticket #UKH-CS-482 Created</h4>
            <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
              Ms. Naz and the campus security team have received your request. A verification dispatch will be sent to your student email within 15 minutes.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-cyan-950 text-xs font-semibold text-cyan-300 transition"
            >
              Close Support
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
            {/* Quick Contacts */}
            <div className="p-3 bg-black rounded-2xl border border-cyan-950 space-y-1.5">
              <span className="font-semibold text-slate-400 text-[11px] font-mono">Direct Campus Desk:</span>
              <div className="flex items-center justify-between text-slate-300 font-mono">
                <span className="flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Ext: 1044 / Security Gate</span>
                </span>
                <span className="text-[11px] text-cyan-400 font-bold">Main Admin 1F</span>
              </div>
            </div>

            {/* Topic */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Support Category</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="password_reset">Account Recovery & Password Reset</option>
                <option value="disputed_claim">Disputed Ownership Claim Resolution</option>
                <option value="high_value_item">Report High-Value Item (Gold/Cash/Keys)</option>
                <option value="technical_bug">Technical System Issue</option>
              </select>
            </div>

            {/* National / Student ID */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">National ID / Student ID</label>
              <input
                type="text"
                required
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="01-24-XXXXX or National ID"
                className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">UKH Student Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@ukh.edu.krd"
                className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">How can we assist you?</label>
              <textarea
                rows={3}
                required
                value={issueDetails}
                onChange={(e) => setIssueDetails(e.target.value)}
                placeholder="Describe the issue, lost item tag ID, or reason for assistance..."
                className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 font-extrabold text-xs text-black transition active:scale-98 flex items-center justify-center space-x-1.5 shadow-[0_0_15px_rgba(0,210,255,0.4)]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Request to Customer Service</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
