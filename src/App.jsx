import React, { useEffect, useMemo, useState } from 'react';
import { Menu, X, Database, Check, Send, Phone } from 'lucide-react';
import ItemInspector from './components/ItemInspector';
import ReportDrawer from './components/ReportDrawer';
import AccountDrawer from './components/AccountDrawer';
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
  toggleItemBoost,
  deleteItem,
  addComment,
  submitClaim,
  reviewClaim,
  sendChatMessage,
  createSupportTicket,
} from './services/firestoreService';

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
  const [openAccordion, setOpenAccordion] = useState('claims');
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [ticketTopic, setTicketTopic] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');

  const [showMenu, setShowMenu] = useState(false);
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

  const selectedItem = items.find((i) => i.id === selectedItemId) || null;
  const myChats = currentUser ? chats.filter((c) => (c.participants || []).includes(currentUser.id)) : [];
  const activeChat = myChats.find((c) => c.id === activeChatId) || myChats[0] || null;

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
    notify(`Welcome, ${created.name}.`);
  }

  async function handleLogin(id, pass) {
    const u = await loginUser(id, pass, users);
    setCurrentUserId(u.id);
    localStorage.setItem('ukh_laf_uid', u.id);
    notify(`Signed in as ${u.name}.`);
  }

  function handleCopy(text) {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(`Copied ${text}`);
  }

  return (
    <>
      {/* PERSISTENT RIGHT-EDGE NIICE MENU RAIL */}
      <div className="menu-rail" onClick={() => setShowMenu(true)} role="button" tabIndex={0} aria-label="Open menu">
        <Menu size={20} color="#fcf9f5" />
        <span className="menu-rail-label">MENU</span>
        <div className="menu-rail-stripes">
          <div className="menu-rail-stripe" style={{ background: 'var(--coral-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--sand-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--lilac-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--sage-bg)' }} />
          <div className="menu-rail-stripe" style={{ background: 'var(--slate-bg)' }} />
        </div>
      </div>

      {/* SLIDE-OVER FULL-HEIGHT MENU */}
      {showMenu && (
        <div className="menu-overlay" onClick={(e) => e.target === e.currentTarget && setShowMenu(false)}>
          <div className="menu-drawer">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                <span className="eyebrow" style={{ color: 'var(--muted-dark)' }}>[ NAVIGATION ]</span>
                <button className="niice-btn ghost-dark" onClick={() => setShowMenu(false)}>
                  <X size={15} /> Close
                </button>
              </div>
              <button className="menu-link" onClick={() => { setTypeFilter('all'); scrollToSection('feed'); }}>
                <span>All Reports</span><span className="mono" style={{ fontSize: '0.85rem' }}>{items.length}</span>
              </button>
              <button className="menu-link" onClick={() => { setTypeFilter('lost'); scrollToSection('feed'); }}>
                <span>Lost Items</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.lost}</span>
              </button>
              <button className="menu-link" onClick={() => { setTypeFilter('found'); scrollToSection('feed'); }}>
                <span>Found Items</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.found}</span>
              </button>
              <button className="menu-link" onClick={() => { setOpenAccordion('claims'); scrollToSection('tools'); }}>
                <span>Claims Queue</span><span className="mono" style={{ fontSize: '0.85rem' }}>{stats.pendingClaims}</span>
              </button>
              <button className="menu-link" onClick={() => { setOpenAccordion('chat'); scrollToSection('tools'); }}>
                <span>Handover Chat</span><span className="mono" style={{ fontSize: '0.85rem' }}>{myChats.length}</span>
              </button>
              <button className="menu-link" onClick={() => { setOpenAccordion('security'); scrollToSection('tools'); }}>
                <span>Security Desk</span><span className="mono" style={{ fontSize: '0.85rem' }}>{tickets.length}</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="niice-btn on-dark full" onClick={() => { setShowMenu(false); setShowReportDrawer(true); }}>
                <span>+ Report Lost or Found</span><span>▸</span>
              </button>
              <button className="niice-btn ghost-dark full" onClick={() => { setShowMenu(false); setShowAccountDrawer(true); }}>
                <span>{currentUser ? `Account: @${currentUser.username}` : 'Sign In / Register'}</span><span>▸</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-wrap">
        {/* ==================== 1. FULL-BLEED ESPRESSO HERO ==================== */}
        <section className="hero-section">
          <header className="hero-nav">
            <div className="hero-wordmark" onClick={() => { setTypeFilter('all'); setSelectedBuilding('All'); }}>
              lostandfound
            </div>

            <nav className="hero-nav-stack" aria-label="Quick filters">
              <button className={`hero-nav-link ${typeFilter === 'all' ? 'active' : ''}`} onClick={() => { setTypeFilter('all'); scrollToSection('feed'); }}>
                All Reports ({items.length})
              </button>
              <button className={`hero-nav-link ${typeFilter === 'lost' ? 'active' : ''}`} onClick={() => { setTypeFilter('lost'); scrollToSection('feed'); }}>
                Lost Items ({stats.lost})
              </button>
              <button className={`hero-nav-link ${typeFilter === 'found' ? 'active' : ''}`} onClick={() => { setTypeFilter('found'); scrollToSection('feed'); }}>
                Found Items ({stats.found})
              </button>
              <button className={`hero-nav-link ${typeFilter === 'reunited' ? 'active' : ''}`} onClick={() => { setTypeFilter('reunited'); scrollToSection('feed'); }}>
                Reunited ({stats.reunited})
              </button>
              <button className="hero-nav-link" onClick={() => { setOpenAccordion('claims'); scrollToSection('tools'); }}>
                Claims &amp; Chat
              </button>
            </nav>

            <div className="hero-nav-right">
              <span className="eyebrow" style={{ color: firestoreError ? 'var(--coral-bg)' : 'var(--sage-bg)' }}>
                [ {firestoreError ? 'RULES ERROR' : connected ? 'FIRESTORE LIVE' : 'CONNECTING'} ]
              </span>
              <button className="niice-btn ghost-dark" onClick={() => setShowAccountDrawer(true)}>
                {currentUser ? `@${currentUser.username}` : 'Account'} ▸
              </button>
            </div>
          </header>

          <div className="hero-main">
            <div className="hero-headline-col">
              <div className="eyebrow" style={{ color: 'var(--muted-dark)' }}>
                [ UNIVERSITY OF KURDISTAN HEWLER — SMARTWARE ]
              </div>
              <h1 className="hero-display">
                Find what&apos;s <span className="pixel">{'{l}'}</span>ost on campus.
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
                <button className="niice-btn on-dark full" onClick={() => setShowReportDrawer(true)}>
                  <span>+ Report Item</span>
                  <span>▸</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PIXEL EDGE: DARK -> LIGHT */}
        <PixelDivider topColor="#353027" bottomColor="#fcf9f5" />

        {/* ==================== 2. WARM CREAM EDITORIAL REPORT GRID ==================== */}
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

          <div className="section-header-grid">
            <div className="section-heading">
              <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                [ LIVE CAMPUS BOARD · {filteredItems.length} ITEMS ]
              </div>
              <div>
                Recent <span className="pixel">{'{r}'}</span>eports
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
          <div className="building-strip">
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
                    className={`item-card ${idx === 0 && filteredItems.length >= 3 ? 'featured' : ''}`}
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    <div className="item-card-media">
                      <img src={item.photo} alt={item.title} />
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
                      <button
                        className="niice-btn sm full"
                        style={{ marginTop: 6 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItemId(item.id);
                        }}
                      >
                        <span>Inspect &amp; Verify</span>
                        <span>▸</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* PIXEL EDGE: LIGHT -> DARK */}
        <PixelDivider topColor="#fcf9f5" bottomColor="#353027" />

        {/* ==================== 3. COLOR-FLOODED SPECIALTY ACCORDIONS ==================== */}
        <section id="tools" className="dark-section">
          <div className="eyebrow" style={{ color: 'var(--muted-dark)' }}>
            [ CAMPUS WORKFLOWS — REAL-TIME FIRESTORE ]
          </div>
          <h2 style={{ margin: '10px 0 0', fontSize: 'clamp(2rem, 1.2rem + 2.8vw, 3.8rem)', fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 0.96 }}>
            Verify, <span className="pixel">{'{c}'}</span>hat &amp; reunite.
          </h2>

          <div className="accordion-list">
            {/* 01: CLAIMS QUEUE (LILAC FLOOD) */}
            <div className={`accordion-row ${openAccordion === 'claims' ? 'open-lilac' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setOpenAccordion(openAccordion === 'claims' ? '' : 'claims')}
              >
                <span className="mono" style={{ fontSize: '0.82rem' }}>[ 01 ]</span>
                <span className="accordion-title">
                  <span className="pixel">{'{c}'}</span>laims &amp; verification
                </span>
                <span className="mono" style={{ fontSize: '0.82rem' }}>
                  {stats.pendingClaims} PENDING {openAccordion === 'claims' ? '−' : '+'}
                </span>
              </button>
              {openAccordion === 'claims' && (
                <div className="accordion-content">
                  {claims.length === 0 ? (
                    <p style={{ margin: 0 }}>No ownership claims submitted yet.</p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                      {claims.map((claim) => {
                        const it = items.find((i) => i.id === claim.itemId);
                        const claimant = usersById[claim.claimantId] || { name: 'Student' };
                        const canReview = currentUser && it && it.authorId === currentUser.id;
                        return (
                          <div key={claim.id} className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--lilac-ink)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                              <strong>{it?.title || 'Found Item'}</strong>
                              <span className="mono" style={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>[{claim.status}]</span>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--muted-light)', marginBottom: 6 }}>
                              <strong>{claimant.name}:</strong> {claim.proofDescription}
                            </div>
                            {claim.secretAnswer && (
                              <div style={{ fontSize: '0.82rem', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', padding: '5px 8px', marginBottom: 8 }}>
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
            </div>

            {/* 02: HANDOVER CHAT (SAGE FLOOD) */}
            <div className={`accordion-row ${openAccordion === 'chat' ? 'open-sage' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setOpenAccordion(openAccordion === 'chat' ? '' : 'chat')}
              >
                <span className="mono" style={{ fontSize: '0.82rem' }}>[ 02 ]</span>
                <span className="accordion-title">
                  <span className="pixel">{'{h}'}</span>andover chat
                </span>
                <span className="mono" style={{ fontSize: '0.82rem' }}>
                  {myChats.length} THREADS {openAccordion === 'chat' ? '−' : '+'}
                </span>
              </button>
              {openAccordion === 'chat' && (
                <div className="accordion-content">
                  {myChats.length === 0 ? (
                    <p style={{ margin: 0 }}>
                      Direct handover chat unlocks automatically when a finder approves a claim (US-05).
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
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '12px 14px',
                                border: 'none',
                                borderBottom: '1px solid var(--stroke)',
                                background: activeChat?.id === ch.id ? 'var(--sage-bg)' : 'transparent',
                                cursor: 'pointer',
                              }}
                              onClick={() => setActiveChatId(ch.id)}
                            >
                              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{peer.name}</div>
                              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--muted-light)' }}>
                                #{ch.tagID} · {ch.itemTitle}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {activeChat && (
                        <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
                          <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {(activeChat.messages || []).map((m) => (
                              <div key={m.id} className={`bubble ${m.senderId === currentUser?.id ? 'bubble-me' : 'bubble-them'}`}>
                                {m.text}
                              </div>
                            ))}
                          </div>
                          <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--stroke-dark)' }}>
                            <input
                              style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--stroke-dark)', fontSize: '0.88rem', outline: 'none' }}
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Coordinate campus pickup..."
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
            </div>

            {/* 03: SECURITY DESK (CORAL FLOOD) */}
            <div className={`accordion-row ${openAccordion === 'security' ? 'open-coral' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setOpenAccordion(openAccordion === 'security' ? '' : 'security')}
              >
                <span className="mono" style={{ fontSize: '0.82rem' }}>[ 03 ]</span>
                <span className="accordion-title">
                  <span className="pixel">{'{s}'}</span>ecurity desk
                </span>
                <span className="mono" style={{ fontSize: '0.82rem' }}>
                  US-01 HOTLINE {openAccordion === 'security' ? '−' : '+'}
                </span>
              </button>
              {openAccordion === 'security' && (
                <div className="accordion-content">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
                    <form onSubmit={handleCreateTicket} className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--coral-ink)', display: 'flex', flexDirection: 'column', gap: 10 }}>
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

                    <div className="surface-box" style={{ background: 'var(--light)', color: 'var(--dark)', borderColor: 'var(--coral-ink)' }}>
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
          </div>
        </section>

        {/* PIXEL EDGE: DARK -> LIGHT */}
        <PixelDivider topColor="#353027" bottomColor="#fcf9f5" />

        {/* ==================== 4. EDITORIAL STATS BAND ==================== */}
        <section className="stats-band">
          <div>
            <div className="stat-number">{stats.lost}</div>
            <div className="stat-caption">[ Active Lost Items ]</div>
          </div>
          <div>
            <div className="stat-number">{stats.found}</div>
            <div className="stat-caption">[ Found on Campus ]</div>
          </div>
          <div>
            <div className="stat-number">{stats.reunited}</div>
            <div className="stat-caption">[ Safely Reunited ]</div>
          </div>
          <div>
            <div className="stat-number">{stats.members}</div>
            <div className="stat-caption">[ UKH Members ]</div>
          </div>
        </section>

        {/* PIXEL EDGE: LIGHT -> DARK FOOTER */}
        <PixelDivider topColor="#fcf9f5" bottomColor="#353027" />

        {/* ==================== 5. DARK ESPRESSO FOOTER ==================== */}
        <footer className="site-footer">
          <div className="footer-grid">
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

      {/* DRAWERS */}
      <ItemInspector
        item={selectedItem}
        usersById={usersById}
        claims={claims}
        comments={comments}
        currentUser={currentUser}
        onClose={() => setSelectedItemId(null)}
        onBoost={handleBoost}
        onSave={handleSave}
        onCopyTag={(tag) => handleCopy(`#${tag}`)}
        onSubmitClaim={handleSubmitClaim}
        onReviewClaim={handleReviewClaim}
        onAddComment={handleAddComment}
        onOpenChat={(itemId) => {
          const match = chats.find((c) => c.itemId === itemId);
          if (match) setActiveChatId(match.id);
          setSelectedItemId(null);
          setOpenAccordion('chat');
          scrollToSection('tools');
        }}
        onDeleteItem={handleDeleteItem}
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
          notify(`Switched to ${u.name}.`);
        }}
        onCopyHash={handleCopy}
      />

      {toast && <div className="toast">[ {toast} ]</div>}
    </>
  );
}
