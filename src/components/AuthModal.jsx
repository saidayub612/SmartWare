import React, { useState } from 'react';
import {
  X,
  UserPlus,
  LogIn,
  ShieldCheck,
  Sparkles,
  Lock,
  User,
  Mail,
  Phone,
  Hash,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  Database
} from 'lucide-react';
import { registerUser, loginUser } from '../api/client';
import { sound } from '../utils/sound';

export default function AuthModal({
  isOpen,
  onClose,
  onUserLoggedIn,
  allUsers = [],
  currentUser
}) {
  const [mode, setMode] = useState('register'); // 'register' | 'login'
  
  // Registration form
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'Computer Engineering Student',
    bio: 'Proud UKH Student • University of Kurdistan Hewlêr 🎓'
  });

  // Login form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!formData.name.trim() || !formData.studentId.trim() || !formData.username.trim() || !formData.email.trim()) {
      setError('Please fill in all required fields (Name, Student ID, Username, Email).');
      return;
    }

    setLoading(true);
    try {
      const newUser = await registerUser(formData);
      sound.playSuccess();
      setSuccessMsg(`Welcome to lostandfound, ${newUser.name}! Your account has been saved in SQLite.`);
      setTimeout(() => {
        onUserLoggedIn(newUser);
        onClose();
      }, 1000);
    } catch (err) {
      sound.playPop();
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!loginIdentifier.trim()) {
      setError('Please enter your Username or Student ID.');
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser({
        identifier: loginIdentifier,
        password: loginPassword
      });
      sound.playSuccess();
      setSuccessMsg(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        onUserLoggedIn(user);
        onClose();
      }, 700);
    } catch (err) {
      sound.playPop();
      setError(err.message || 'Account not found in SQLite.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSwitch = (u) => {
    sound.playPop();
    onUserLoggedIn(u);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-neutral-950 border border-cyan-900/80 p-6 text-white shadow-[0_0_60px_rgba(0,0,0,0.95),0_0_25px_rgba(0,210,255,0.2)] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Glow accent */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-cyan-950 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shadow-[0_0_12px_rgba(0,210,255,0.4)]">
              <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center font-black text-cyan-400 text-xs">
                LF
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight text-white font-mono lowercase">
                lost<span className="text-cyan-400">and</span>found
              </h3>
              <p className="text-[10px] text-cyan-400 font-mono flex items-center space-x-1">
                <Database className="w-2.5 h-2.5" />
                <span>SQLite Student Authentication (US-01)</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 mt-4 rounded-xl bg-black border border-cyan-950 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
              mode === 'register'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-[0_0_12px_rgba(0,210,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
              mode === 'login'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-[0_0_12px_rgba(0,210,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Switch</span>
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center space-x-2 shrink-0 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span className="leading-tight">{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-3 p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-xs flex items-center space-x-2 shrink-0 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-cyan-400" />
            <span className="leading-tight">{successMsg}</span>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div className="overflow-y-auto no-scrollbar pt-3 pb-2 flex-1 space-y-3">
          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-3">
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Full Name <span className="text-cyan-400">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarkawt Barzan"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                  />
                </div>
              </div>

              {/* Student ID */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    UKH Student ID <span className="text-cyan-400">*</span>
                  </label>
                  <span className="text-[9px] font-mono text-cyan-400 flex items-center space-x-1">
                    <ShieldCheck className="w-2.5 h-2.5" />
                    <span>NFR-04 SHA-256 Hashed</span>
                  </span>
                </div>
                <div className="relative">
                  <Hash className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2024-UKH-0914"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 font-mono transition"
                  />
                </div>
              </div>

              {/* Username & Department */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Username <span className="text-cyan-400">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-slate-500">@</span>
                    <input
                      type="text"
                      required
                      placeholder="sarkawt_b"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full pl-7 pr-2 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 font-mono transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Major / Department
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full pl-9 pr-2 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white transition appearance-none"
                    >
                      <option value="Computer Engineering Student">Computer Eng</option>
                      <option value="Software Engineering Student">Software Eng</option>
                      <option value="Civil Engineering Student">Civil Eng</option>
                      <option value="Business & Management Student">Business</option>
                      <option value="Medical Sciences Student">Medicine</option>
                      <option value="UKH Faculty / Staff">Faculty / Staff</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* UKH Email */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  UKH Official Email <span className="text-cyan-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="sarkawt.barzan@ukh.edu.krd"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                  />
                </div>
              </div>

              {/* Phone & Password */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Phone (Direct Reach)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      placeholder="+964 750 ..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-9 pr-2 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Account Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-9 pr-2 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                    />
                  </div>
                </div>
              </div>

              {/* SQLite Guarantee Pill */}
              <div className="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-900/40 text-[11px] text-cyan-300 flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-cyan-400" />
                <span>+15 Welcome Karma points awarded upon registration!</span>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-[0_0_20px_rgba(0,210,255,0.4)] flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>Saving to SQLite Database...</span>
                ) : (
                  <>
                    <Database className="w-4 h-4" />
                    <span>Create SQLite Account & Sign In</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Username, Student ID, or UKH Email
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. @ayoub or 2024-UKH-0892"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Password (Optional if demo account)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black border border-cyan-950 focus:border-cyan-400 focus:outline-none text-white placeholder-slate-600 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-[0_0_15px_rgba(0,210,255,0.35)] flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? <span>Verifying...</span> : <span>Sign In to SQLite</span>}
                </button>
              </form>

              {/* Demo Profiles One-Tap Switcher */}
              <div className="pt-3 border-t border-cyan-950/80">
                <p className="text-[10px] uppercase font-bold text-cyan-400 font-mono mb-2 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>One-Tap Switch to Demo Team Profile:</span>
                </p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar">
                  {allUsers.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleQuickSwitch(u)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition ${
                        u.id === currentUser?.id
                          ? 'bg-cyan-950/70 border border-cyan-700/80 text-cyan-300 font-semibold'
                          : 'bg-black/60 hover:bg-neutral-900 border border-neutral-900 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-6 h-6 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{u.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono truncate">{u.role}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-cyan-400 font-mono shrink-0 ml-2">
                        {u.id === currentUser?.id ? 'Active' : 'Switch ➔'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
