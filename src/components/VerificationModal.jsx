import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Lock, Check, MessageSquare } from 'lucide-react';
import { getItemSecret } from '../services/firestoreService';

export default function VerificationModal({
  item,
  usersById,
  claims,
  currentUser,
  onClose,
  onSubmitClaim,
  onReviewClaim,
  onOpenChat,
}) {
  const [proofText, setProofText] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [expectedSecret, setExpectedSecret] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwner = Boolean(item && currentUser && item.authorId === currentUser.id);
  const isSecurityAdmin = currentUser?.id === 'user-msnaz';

  useEffect(() => {
    if (!item || !(isOwner || isSecurityAdmin)) {
      setExpectedSecret('');
      return;
    }
    let active = true;
    getItemSecret(item.id)
      .then((secret) => {
        if (active) setExpectedSecret(secret || item.secretAnswer || '');
      })
      .catch(() => {
        if (active) setExpectedSecret(item.secretAnswer || '');
      });
    return () => {
      active = false;
    };
  }, [item, isOwner, isSecurityAdmin]);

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

  const itemClaims = claims.filter((c) => c.itemId === item.id);
  const myClaim = currentUser ? itemClaims.find((c) => c.claimantId === currentUser.id) : null;
  const isPhotoWithheld = !item.photo || item.hidePhoto;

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
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Verify ownership for ${item.title}`}
    >
      <div className="modal-panel verification-modal-panel">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={18} />
            <div>
              <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                [ OWNERSHIP VERIFICATION · #{item.tagID} ]
              </div>
              <strong style={{ fontSize: '1.05rem', fontWeight: 600 }}>{item.title}</strong>
            </div>
          </div>
          <button className="niice-btn sm" onClick={onClose} title="Close">
            <X size={14} />
          </button>
        </div>

        <div className="modal-body">
          {isPhotoWithheld && (
            <div className="surface-box" style={{ background: 'var(--sand-bg)', color: 'var(--sand-ink)', borderColor: 'var(--sand-ink)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Lock size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.86rem', lineHeight: 1.45 }}>
                <strong style={{ display: 'block', marginBottom: 2 }}>High-Value Item — Photo Withheld</strong>
                Describe the exact appearance, design, markings, or unique details so the finder/security can confirm you are the rightful owner.
              </div>
            </div>
          )}

          {item.status === 'reunited' ? (
            <div className="surface-box" style={{ background: 'var(--sage-bg)', color: 'var(--sage-ink)', borderColor: 'var(--sage-ink)' }}>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>This item has been verified and reunited with its owner.</div>
              <button className="niice-btn sm full" onClick={() => onOpenChat(item.id)}>
                <span><MessageSquare size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />Open Handover Chat</span>
                <span>▸</span>
              </button>
            </div>
          ) : isOwner && item.type === 'found' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {expectedSecret && (
                <div className="surface-box" style={{ background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', borderColor: 'var(--lilac-ink)', fontSize: '0.84rem' }}>
                  <strong style={{ display: 'block', marginBottom: 2 }}>Your Private Expected Answer (visible only to you):</strong>
                  {expectedSecret}
                </div>
              )}
              <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>
                [ INCOMING CLAIMS ({itemClaims.length}) ]
              </div>
              {itemClaims.length === 0 ? (
                <div className="surface-box" style={{ fontSize: '0.88rem', color: 'var(--muted-light)' }}>
                  No ownership claims submitted yet. When someone submits proof, you can review and approve or reject it here.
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
                        <div style={{ fontSize: '0.86rem', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', padding: '6px 10px' }}>
                          <strong>Secret Answer:</strong> {claim.secretAnswer}
                        </div>
                      )}
                      {claim.status === 'pending' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <button
                            className="niice-btn sm"
                            style={{ background: 'var(--sage-bg)', color: 'var(--sage-ink)', borderColor: 'var(--sage-ink)' }}
                            onClick={() => onReviewClaim(claim, item, 'approved')}
                          >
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
              )}
            </div>
          ) : item.type === 'found' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {myClaim && (
                <div className="surface-box" style={{ background: 'var(--slate-bg)', color: 'var(--slate-ink)', borderColor: 'var(--slate-ink)', fontSize: '0.86rem' }}>
                  <strong>Your latest claim status:</strong> <span className="mono" style={{ textTransform: 'uppercase' }}>[{myClaim.status}]</span>
                  {myClaim.status === 'pending' && (
                    <div style={{ marginTop: 6 }}>
                      Your proof is waiting for the finder to review. Duplicate submissions are paused until a decision is made.
                    </div>
                  )}
                  {myClaim.status === 'approved' && (
                    <button className="niice-btn sm full" style={{ marginTop: 10 }} onClick={() => onOpenChat(item.id)}>
                      <span>Open Handover Chat</span>
                      <span>▸</span>
                    </button>
                  )}
                </div>
              )}

              {myClaim?.status !== 'pending' && (
                <form onSubmit={handleClaimSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {item.secretQuestion && (
                  <div className="field">
                    <label>Finder&apos;s Secret Question (Anti-Fraud R8)</label>
                    <div style={{ padding: '10px 12px', background: 'var(--lilac-bg)', color: 'var(--lilac-ink)', fontSize: '0.88rem', lineHeight: 1.45 }}>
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
                  <label>Detailed Proof of Ownership</label>
                  <textarea
                    required
                    rows={4}
                    value={proofText}
                    onChange={(e) => setProofText(e.target.value)}
                    placeholder="Describe unique marks, color, contents, engraving, or where you lost it..."
                  />
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="submit"
                    className="niice-btn primary-cta full"
                    disabled={submitting}
                  >
                    <span>{submitting ? 'Submitting Verification...' : 'Submit Ownership Claim'}</span>
                    <span>▸</span>
                  </button>
                </div>
                </form>
              )}
            </div>
          ) : (
            <div className="surface-box" style={{ fontSize: '0.9rem', color: 'var(--muted-light)', lineHeight: 1.55 }}>
              <strong style={{ color: 'var(--dark)', display: 'block', marginBottom: 6 }}>This is a Lost Item report.</strong>
              If you have found this item on campus, use the <strong>Inspect</strong> popup to leave a Campus Sighting note or contact the owner directly via <strong>Friends &amp; Handover Chat</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
