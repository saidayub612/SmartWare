import React, { useState } from 'react';
import {
  X,
  Tag,
  Image as ImageIcon,
  ThumbsUp,
  Bookmark,
  Copy,
  ShieldCheck,
  MessageSquare,
  Send,
  Check,
  Trash2,
} from 'lucide-react';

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
  usersById,
  claims,
  comments,
  currentUser,
  onClose,
  onBoost,
  onSave,
  onCopyTag,
  onSubmitClaim,
  onReviewClaim,
  onAddComment,
  onOpenChat,
  onDeleteItem,
}) {
  const [showBarcode, setShowBarcode] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [proofText, setProofText] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  async function handleClaimSubmit(e) {
    e.preventDefault();
    if (!proofText.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitClaim({
        itemId: item.id,
        proofDescription: proofText,
        secretAnswer,
      });
      setProofText('');
      setSecretAnswer('');
      setShowClaimForm(false);
    } finally {
      setSubmitting(false);
    }
  }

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
    <div className="drawer-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer-panel">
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

        <div className="drawer-body">
          {/* Photo or Barcode */}
          <div style={{ border: '1px solid var(--stroke-dark)', aspectRatio: '16 / 10', overflow: 'hidden', background: 'var(--stroke)' }}>
            {showBarcode ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, background: 'var(--light)' }}>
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
            ) : (
              <img src={item.photo} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            )}
          </div>

          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.55rem', fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.1 }}>
              {item.title}
            </h2>
            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--muted-light)', lineHeight: 1.55 }}>
              {item.description}
            </p>
          </div>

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
              <button
                className="niice-btn sm"
                style={{ marginLeft: 'auto', background: 'var(--coral-bg)', color: 'var(--coral-ink)', borderColor: 'var(--coral-ink)' }}
                onClick={() => onDeleteItem(item)}
              >
                <Trash2 size={13} /> Delete
              </button>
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

          {/* Claims / Ownership Verification */}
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
            ) : isOwner && item.type === 'found' ? (
              itemClaims.length === 0 ? (
                <div style={{ fontSize: '0.88rem', color: 'var(--muted-light)' }}>
                  No claims yet. When a student submits ownership proof, you can approve or reject it here.
                </div>
              ) : (
                itemClaims.map((claim) => {
                  const claimant = usersById[claim.claimantId] || { name: 'UKH Student' };
                  return (
                    <div key={claim.id} className="surface-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{claimant.name}</strong>
                        <span className="mono" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>
                          [ {claim.status} ]
                        </span>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--muted-light)' }}>
                        <strong>Proof:</strong> {claim.proofDescription}
                      </div>
                      {claim.secretAnswer && (
                        <div style={{ fontSize: '0.86rem', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', padding: '6px 8px' }}>
                          <strong>Secret Answer:</strong> {claim.secretAnswer}
                        </div>
                      )}
                      {claim.status === 'pending' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <button className="niice-btn sm" style={{ background: 'var(--sage-bg)', color: 'var(--sage-ink)' }} onClick={() => onReviewClaim(claim, item, 'approved')}>
                            <Check size={13} /> Approve (+50)
                          </button>
                          <button className="niice-btn sm" onClick={() => onReviewClaim(claim, item, 'rejected')}>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )
            ) : item.type === 'found' ? (
              showClaimForm ? (
                <form onSubmit={handleClaimSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {item.secretQuestion && (
                    <div className="field">
                      <label>Finder&apos;s Secret Question (Anti-Fraud R8)</label>
                      <div style={{ padding: '8px 10px', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', fontSize: '0.88rem' }}>
                        {item.secretQuestion}
                      </div>
                      <input
                        required
                        value={secretAnswer}
                        onChange={(e) => setSecretAnswer(e.target.value)}
                        placeholder="Type the private detail only the owner knows..."
                      />
                    </div>
                  )}
                  <div className="field">
                    <label>Additional Proof of Ownership</label>
                    <textarea
                      required
                      rows={3}
                      value={proofText}
                      onChange={(e) => setProofText(e.target.value)}
                      placeholder="Describe unique marks, contents, or purchase proof..."
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="niice-btn sm" style={{ flex: 1, background: 'var(--dark)', color: 'var(--light)' }} disabled={submitting}>
                      <span>{submitting ? 'Submitting...' : 'Submit Claim'}</span>
                      <span>▸</span>
                    </button>
                    <button type="button" className="niice-btn sm" onClick={() => setShowClaimForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button className="niice-btn full" onClick={() => setShowClaimForm(true)}>
                  <span>Claim This Item (Verify Proof)</span>
                  <span>▸</span>
                </button>
              )
            ) : (
              <div style={{ fontSize: '0.86rem', color: 'var(--muted-light)' }}>
                Lost-item report. Leave a sighting note below if you spotted it on campus.
              </div>
            )}
          </div>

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
                style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--stroke-dark)', background: '#fff', fontSize: '0.88rem', outline: 'none' }}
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
