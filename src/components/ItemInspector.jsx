import React, { useEffect, useState } from 'react';
import nikeCapImg from '../assets/nike-cap.jpg';
import {
  X,
  Tag,
  Image as ImageIcon,
  ThumbsUp,
  Bookmark,
  Copy,
  ShieldCheck,
  Lock,
  MessageSquare,
  Send,
  Check,
  Trash2,
  Pencil,
  Sparkles,
} from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../services/firestoreService';
import { FALLBACK_ITEM_IMAGE, findPossibleMatches } from '../utils/imageUtils';

function renderBarcodeBars(seed) {
  const bars = [];
  for (let i = 0; i < 42; i += 1) {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    const width = (code % 3) + 1;
    bars.push(<div key={i} style={{ width: `${width}px`, background: '#353027' }} />);
  }
  return bars;
}

export default function ItemInspector({
  item,
  allItems = [],
  usersById,
  claims,
  comments,
  currentUser,
  onClose,
  onBoost,
  onSave,
  onCopyTag,
  onOpenVerify,
  onAddComment,
  onOpenChat,
  onDeleteItem,
  onUpdateItem,
  onSelectItem,
}) {
  const [showBarcode, setShowBarcode] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    setEditing(false);
    if (item) {
      setEditTitle(item.title || '');
      setEditLocation(item.location || CAMPUS_BUILDINGS[0]);
      setEditDesc(item.description || '');
    }
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const author = usersById[item.authorId] || { name: 'UKH Member', username: 'ukh' };
  const isOwner = currentUser && item.authorId === currentUser.id;
  const isLiked = currentUser && (item.likedBy || []).includes(currentUser.id);
  const isSaved = currentUser && (currentUser.savedItemIds || []).includes(item.id);
  const itemClaims = claims.filter((c) => c.itemId === item.id);
  const itemComments = comments.filter((c) => c.itemId === item.id);

  let stage = 1;
  if (item.status === 'reunited') stage = 4;
  else if (itemClaims.some((c) => c.status === 'approved')) stage = 3;
  else if (itemClaims.length > 0) stage = 2;

  const badgeClass =
    item.status === 'reunited'
      ? 'badge-reunited'
      : item.type === 'lost'
        ? 'badge-lost'
        : 'badge-found';
  const badgeText = item.status === 'reunited' ? 'Reunited' : item.type === 'lost' ? 'Lost' : 'Found';

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      await onAddComment({ itemId: item.id, text: commentText });
      setCommentText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="modal-panel">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`corner-badge ${badgeClass}`} style={{ position: 'static' }}>
              {badgeText}
            </span>
            <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--muted-light)' }}>
              [ #{item.tagID} ]
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="niice-btn sm"
              onClick={() => setShowBarcode((prev) => !prev)}
            >
              {showBarcode ? <ImageIcon size={13} /> : <Tag size={13} />}
              {showBarcode ? 'Photo' : 'Barcode'}
            </button>
            <button className="niice-btn sm" onClick={onClose} title="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {/* Photo or Barcode */}
          <div className="inspector-media">
            {showBarcode ? (
              <div style={{ width: '100%', minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, background: 'var(--light)' }}>
                <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>[ UKH TRACKING TAG ]</div>
                <div className="barcode-card">
                  <div className="barcode-bars">{renderBarcodeBars(item.tagID)}</div>
                  <div className="mono" style={{ fontSize: '0.85rem', fontWeight: 600, marginTop: 8 }}>
                    {item.tagID}
                  </div>
                </div>
                <button className="niice-btn sm" onClick={() => onCopyTag(item.tagID)}>
                  <Copy size={12} /> Copy Tag ▸
                </button>
              </div>
            ) : item.photo && !item.hidePhoto ? (
              <img
                src={item.photo.includes('nike-cap') ? nikeCapImg : item.photo}
                alt={item.title}
                className="inspector-media-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                }}
              />
            ) : (
              <div className="photo-withheld" style={{ minHeight: 220 }}>
                <Lock size={28} />
                <div className="eyebrow">[ PHOTO WITHHELD · HIGH-VALUE ITEM ]</div>
                <p>No image shown to prevent false claims. The owner must describe the item in detail to verify ownership.</p>
              </div>
            )}
          </div>

          {editing ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSubmitting(true);
                try {
                  await onUpdateItem(item.id, {
                    title: editTitle,
                    location: editLocation,
                    description: editDesc,
                  });
                  setEditing(false);
                } finally {
                  setSubmitting(false);
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div className="field">
                <label>Title</label>
                <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Campus Building</label>
                <select value={editLocation} onChange={(e) => setEditLocation(e.target.value)}>
                  {CAMPUS_BUILDINGS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea required rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="niice-btn sm primary-cta" disabled={submitting}>
                  <Check size={13} /> {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="niice-btn sm" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.55rem', fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.1 }}>
                {item.title}
              </h2>
              <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--muted-light)', lineHeight: 1.55 }}>
                {item.description}
              </p>
            </div>
          )}

          {/* 4-Stage Stepper */}
          <div className="stepper">
            {['01 Reported', '02 Claimed', '03 Verified', '04 Reunited'].map((label, idx) => (
              <div key={label} className={`step-item ${stage >= idx + 1 ? 'done' : ''}`}>
                <div className="step-bar" />
                {label}
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="niice-btn sm"
              style={isLiked ? { background: 'var(--dark)', color: 'var(--light)', borderColor: 'var(--dark)' } : undefined}
              onClick={() => onBoost(item)}
            >
              <ThumbsUp size={13} /> Boost ({(item.likedBy || []).length})
            </button>
            <button
              className="niice-btn sm"
              style={isSaved ? { background: 'var(--dark)', color: 'var(--light)', borderColor: 'var(--dark)' } : undefined}
              onClick={() => onSave(item)}
            >
              <Bookmark size={13} /> {isSaved ? 'Saved' : 'Save'}
            </button>
            <button className="niice-btn sm" onClick={() => onCopyTag(item.tagID)}>
              <Copy size={13} /> Copy Tag
            </button>
            {isOwner && (
              <>
                <button className="niice-btn sm" onClick={() => setEditing((prev) => !prev)}>
                  <Pencil size={13} /> {editing ? 'Cancel' : 'Edit'}
                </button>
                {item.type === 'lost' && item.status !== 'reunited' && (
                  <button
                    className="niice-btn sm"
                    style={{ background: 'var(--sage-bg)', color: 'var(--sage-ink)', borderColor: 'var(--sage-ink)' }}
                    onClick={() => onUpdateItem(item.id, { status: 'reunited' })}
                  >
                    <Check size={13} /> Mark Reunited
                  </button>
                )}
                <button
                  className="niice-btn sm"
                  style={{ marginLeft: 'auto', background: 'var(--coral-bg)', color: 'var(--coral-ink)', borderColor: 'var(--coral-ink)' }}
                  onClick={() => onDeleteItem(item)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </>
            )}
          </div>

          {/* Details Table */}
          <div style={{ borderTop: '1px solid var(--stroke-dark)', borderBottom: '1px solid var(--stroke-dark)', padding: '12px 0', display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 8, fontSize: '0.86rem' }}>
            <span className="mono" style={{ color: 'var(--muted-light)', textTransform: 'uppercase', fontSize: '0.72rem' }}>Location</span>
            <span>{item.location}</span>
            <span className="mono" style={{ color: 'var(--muted-light)', textTransform: 'uppercase', fontSize: '0.72rem' }}>Category</span>
            <span>{item.category}</span>
            <span className="mono" style={{ color: 'var(--muted-light)', textTransform: 'uppercase', fontSize: '0.72rem' }}>Reported</span>
            <span className="mono">{item.date} · {item.time}</span>
            <span className="mono" style={{ color: 'var(--muted-light)', textTransform: 'uppercase', fontSize: '0.72rem' }}>Reporter</span>
            <span>{author.name} <span className="mono" style={{ color: 'var(--muted-light)' }}>@{author.username}</span></span>
          </div>

          {/* Separate Verification Popup Trigger */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} /> [ Ownership Verification ]
            </div>
            {item.status === 'reunited' ? (
              <div className="surface-box" style={{ background: 'var(--sage-bg)', color: 'var(--sage-ink)', borderColor: 'var(--sage-ink)' }}>
                <div style={{ fontWeight: 500, marginBottom: 10 }}>Verified and reunited with owner.</div>
                <button className="niice-btn sm full" onClick={() => onOpenChat(item.id)}>
                  <span>Open Handover Chat</span>
                  <span>▸</span>
                </button>
              </div>
            ) : (
              <button
                className="niice-btn primary-cta full"
                onClick={() => onOpenVerify(item.id)}
              >
                <span>
                  {isOwner && item.type === 'found'
                    ? `Open Verification Popup (${itemClaims.length} claims)`
                    : 'Open Verification Popup'}
                </span>
                <span>▸</span>
              </button>
            )}
          </div>

          {/* Possible Matches (Lost <-> Found Smart Engine) */}
          {(() => {
            const matches = findPossibleMatches(item, allItems);
            if (matches.length === 0) return null;
            return (
              <div style={{ borderTop: '1px solid var(--stroke-dark)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={14} /> [ Possible Campus Matches ({matches.length}) ]
                </div>
                {matches.map(({ item: m, reasons }) => (
                  <button
                    key={m.id}
                    type="button"
                    className="surface-box"
                    style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                    onClick={() => onSelectItem && onSelectItem(m.id)}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.title}</div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted-light)', marginTop: 2 }}>
                        #{m.tagID} · {reasons.join(' · ')}
                      </div>
                    </div>
                    <span className="mono" style={{ fontSize: '0.78rem' }}>▸</span>
                  </button>
                ))}
              </div>
            );
          })()}

          {/* Sightings / Comments */}
          <div style={{ borderTop: '1px solid var(--stroke-dark)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MessageSquare size={14} /> [ Campus Sightings ({itemComments.length}) ]
            </div>
            {itemComments.map((c) => {
              const u = usersById[c.userId] || { name: 'UKH Student', username: 'student' };
              return (
                <div key={c.id} className="surface-box" style={{ padding: '10px 12px', fontSize: '0.86rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: 3 }}>
                    {u.name} <span className="mono" style={{ color: 'var(--muted-light)', fontWeight: 400, fontSize: '0.74rem' }}>@{u.username}</span>
                  </div>
                  <div style={{ color: 'var(--muted-light)' }}>{c.text}</div>
                </div>
              );
            })}
            <form onSubmit={handleCommentSubmit} style={{ display: 'flex', gap: 8 }}>
              <input
                style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--stroke-dark)', background: 'var(--surface)', color: 'var(--dark)', fontSize: '0.88rem', outline: 'none' }}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a sighting or helpful tip..."
              />
              <button type="submit" className="niice-btn sm" disabled={submitting}>
                <Send size={13} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
