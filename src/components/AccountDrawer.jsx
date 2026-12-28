import React, { useState } from 'react';
import { X, Copy } from 'lucide-react';

export default function AccountDrawer({
  isOpen,
  onClose,
  users,
  currentUser,
  onRegister,
  onLogin,
  onSwitchUser,
  onCopyHash,
}) {
  const [mode, setMode] = useState('switch');
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'UKH Student',
  });
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onRegister(form);
      setForm({ name: '', studentId: '', username: '', email: '', phone: '', password: '', role: 'UKH Student' });
      onClose();
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin(loginId, loginPass);
      setLoginId('');
      setLoginPass('');
      onClose();
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="drawer-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>[ UKH STUDENT PASSPORT ]</div>
            <strong style={{ fontSize: '1.15rem', fontWeight: 500 }}>Account &amp; Identity</strong>
          </div>
          <button className="niice-btn sm" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="drawer-body">
          {currentUser && (
            <div className="surface-box" style={{ background: '#0f172a', color: '#f8fafc', borderColor: 'var(--stroke-dark)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img className="avatar-circle" style={{ width: 46, height: 46 }} src={currentUser.avatar} alt="" />
                <div>
                  <div style={{ fontWeight: 500, fontSize: '1.05rem', color: '#f8fafc' }}>{currentUser.name}</div>
                  <div className="mono" style={{ fontSize: '0.75rem', color: '#93c5fd' }}>
                    @{currentUser.username} · {currentUser.studentId}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    {currentUser.role} · {currentUser.rewardPoints || 0} karma pts
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="mono" style={{ fontSize: '0.7rem', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  SHA-256: {(currentUser.hashedId || '').slice(0, 22)}...
                </span>
                <button className="niice-btn ghost-dark sm" style={{ color: '#f8fafc', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => onCopyHash(currentUser.hashedId)}>
                  <Copy size={12} /> Copy
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            {['switch', 'register', 'login'].map((m) => (
              <button
                key={m}
                className="niice-btn sm full"
                style={mode === m ? { background: 'var(--dark)', color: 'var(--light)', borderColor: 'var(--dark)' } : undefined}
                onClick={() => { setMode(m); setError(''); }}
              >
                <span>{m === 'switch' ? 'Switch' : m === 'register' ? 'Register' : 'Sign In'}</span>
              </button>
            ))}
          </div>

          {error && <div className="banner error" style={{ margin: 0 }}>{error}</div>}

          {mode === 'switch' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {users.map((u) => (
                <button
                  key={u.id}
                  className="surface-box"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    cursor: 'pointer',
                    textAlign: 'left',
                    background: currentUser?.id === u.id ? 'var(--sage-bg)' : 'var(--surface)',
                    color: currentUser?.id === u.id ? 'var(--sage-ink)' : 'var(--dark)',
                    borderColor: currentUser?.id === u.id ? 'var(--sage-ink)' : 'var(--stroke-dark)',
                  }}
                  onClick={() => {
                    onSwitchUser(u);
                    onClose();
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img className="avatar-circle" src={u.avatar} alt={u.name} />
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>{u.name}</div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted-light)' }}>
                        @{u.username} · {u.rewardPoints || 0} pts
                      </div>
                    </div>
                  </div>
                  <span className="mono" style={{ fontSize: '0.72rem' }}>
                    {currentUser?.id === u.id ? '[ ACTIVE ]' : '▸'}
                  </span>
                </button>
              ))}
            </div>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field">
                <label>Full Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sarkawt Barzan" />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>UKH Student ID</label>
                  <input required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} placeholder="01-24-00914" />
                </div>
                <div className="field">
                  <label>Username</label>
                  <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="sarkawt.b" />
                </div>
              </div>
              <div className="field">
                <label>UKH Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="sarkawt@ukh.edu.krd" />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+964 750 ..." />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                </div>
              </div>
              <button type="submit" className="niice-btn full" style={{ background: 'var(--dark)', color: 'var(--light)' }} disabled={loading}>
                <span>{loading ? 'Saving to Firestore...' : 'Create Firestore Account (+15 pts)'}</span>
                <span>▸</span>
              </button>
            </form>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field">
                <label>Username, Student ID, or UKH Email</label>
                <input required value={loginId} onChange={(e) => setLoginId(e.target.value)} placeholder="ayoub.ahmed or 01-24-00009" />
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
              </div>
              <button type="submit" className="niice-btn full" style={{ background: 'var(--dark)', color: 'var(--light)' }} disabled={loading}>
                <span>{loading ? 'Checking...' : 'Sign In'}</span>
                <span>▸</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
