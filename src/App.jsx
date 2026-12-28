import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Menu, X, Database, Check, Send, Phone, Lock, Moon, Sun, ShieldCheck, MessageSquare, Bell } from 'lucide-react';
import nikeCapImg from './assets/nike-cap.jpg';
import { FALLBACK_ITEM_IMAGE } from './utils/imageUtils';
import {
  CAMPUS_BUILDINGS,
  ITEM_CATEGORIES,
  subscribeUsers,
  subscribeItems,
  subscribeClaims,
  subscribeComments,
  subscribeChats,
  subscribeSupportTickets,
  seedFirestoreData,
  registerUser,
  loginUser,
  toggleSavedItem,
  createItem,
  updateItem,
  toggleItemBoost,
  deleteItem,
  addComment,
  submitClaim,
  reviewClaim,
  startDirectChat,
  sendChatMessage,
  createSupportTicket,
} from './services/firestoreService';

const ItemInspector = lazy(() => import('./components/ItemInspector'));
const VerificationModal = lazy(() => import('./components/VerificationModal'));
const ReportDrawer = lazy(() => import('./components/ReportDrawer'));
const AccountDrawer = lazy(() => import('./components/AccountDrawer'));

const resolveItemPhoto = (photo) =>
  photo && photo.includes('nike-cap') ? nikeCapImg : photo;

function PixelDivider({ topColor, bottomColor }) {
  /* Crisp Swiss pixel-dithered transition edge inspired by niice.nl */
  const pattern = [
    1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1,
    0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0,
  ];
  return (
    <div className="pixel-divider" style={{ background: bottomColor }} aria-hidden="true">
      <svg viewBox="0 0 800 36" preserveAspectRatio="none" width="100%" height="36">
        <rect x="0" y="0" width="800" height="12" fill={topColor} />
        {pattern.map((bit, idx) =>
          bit ? <rect key={`r1-${idx}`} x={idx * 20} y="12" width="20" height="12" fill={topColor} /> : null,
        )}
        {pattern.map((bit, idx) =>
          !bit && idx % 3 === 0 ? (
            <rect key={`r2-${idx}`} x={idx * 20} y="24" width="20" height="12" fill={topColor} />
          ) : null,
        )}
      </svg>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [comments, setComments] = useState([]);
  const [chats, setChats] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [firestoreError, setFirestoreError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem('ukh_laf_uid') || 'user-ayoub',
  );
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [verifyItemId, setVerifyItemId] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ukh_laf_theme') === 'dark');
  const [showTopChat, setShowTopChat] = useState(false);
  const [switchingUser, setSwitchingUser] = useState(null);
  const [openAccordion, setOpenAccordion] = useState('claims');
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [ticketTopic, setTicketTopic] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');

  const [showMenu, setShowMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showReportDrawer, setShowReportDrawer] = useState(false);
  const [showAccountDrawer, setShowAccountDrawer] = useState(false);
  const [toast, setToast] = useState('');

  function notify(msg) {
    setToast(msg);
    clearTimeout(window._lafToast);
    window._lafToast = setTimeout(() => setToast(''), 2800);
  }

  /* Live Firestore real-time listeners */
  useEffect(() => {
    const onErr = (err) => {
      setFirestoreError(
        err.code === 'permission-denied'
          ? 'Firestore rules blocked access. Deploy firestore.rules or check Firebase Console.'
          : err.message,
      );
      setLoading(false);
    };

    const u1 = subscribeUsers((d) => { setUsers(d); setConnected(true); setFirestoreError(''); setLoading(false); }, onErr);
    const u2 = subscribeItems((d) => { setItems(d); setConnected(true); setLoading(false); }, onErr);
    const u3 = subscribeClaims(setClaims, onErr);
    const u4 = subscribeComments(setComments, onErr);
    const u5 = subscribeChats(setChats, onErr);
    const u6 = subscribeSupportTickets(setTickets, onErr);

    return () => { u1(); u2(); u3(); u4(); u5(); u6(); };
  }, []);

  const usersById = useMemo(() => {
    const map = {};
    users.forEach((u) => { map[u.id] = u; });
    return map;
  }, [users]);

  const currentUser = usersById[currentUserId] || users[0] || null;

  const stats = useMemo(() => ({
    lost: items.filter((i) => i.type === 'lost' && i.status !== 'reunited').length,
    found: items.filter((i) => i.type === 'found' && i.status !== 'reunited').length,
    reunited: items.filter((i) => i.status === 'reunited').length,
    members: users.length,
    pendingClaims: claims.filter((c) => c.status === 'pending').length,
  }), [items, users, claims]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (typeFilter === 'lost' && !(it.type === 'lost' && it.status !== 'reunited')) return false;
      if (typeFilter === 'found' && !(it.type === 'found' && it.status !== 'reunited')) return false;
      if (typeFilter === 'reunited' && it.status !== 'reunited') return false;
      if (selectedBuilding !== 'All' && it.location !== selectedBuilding) return false;
      if (selectedCategory !== 'All' && it.category !== selectedCategory) return false;
      if (q) {
        const hit =
          (it.title || '').toLowerCase().includes(q) ||
          (it.tagID || '').toLowerCase().includes(q) ||
          (it.location || '').toLowerCase().includes(q) ||
          (it.description || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, typeFilter, selectedBuilding, selectedCategory, searchQuery]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    localStorage.setItem('ukh_laf_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const selectedItem = items.find((i) => i.id === selectedItemId) || null;
  const verifyItem = items.find((i) => i.id === verifyItemId) || null;
  const campusFriends = currentUser ? users.filter((u) => u.id !== currentUser.id) : [];
  const myChats = currentUser ? chats.filter((c) => (c.participants || []).includes(currentUser.id)) : [];
  const activeChat = myChats.find((c) => c.id === activeChatId) || myChats[0] || null;

  /* Live derived notifications for the signed-in user */
  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    const list = [];
    claims.forEach((c) => {
      const it = items.find((i) => i.id === c.itemId);
      if (!it) return;
      if (it.authorId === currentUser.id && c.status === 'pending') {
        const who = usersById[c.claimantId]?.name || 'A student';
        list.push({
          id: `claim-in-${c.id}`,
          text: `${who} submitted a claim on "${it.title}"`,
          action: () => { setVerifyItemId(it.id); setShowNotifs(false); },
        });
      } else if (c.claimantId === currentUser.id && c.status !== 'pending') {
        list.push({
          id: `claim-out-${c.id}`,
          text: `Your claim on "${it.title}" was ${c.status}`,
          action: () => { setVerifyItemId(it.id); setShowNotifs(false); },
        });
      }
    });
    comments.forEach((cm) => {
      const it = items.find((i) => i.id === cm.itemId);
      if (it && it.authorId === currentUser.id && cm.userId !== currentUser.id) {
        const who = usersById[cm.userId]?.name || 'Someone';
        list.push({
          id: `comment-${cm.id}`,
          text: `${who} left a sighting on "${it.title}"`,
          action: () => { setSelectedItemId(it.id); setShowNotifs(false); },
        });
      }
    });
    return list.slice(0, 8);
  }, [currentUser, claims, comments, items, usersById]);

  function triggerAccountSwitchAnimation(user) {
    if (!user) return;
    setSwitchingUser(user);
    clearTimeout(window._lafSwitchTimer);
    window._lafSwitchTimer = setTimeout(() => setSwitchingUser(null), 1300);
  }

  async function handleStartFriendChat(friend) {
    if (!currentUser) {
      setShowAccountDrawer(true);
      return;
    }
    try {
      const chatId = await startDirectChat(currentUser.id, friend);
      setActiveChatId(chatId);
      setShowTopChat(true);
      notify(`Chatting with ${friend.name}`);
    } catch (err) {
      notify(err.message || 'Could not start friend chat.');
    }
  }

  function scrollToSection(id) {
    setShowMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  /* ==================== FIRESTORE ACTIONS ==================== */

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedFirestoreData();
      setCurrentUserId('user-ayoub');
      localStorage.setItem('ukh_laf_uid', 'user-ayoub');
      notify('UKH sample data seeded to Firestore.');
    } catch (err) {
      setFirestoreError(err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleCreateReport(payload) {
    if (!currentUser) {
      setShowAccountDrawer(true);
      throw new Error('Sign in or create a student account first.');
    }
    const created = await createItem({ ...payload, authorId: currentUser.id });
    setSelectedItemId(created.id);
    notify(`Published #${created.tagID} to Firestore.`);
  }

  async function handleBoost(item) {
    if (!currentUser) return setShowAccountDrawer(true);
    const isLiked = (item.likedBy || []).includes(currentUser.id);
    await toggleItemBoost(item.id, currentUser.id, isLiked);
  }

  async function handleSave(item) {
    if (!currentUser) return setShowAccountDrawer(true);
    const isSaved = (currentUser.savedItemIds || []).includes(item.id);
    await toggleSavedItem(currentUser.id, item.id, isSaved);
    notify(isSaved ? 'Removed from saved.' : 'Saved to your passport.');
  }

  async function handleDeleteItem(item) {
    await deleteItem(item.id);
    setSelectedItemId(null);
    notify(`Deleted #${item.tagID}.`);
  }

  async function handleUpdateItem(itemId, updates) {
    await updateItem(itemId, updates);
    notify(updates.status === 'reunited' ? 'Marked as reunited!' : 'Report updated in Firestore.');
  }

  async function handleSubmitClaim({ itemId, proofDescription, secretAnswer }) {
    if (!currentUser) return setShowAccountDrawer(true);
    await submitClaim({ itemId, claimantId: currentUser.id, proofDescription, secretAnswer });
    notify('Ownership claim submitted.');
  }

  async function handleReviewClaim(claim, item, status) {
    await reviewClaim({ claim, item, status });
    notify(status === 'approved' ? 'Approved! +50 karma & handover chat unlocked.' : 'Claim rejected.');
  }

  async function handleAddComment({ itemId, text }) {
    if (!currentUser) return setShowAccountDrawer(true);
    await addComment({ itemId, userId: currentUser.id, text });
    notify('Sighting note added.');
  }

  async function handleSendChat(e) {
    e.preventDefault();
    if (!activeChat || !currentUser || !chatInput.trim()) return;
    await sendChatMessage({ chatId: activeChat.id, senderId: currentUser.id, text: chatInput });
    setChatInput('');
  }

  async function handleCreateTicket(e) {
    e.preventDefault();
    if (!currentUser) return setShowAccountDrawer(true);
    if (!ticketTopic.trim() || !ticketDetails.trim()) return;
    await createSupportTicket({ userId: currentUser.id, topic: ticketTopic, details: ticketDetails });
    setTicketTopic('');
    setTicketDetails('');
    notify('Ticket logged with Campus Security.');
  }

  async function handleRegister(form) {
    const created = await registerUser(form);
    setCurrentUserId(created.id);
    localStorage.setItem('ukh_laf_uid', created.id);
    triggerAccountSwitchAnimation(created);
    notify(`Welcome, ${created.name}.`);
  }

  async function handleLogin(id, pass) {
    const u = await loginUser(id, pass, users);
    setCurrentUserId(u.id);
    localStorage.setItem('ukh_laf_uid', u.id);
    triggerAccountSwitchAnimation(u);
    notify(`Signed in as ${u.name}.`);
  }

  function handleCopy(text) {
    navigator.clipboard?.writeText(text).catch(() => { });
    notify(`Copied ${text}`);
  }

  /* Scroll-reactive progress bar, hero parallax, velocity tilt, and menu rail equalizer */
  useEffect(() => {
    let rafId = 0;
    let settleTimer = 0;
    let lastScrollY = window.scrollY || 0;
    const root = document.documentElement;
    const stripes = document.querySelectorAll('.menu-rail-stripe');

    const updateScrollVars = () => {
      rafId = 0;
      const scrollY = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      const heroFactor = Math.min(1, scrollY / 560);
      const velocity = scrollY - lastScrollY;
      lastScrollY = scrollY;

      const tilt = Math.max(-1.2, Math.min(1.2, velocity * 0.035));
      const imgShift = (progress - 0.5) * 28;
      const dividerShift = (progress - 0.5) * -60;

      root.style.setProperty('--scroll-progress', progress.toFixed(4));
      root.style.setProperty('--hero-shift', `${(heroFactor * 64).toFixed(1)}px`);
      root.style.setProperty('--hero-scale', (1 - heroFactor * 0.045).toFixed(4));
      root.style.setProperty('--hero-fade', (1 - heroFactor * 0.55).toFixed(3));
      root.style.setProperty('--watermark-shift', `${((1 - progress) * 72).toFixed(1)}px`);
      root.style.setProperty('--img-shift', `${imgShift.toFixed(1)}px`);
      root.style.setProperty('--divider-shift', `${dividerShift.toFixed(1)}px`);
      root.style.setProperty('--scroll-tilt', `${tilt.toFixed(3)}deg`);

      if (stripes.length) {
        const activeIdx = Math.min(stripes.length - 1, Math.floor(progress * stripes.length));
        stripes.forEach((stripe, i) => {
          stripe.classList.toggle('is-active', i === activeIdx);
        });
      }

      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        root.style.setProperty('--scroll-tilt', '0deg');
      }, 110);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollVars);
    };

    updateScrollVars();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  /* Interactive pointer tilt & spotlight on item cards (no re-renders) */
  function handleCardPointerMove(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = ((0.5 - y) * 5.5).toFixed(2);
    const ry = ((x - 0.5) * 5.5).toFixed(2);
    card.style.setProperty('--tilt-x', `${rx}deg`);
    card.style.setProperty('--tilt-y', `${ry}deg`);
    card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
  }

  function handleCardPointerLeave(e) {
    const card = e.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  }

  /* Count-up animation for editorial stats when scrolled into view */
  const statsRef = React.useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [displayStats, setDisplayStats] = useState({ lost: 0, found: 0, reunited: 0, members: 0 });

  useEffect(() => {
    const node = statsRef.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) {
      setStatsVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!statsVisible) return;
    const duration = 680;
    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayStats({
        lost: Math.round(stats.lost * eased),
        found: Math.round(stats.found * eased),
        reunited: Math.round(stats.reunited * eased),
        members: Math.round(stats.members * eased),
      });
      if (t < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [statsVisible, stats.lost, stats.found, stats.reunited, stats.members]);

  useEffect(() => {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => { el.dataset.revealed = 'true'; });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    targets.forEach((el) => {
      if (el.dataset.revealed !== 'true') observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredItems.length, typeFilter, selectedBuilding, selectedCategory, loading]);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      {/* PERSISTENT RIGHT-EDGE MENU RAIL */}
      <div className="menu-rail" onClick={() => setShowMenu(true)} role="button" tabIndex={0} aria-label="Open menu">
        <Menu size={20} />
        <span className="menu-rail-label">MENU</span>
        <div className="menu-rail-stripes">
          <div className="menu-rail-stripe" style={{ background: 'var(--coral-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--sand-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--lilac-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--sage-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--slate-bg)' }} />
        </div>
      </div>

      {/* SLIDE-OVER FULL-HEIGHT MENU (ANIMATED OPEN & CLOSE) */}
      <div
        className={`menu-overlay ${showMenu ? 'is-open' : ''}`}
        aria-hidden={!showMenu}
        onClick={(e) => e.target === e.currentTarget && setShowMenu(false)}
      >
        <div className="menu-drawer">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <span className="eyebrow" style={{ color: 'var(--muted-light)' }}>[ NAVIGATION ]</span>
              <button className="niice-btn sm" onClick={() => setShowMenu(false)}>
                <X size={15} /> Close
              </button>
            </div>
            <button className="menu-link" style={{ '--link-delay': '60ms' }} onClick={() => { setTypeFilter('all'); scrollToSection('feed'); }}>
              <span>All Reports</span><span className="mono" style={{ fontSize: '0.85rem' }}>{items.length}</span>
            </button>
            <button className="menu-link" style={{ '--link-delay': '100ms' }} onClick={() => { setTypeFilter('lost'); scrollToSection('feed'); }}>
              <span>Lost Items</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.lost}</span>
            </button>
            <button className="menu-link" style={{ '--link-delay': '140ms' }} onClick={() => { setTypeFilter('found'); scrollToSection('feed'); }}>
              <span>Found Items</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.found}</span>
            </button>
            <button className="menu-link" style={{ '--link-delay': '180ms' }} onClick={() => { setOpenAccordion('claims'); scrollToSection('tools'); }}>
              <span>Claims Queue</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.pendingClaims}</span>
            </button>
            <button className="menu-link" style={{ '--link-delay': '220ms' }} onClick={() => { setOpenAccordion('chat'); scrollToSection('tools'); }}>
              <span>Handover Chat</span><span className="mono" style={{ fontSize: '0.85rem' }}>{myChats.length}</span>
            </button>
            <button className="menu-link" style={{ '--link-delay': '260ms' }} onClick={() => { setOpenAccordion('security'); scrollToSection('tools'); }}>
              <span>Security Desk</span><span className="mono" style={{ fontSize: '0.85rem' }}>{tickets.length}</span>
            </button>
          </div>

          <div className="menu-footer-actions">
            <button className="niice-btn primary-cta full" onClick={() => { setShowMenu(false); setShowReportDrawer(true); }}>
              <span>+ Report Lost or Found</span><span>▸</span>
            </button>
            <button className="niice-btn full" onClick={() => { setShowMenu(false); setShowAccountDrawer(true); }}>
              <span>{currentUser ? `Account: @${currentUser.username}` : 'Sign In / Register'}</span><span>▸</span>
            </button>
          </div>
        </div>
      </div>

      <div className="page-wrap">
        {/* ==================== 1. FULL-BLEED ESPRESSO HERO ==================== */}
        <section className="hero-section">
          <header className="hero-nav">
            <div className="hero-wordmark" onClick={() => { setTypeFilter('all'); setSelectedBuilding('All'); }}>
              <img src="/logo.svg" alt="lostandfound logo" className="brand-logo" />
              <span>lostandfound</span>
            </div>

            <div className="hero-nav-right">
              <div style={{ position: 'relative' }}>
                <button
                  className="niice-btn sm"
                  onClick={() => setShowNotifs((prev) => !prev)}
                  aria-label="Notifications"
                  title="Campus Alerts"
                >
                  <Bell size={14} />
                  <span>{myNotifications.length}</span>
                </button>
                {showNotifs && (
                  <div
                    className="surface-box"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: 310,
                      zIndex: 90,
                      boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                      [ LIVE ALERTS ({myNotifications.length}) ]
                    </div>
                    {myNotifications.length === 0 ? (
                      <div style={{ fontSize: '0.84rem', color: 'var(--muted-light)' }}>
                        All caught up. New claims and sightings appear here.
                      </div>
                    ) : (
                      myNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={n.action}
                          style={{
                            textAlign: 'left',
                            padding: '8px 10px',
                            border: '1px solid var(--stroke-dark)',
                            background: 'var(--light)',
                            color: 'var(--dark)',
                            fontSize: '0.83rem',
                            cursor: 'pointer',
                          }}
                        >
                          {n.text} ▸
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              <button
                className="niice-btn sm theme-toggle-btn"
                onClick={() => {
                  setShowTopChat((prev) => !prev);
                  scrollToSection('friends-chat');
                }}
              >
                <MessageSquare size={14} />
                <span>Friends Chat ({myChats.length})</span>
              </button>
              <div style={{ position: 'relative' }}>
                <button
                  className="niice-btn sm"
                  onClick={() => setShowNotifs((prev) => !prev)}
                  aria-label="Notifications"
                  title="Campus Alerts"
                >
                  <Bell size={14} />
                  <span>{myNotifications.length}</span>
                </button>
                {showNotifs && (
                  <div
                    className="surface-box"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: 310,
                      zIndex: 90,
                      boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                      [ LIVE ALERTS ({myNotifications.length}) ]
                    </div>
                    {myNotifications.length === 0 ? (
                      <div style={{ fontSize: '0.84rem', color: 'var(--muted-light)' }}>
                        All caught up. New claims and sightings appear here.
                      </div>
                    ) : (
                      myNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={n.action}
                          style={{
                            textAlign: 'left',
                            padding: '8px 10px',
                            border: '1px solid var(--stroke-dark)',
                            background: 'var(--light)',
                            color: 'var(--dark)',
                            fontSize: '0.83rem',
                            cursor: 'pointer',
                          }}
                        >
                          {n.text} ▸
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              <button
                className="niice-btn sm theme-toggle-btn"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle dark mode"
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                <span>{darkMode ? 'Light' : 'Dark'}</span>
              </button>
              <button className="niice-btn sm account-pill-btn" onClick={() => setShowAccountDrawer(true)}>
                {currentUser && (
                  <img src={currentUser.avatar} alt="" className="nav-avatar" />
                )}
                <span>{currentUser ? `@${currentUser.username}` : 'Account'}</span>
                <span>▸</span>
              </button>
            </div>
          </header>

          <div className="hero-main">
            <div className="hero-emblem-col" aria-hidden="true">
              <img src="/logo.svg" alt="" className="hero-emblem-img" />
            </div>
            <div className="hero-headline-col">
              {currentUser && (
                <div key={currentUser.id} className="welcome-bar">
                  <img src={currentUser.avatar} alt={currentUser.name} className="welcome-avatar" />
                  <div className="welcome-text">
                    <strong>Welcome back, {currentUser.name}</strong>
                    <span className="mono">
                      @{currentUser.username} · {currentUser.role} · {currentUser.rewardPoints || 0} karma pts
                    </span>
                  </div>
                </div>
              )}
              <div className="eyebrow" style={{ color: 'var(--muted-dark)' }}>
                [ UNIVERSITY OF KURDISTAN HEWLER — SMARTWARE ]
              </div>
              <h1 className="hero-display">
                Find what&apos;s lost on campus.
              </h1>
              <p className="hero-sub">
                A live campus lost-and-found desk backed by Firebase Firestore. Tag every item with
                a scannable #UKH-LAF barcode, verify ownership with private anti-fraud questions,
                and unlock direct handover chat.
              </p>

              <div className="hero-actions">
                <input
                  className="hero-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH ITEM, #UKH-LAF TAG, OR BUILDING..."
                />
                <button className="niice-btn primary-cta full" onClick={() => setShowReportDrawer(true)}>
                  <span>+ Report Item</span>
                  <span>▸</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 1B. TOP CAMPUS FRIENDS CHAT BAR ==================== */}
        <section id="friends-chat" className="top-friends-section">
          <div className="top-friends-header">
            <div>
              <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                [ CAMPUS FRIENDS &amp; HANDOVER CHAT ]
              </div>
              <div className="friends-strip" style={{ marginTop: 8 }}>
                {campusFriends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    className="friend-chip"
                    onClick={() => handleStartFriendChat(friend)}
                  >
                    <img src={friend.avatar} alt={friend.name} className="friend-chip-avatar" />
                    <span>{friend.name.split(' ')[0]}</span>
                    <MessageSquare size={12} />
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="niice-btn sm"
              onClick={() => setShowTopChat((prev) => !prev)}
            >
              <span>{showTopChat ? 'Hide Chat' : `Open Chat (${myChats.length})`}</span>
              <span>{showTopChat ? '×' : '▸'}</span>
            </button>
          </div>

          {showTopChat && (
            <div className="top-chat-panel">
              {myChats.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--muted-light)', fontSize: '0.9rem' }}>
                  Click any campus friend above to start a live chat!
                </p>
              ) : (
                <div className="chat-grid">
                  <div style={{ borderRight: '1px solid var(--stroke-dark)' }}>
                    {myChats.map((ch) => {
                      const peerId = (ch.participants || []).find((id) => id !== currentUser?.id);
                      const peer = usersById[peerId] || { name: 'UKH Member' };
                      return (
                        <button
                          key={ch.id}
                          className={`chat-thread-btn ${activeChat?.id === ch.id ? 'is-active' : ''}`}
                          onClick={() => setActiveChatId(ch.id)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {peer.avatar && <img src={peer.avatar} alt="" className="nav-avatar" />}
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{peer.name}</div>
                          </div>
                          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--muted-light)', marginTop: 4 }}>
                            {ch.isDirect ? '[ FRIENDS DM ]' : `#${ch.tagID} · ${ch.itemTitle}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {activeChat && (
                    <div style={{ display: 'flex', flexDirection: 'column', height: 320 }}>
                      <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {(activeChat.messages || []).length === 0 ? (
                          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--muted-light)', fontSize: '0.86rem' }}>
                            Start the conversation below — messages sync live across accounts.
                          </div>
                        ) : (
                          (activeChat.messages || []).map((m) => (
                            <div key={m.id} className={`bubble ${m.senderId === currentUser?.id ? 'bubble-me' : 'bubble-them'}`}>
                              {m.text}
                            </div>
                          ))
                        )}
                      </div>
                      <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--stroke-dark)' }}>
                        <input
                          style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--stroke-dark)', background: 'var(--surface)', color: 'var(--dark)', fontSize: '0.88rem', outline: 'none' }}
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="Write a message to your friend..."
                        />
                        <button type="submit" className="niice-btn sm primary-cta">
                          <Send size={13} /> Send
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ==================== 2. EDITORIAL REPORT GRID ==================== */}
        <section id="feed" className="light-section">
          {firestoreError && (
            <div className="banner error">
              <span>{firestoreError}</span>
            </div>
          )}

          {!loading && !firestoreError && items.length === 0 && (
            <div className="banner info">
              <span>
                <strong>Firestore (lostandfoundukh) is live and empty.</strong> Load the UKH Smartware sample items or post your first report.
              </span>
              <button className="niice-btn sm" onClick={handleSeed} disabled={seeding}>
                <Database size={13} /> {seeding ? 'Seeding...' : 'Seed UKH Data ▸'}
              </button>
            </div>
          )}

          <div className="section-header-grid reveal">
            <div className="section-heading">
              <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                [ LIVE CAMPUS BOARD · {filteredItems.length} ITEMS ]
              </div>
              <div>
                Recent reports
              </div>
            </div>

            <div className="section-filters">
              {['all', 'lost', 'found', 'reunited'].map((t) => (
                <button
                  key={t}
                  className={`filter-chip ${typeFilter === t ? 'active' : ''}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t}
                </button>
              ))}
              <select
                className="filter-chip"
                style={{ paddingRight: 10 }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Campus Building Filter Strip */}
          <div className="building-strip reveal" style={{ '--reveal-delay': '60ms' }}>
            <button
              className={`filter-chip ${selectedBuilding === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedBuilding('All')}
            >
              All Buildings
            </button>
            {CAMPUS_BUILDINGS.map((b) => (
              <button
                key={b}
                className={`filter-chip ${selectedBuilding === b ? 'active' : ''}`}
                onClick={() => setSelectedBuilding(selectedBuilding === b ? 'All' : b)}
              >
                {b.split('(')[0].trim()}
              </button>
            ))}
          </div>

          {/* Asymmetric Editorial Grid */}
          {loading ? (
            <div className="eyebrow" style={{ padding: '48px 0', color: 'var(--muted-light)' }}>
              [ SYNCING WITH FIRESTORE... ]
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="surface-box" style={{ padding: 40, textAlign: 'center' }}>
              <div className="eyebrow" style={{ color: 'var(--muted-light)', marginBottom: 8 }}>[ NO MATCHES ]</div>
              <p style={{ margin: '0 0 18px' }}>No reports match your current filter.</p>
              <button className="niice-btn" onClick={() => { setTypeFilter('all'); setSelectedBuilding('All'); setSelectedCategory('All'); setSearchQuery(''); }}>
                <span>Clear Filters</span><span>▸</span>
              </button>
            </div>
          ) : (
            <div className="editorial-grid">
              {filteredItems.map((item, idx) => {
                const author = usersById[item.authorId];
                const badgeClass =
                  item.status === 'reunited'
                    ? 'badge-reunited'
                    : item.type === 'lost'
                      ? 'badge-lost'
                      : 'badge-found';
                const badgeText =
                  item.status === 'reunited' ? 'Reunited' : item.type === 'lost' ? 'Lost' : 'Found';
                const pendingCount = claims.filter((c) => c.itemId === item.id && c.status === 'pending').length;

                return (
                  <article
                    key={item.id}
                    className="item-card reveal"
                    style={{ '--reveal-delay': `${Math.min(idx % 6, 5) * 60}ms` }}
                    onPointerMove={handleCardPointerMove}
                    onPointerLeave={handleCardPointerLeave}
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    <div className={`item-card-media ${item.photo?.includes('nike-cap') ? 'is-contain' : ''}`}>
                      {item.photo && !item.hidePhoto ? (
                        <img
                          src={resolveItemPhoto(item.photo)}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                          }}
                        />
                      ) : (
                        <div className="photo-withheld">
                          <Lock size={24} />
                          <div className="eyebrow">[ PHOTO WITHHELD · HIGH-VALUE ]</div>
                          <p>Owner must describe exact details to claim</p>
                        </div>
                      )}
                      <span className={`corner-badge ${badgeClass}`}>{badgeText}</span>
                      <span className="tag-badge">#{item.tagID}</span>
                    </div>
                    <div className="item-card-body">
                      <div className="eyebrow" style={{ color: 'var(--muted-light)', fontSize: '0.68rem' }}>
                        {item.location.split('(')[0].trim()} · {item.category}
                      </div>
                      <h3 className="item-card-title">{item.title}</h3>
                      <p className="item-card-desc">{item.description}</p>
                      <div className="item-card-meta">
                        <span>@{author?.username || 'ukh'} · {item.date}</span>
                        <span>
                          {pendingCount > 0 ? `[ ${pendingCount} CLAIM ] ` : ''}
                          {(item.likedBy || []).length} BOOST
                        </span>
                      </div>
                      <div className="card-action-row">
                        <button
                          className="niice-btn sm full"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItemId(item.id);
                          }}
                        >
                          <span>Inspect</span>
                          <span>▸</span>
                        </button>
                        <button
                          className="niice-btn sm full verify-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVerifyItemId(item.id);
                          }}
                        >
                          <span><ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Verify</span>
                          <span>▸</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ==================== 3. SIMPLE TABBED CAMPUS WORKFLOWS ==================== */}
        <section id="tools" className="tools-section">
          <div className="eyebrow reveal" style={{ color: 'var(--muted-dark)' }}>
            [ CAMPUS WORKFLOWS ]
          </div>
          <h2 className="reveal" style={{ '--reveal-delay': '60ms', margin: '10px 0 0', fontSize: 'clamp(2rem, 1.2rem + 2.8vw, 3.6rem)', fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 0.98 }}>
            Verify, chat &amp; reunite.
          </h2>

          <div className="tools-tabs" role="tablist" aria-label="Campus workflows">
            <button
              type="button"
              role="tab"
              aria-selected={openAccordion === 'claims'}
              className={`tools-tab tab-lilac ${openAccordion === 'claims' ? 'active' : ''}`}
              onClick={() => setOpenAccordion('claims')}
            >
              <span>Claims &amp; Verification</span>
              <span className="tools-tab-badge">{stats.pendingClaims} pending</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={openAccordion === 'chat'}
              className={`tools-tab tab-sage ${openAccordion === 'chat' ? 'active' : ''}`}
              onClick={() => setOpenAccordion('chat')}
            >
              <span>Friends &amp; Handover Chat</span>
              <span className="tools-tab-badge">{myChats.length} threads</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={openAccordion === 'security'}
              className={`tools-tab tab-coral ${openAccordion === 'security' ? 'active' : ''}`}
              onClick={() => setOpenAccordion('security')}
            >
              <span>Security Desk</span>
              <span className="tools-tab-badge">{tickets.length} tickets</span>
            </button>
          </div>

          <div className="tools-panel">
            {/* TAB 1: CLAIMS */}
            {(openAccordion === 'claims' || !openAccordion) && (
              <div>
                <p className="tools-helper">
                  Review ownership claims submitted on found items. Finders can approve a claim to unlock handover chat and earn +50 karma.
                </p>
                {claims.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--muted-light)' }}>No ownership claims submitted yet.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                    {claims.map((claim) => {
                      const it = items.find((i) => i.id === claim.itemId);
                      const claimant = usersById[claim.claimantId] || { name: 'Student' };
                      const canReview = currentUser && it && it.authorId === currentUser.id;
                      return (
                        <div key={claim.id} className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--stroke-dark)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
                            <strong>{it?.title || 'Found Item'}</strong>
                            <span className="mono" style={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>[{claim.status}]</span>
                          </div>
                          <div style={{ fontSize: '0.88rem', color: 'var(--muted-light)', marginBottom: 8 }}>
                            <strong>{claimant.name}:</strong> {claim.proofDescription}
                          </div>
                          {claim.secretAnswer && (
                            <div style={{ fontSize: '0.82rem', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', padding: '6px 10px', marginBottom: 10 }}>
                              Secret answer: {claim.secretAnswer}
                            </div>
                          )}
                          {claim.status === 'pending' && canReview && (
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="niice-btn sm" style={{ flex: 1, background: 'var(--sage-bg)', color: 'var(--sage-ink)' }} onClick={() => handleReviewClaim(claim, it, 'approved')}>
                                <Check size={13} /> Approve (+50)
                              </button>
                              <button className="niice-btn sm" onClick={() => handleReviewClaim(claim, it, 'rejected')}>
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: FRIENDS & HANDOVER CHAT */}
            {openAccordion === 'chat' && (
              <div>
                <p className="tools-helper">
                  Message your campus friends directly or coordinate item pickup once a claim is approved.
                </p>

                {/* Quick Campus Friends Strip */}
                {campusFriends.length > 0 && (
                  <div className="friends-strip-wrap">
                    <div className="eyebrow" style={{ color: 'var(--muted-light)', marginBottom: 8 }}>
                      [ MESSAGE A CAMPUS FRIEND ]
                    </div>
                    <div className="friends-strip">
                      {campusFriends.map((friend) => (
                        <button
                          key={friend.id}
                          type="button"
                          className="friend-chip"
                          onClick={() => handleStartFriendChat(friend)}
                        >
                          <img src={friend.avatar} alt={friend.name} className="friend-chip-avatar" />
                          <span>{friend.name.split(' ')[0]}</span>
                          <MessageSquare size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {myChats.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--muted-light)' }}>
                    No active chats yet. Click any campus friend above to start chatting, or approve a claim to unlock handover chat.
                  </p>
                ) : (
                  <div className="chat-grid">
                    <div style={{ borderRight: '1px solid var(--stroke-dark)' }}>
                      {myChats.map((ch) => {
                        const peerId = (ch.participants || []).find((id) => id !== currentUser?.id);
                        const peer = usersById[peerId] || { name: 'UKH Member' };
                        return (
                          <button
                            key={ch.id}
                            className={`chat-thread-btn ${activeChat?.id === ch.id ? 'is-active' : ''}`}
                            onClick={() => setActiveChatId(ch.id)}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {peer.avatar && <img src={peer.avatar} alt="" className="nav-avatar" />}
                              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{peer.name}</div>
                            </div>
                            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--muted-light)', marginTop: 4 }}>
                              {ch.isDirect ? '[ FRIENDS DM ]' : `#${ch.tagID} · ${ch.itemTitle}`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {activeChat && (
                      <div style={{ display: 'flex', flexDirection: 'column', height: 340 }}>
                        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {(activeChat.messages || []).length === 0 ? (
                            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--muted-light)', fontSize: '0.86rem' }}>
                              Start the conversation below — messages sync live across accounts.
                            </div>
                          ) : (
                            (activeChat.messages || []).map((m) => (
                              <div key={m.id} className={`bubble ${m.senderId === currentUser?.id ? 'bubble-me' : 'bubble-them'}`}>
                                {m.text}
                              </div>
                            ))
                          )}
                        </div>
                        <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--stroke-dark)' }}>
                          <input
                            style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--stroke-dark)', fontSize: '0.88rem', outline: 'none' }}
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder="Write a message to arrange pickup..."
                          />
                          <button type="submit" className="niice-btn sm" style={{ background: 'var(--dark)', color: 'var(--light)' }}>
                            <Send size={13} /> Send
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SECURITY DESK */}
            {openAccordion === 'security' && (
              <div>
                <p className="tools-helper">
                  Need help with a high-value item or ownership dispute? Contact Campus Security Desk A or submit a ticket below.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
                  <form onSubmit={handleCreateTicket} className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--stroke-dark)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="eyebrow" style={{ color: 'var(--coral-ink)' }}>[ LOG SUPPORT TICKET ]</div>
                    <div className="field">
                      <label>Subject</label>
                      <input required value={ticketTopic} onChange={(e) => setTicketTopic(e.target.value)} placeholder="e.g. Disputed ownership or unclaimed laptop" />
                    </div>
                    <div className="field">
                      <label>Details</label>
                      <textarea required rows={3} value={ticketDetails} onChange={(e) => setTicketDetails(e.target.value)} placeholder="Include #UKH-LAF tag and location..." />
                    </div>
                    <button type="submit" className="niice-btn sm full" style={{ background: 'var(--dark)', color: 'var(--light)' }}>
                      <span>Submit to Campus Security</span><span>▸</span>
                    </button>
                  </form>

                  <div className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--stroke-dark)' }}>
                    <div className="eyebrow" style={{ color: 'var(--coral-ink)', marginBottom: 10 }}>
                      <Phone size={12} style={{ verticalAlign: 'middle' }} /> [ SECURITY DESK A: +964 750 000 1200 ]
                    </div>
                    {tickets.length === 0 ? (
                      <p style={{ fontSize: '0.88rem', color: 'var(--muted-light)' }}>No open security tickets.</p>
                    ) : (
                      tickets.slice(0, 4).map((t) => (
                        <div key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--stroke)', fontSize: '0.86rem' }}>
                          <strong>{t.topic}</strong>
                          <div style={{ color: 'var(--muted-light)' }}>{t.details}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ==================== 4. EDITORIAL STATS BAND ==================== */}
        <section className="stats-band" ref={statsRef}>
          <div className="reveal" style={{ '--reveal-delay': '0ms' }}>
            <div className="stat-number">{displayStats.lost}</div>
            <div className="stat-caption">[ Active Lost Items ]</div>
          </div>
          <div className="reveal" style={{ '--reveal-delay': '70ms' }}>
            <div className="stat-number">{displayStats.found}</div>
            <div className="stat-caption">[ Found on Campus ]</div>
          </div>
          <div className="reveal" style={{ '--reveal-delay': '140ms' }}>
            <div className="stat-number">{displayStats.reunited}</div>
            <div className="stat-caption">[ Safely Reunited ]</div>
          </div>
          <div className="reveal" style={{ '--reveal-delay': '210ms' }}>
            <div className="stat-number">{displayStats.members}</div>
            <div className="stat-caption">[ UKH Members ]</div>
          </div>
        </section>

        {/* ==================== 5. CLEAN FOOTER ==================== */}
        <footer className="site-footer">
          <div className="footer-grid reveal">
            <div style={{ gridColumn: 'span 4' }}>
              <div className="eyebrow" style={{ color: 'var(--muted-dark)', marginBottom: 10 }}>[ CAMPUS DESK ]</div>
              <p style={{ margin: 0, color: 'var(--muted-dark-30)', fontSize: '0.9rem' }}>
                University of Kurdistan Hewler<br />
                30 Meter Avenue, Erbil, Kurdistan<br />
                Security Desk A · +964 750 000 1200
              </p>
            </div>
            <div style={{ gridColumn: 'span 4' }}>
              <div className="eyebrow" style={{ color: 'var(--muted-dark)', marginBottom: 10 }}>[ TEAM SMARTWARE ]</div>
              <p style={{ margin: 0, color: 'var(--muted-dark-30)', fontSize: '0.9rem' }}>
                Ayoub Ahmed · Zhima Karkhi<br />
                Nasik Fouad · Dareen Ahmed<br />
                Supervisor: Ms. Naz (CSE301)
              </p>
            </div>
            <div style={{ gridColumn: 'span 4' }}>
              <div className="eyebrow" style={{ color: 'var(--muted-dark)', marginBottom: 10 }}>[ DATABASE ]</div>
              <p style={{ margin: 0, color: 'var(--muted-dark-30)', fontSize: '0.9rem' }}>
                Firebase Firestore (<code>lostandfoundukh</code>)<br />
                Real-time multi-device sync<br />
                SHA-256 Student ID hashing (NFR-04)
              </p>
            </div>
          </div>
          <div className="footer-watermark">lostandfound</div>
        </footer>
      </div>

      {/* MODALS & DRAWERS */}
      <Suspense fallback={null}>
      <ItemInspector
        item={selectedItem}
        allItems={items}
        usersById={usersById}
        claims={claims}
        comments={comments}
        currentUser={currentUser}
        onClose={() => setSelectedItemId(null)}
        onBoost={handleBoost}
        onSave={handleSave}
        onCopyTag={(tag) => handleCopy(`#${tag}`)}
        onOpenVerify={(itemId) => {
          setSelectedItemId(null);
          setVerifyItemId(itemId);
        }}
        onAddComment={handleAddComment}
        onOpenChat={(itemId) => {
          const match = chats.find((c) => c.itemId === itemId);
          if (match) setActiveChatId(match.id);
          setSelectedItemId(null);
          setOpenAccordion('chat');
          scrollToSection('tools');
        }}
        onDeleteItem={handleDeleteItem}
        onUpdateItem={handleUpdateItem}
        onSelectItem={setSelectedItemId}
      />

      <VerificationModal
        item={verifyItem}
        usersById={usersById}
        claims={claims}
        currentUser={currentUser}
        onClose={() => setVerifyItemId(null)}
        onSubmitClaim={handleSubmitClaim}
        onReviewClaim={handleReviewClaim}
        onOpenChat={(itemId) => {
          const match = chats.find((c) => c.itemId === itemId);
          if (match) setActiveChatId(match.id);
          setVerifyItemId(null);
          setOpenAccordion('chat');
          scrollToSection('tools');
        }}
      />

      <ReportDrawer
        isOpen={showReportDrawer}
        onClose={() => setShowReportDrawer(false)}
        onSubmit={handleCreateReport}
      />

      <AccountDrawer
        isOpen={showAccountDrawer}
        onClose={() => setShowAccountDrawer(false)}
        users={users}
        currentUser={currentUser}
        onRegister={handleRegister}
        onLogin={handleLogin}
        onSwitchUser={(u) => {
          setCurrentUserId(u.id);
          localStorage.setItem('ukh_laf_uid', u.id);
          setShowAccountDrawer(false);
          triggerAccountSwitchAnimation(u);
          notify(`Welcome back, ${u.name}!`);
        }}
        onCopyHash={handleCopy}
      />
      </Suspense>

      {switchingUser && (
        <div className="account-switch-overlay" aria-live="polite">
          <div className="account-switch-card">
            <img src={switchingUser.avatar} alt={switchingUser.name} className="account-switch-avatar" />
            <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>[ ACCOUNT SWITCHED ]</div>
            <div className="account-switch-title">Welcome back, {switchingUser.name}</div>
            <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--muted-light)' }}>
              @{switchingUser.username} · {switchingUser.role}
            </div>
            <div className="account-switch-bar" />
          </div>
        </div>
      )}

      {toast && <div className="toast">[ {toast} ]</div>}
    </>
  );
}
