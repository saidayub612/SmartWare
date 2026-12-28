import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { CAMPUS_BUILDINGS, ITEM_CATEGORIES } from '../services/firestoreService';
import { compressImageFile } from '../utils/imageUtils';

export default function ReportDrawer({ isOpen, onClose, onSubmit }) {
  const [type, setType] = useState('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [location, setLocation] = useState(CAMPUS_BUILDINGS[0]);
  const [description, setDescription] = useState('');
  const [secretQuestion, setSecretQuestion] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoInfo, setPhotoInfo] = useState('');
  const [hidePhoto, setHidePhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isValuableNoPhoto = hidePhoto || category === 'Gold & Valuables';

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const { dataUrl, kb, width, height } = await compressImageFile(file);
      setPhoto(dataUrl);
      setPhotoInfo(`Compressed to ${kb} KB (${width}×${height})`);
    } catch (err) {
      setError(err.message || 'Could not process image.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !description.trim()) {
      setError('Please enter both a title and description.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        type,
        title,
        category,
        location,
        description,
        photo: isValuableNoPhoto ? '' : photo,
        hidePhoto: isValuableNoPhoto,
        secretQuestion: type === 'found' ? secretQuestion : '',
        secretAnswer: type === 'found' ? secretAnswer : '',
      });
      setTitle('');
      setDescription('');
      setSecretQuestion('');
      setSecretAnswer('');
      setPhoto('');
      setHidePhoto(false);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save report to Firestore.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="drawer-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <div className="eyebrow" style={{ color: 'var(--muted-light)' }}>[ NEW FIRESTORE REPORT ]</div>
            <strong style={{ fontSize: '1.15rem', fontWeight: 500 }}>Report Lost or Found Item</strong>
          </div>
          <button className="niice-btn sm" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <form className="drawer-body" onSubmit={handleSubmit}>
          {error && <div className="banner error" style={{ margin: 0 }}>{error}</div>}

          <div className="form-grid-2">
            <button
              type="button"
              className="niice-btn sm full"
              style={type === 'lost' ? { background: 'var(--coral-bg)', color: 'var(--coral-ink)', borderColor: 'var(--coral-ink)' } : undefined}
              onClick={() => setType('lost')}
            >
              <span>I Lost an Item</span>
              <span>▸</span>
            </button>
            <button
              type="button"
              className="niice-btn sm full"
              style={type === 'found' ? { background: 'var(--slate-bg)', color: 'var(--slate-ink)', borderColor: 'var(--slate-ink)' } : undefined}
              onClick={() => setType('found')}
            >
              <span>I Found an Item</span>
              <span>▸</span>
            </button>
          </div>

          <div className="field">
            <label>Item Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Silver MacBook Pro 14 Charger"
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Campus Building</label>
              <select value={location} onChange={(e) => setLocation(e.target.value)}>
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe color, brand, stickers, or exact room..."
            />
          </div>

          {type === 'found' && (
            <div className="surface-box" style={{ background: 'var(--lilac-bg)', borderColor: 'var(--lilac-ink)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="eyebrow" style={{ color: 'var(--lilac-ink)' }}>[ ANTI-FRAUD SECRET QUESTION — R8 ]</div>
              <div className="field">
                <label style={{ color: 'var(--lilac-ink)' }}>Question only the owner can answer</label>
                <input
                  value={secretQuestion}
                  onChange={(e) => setSecretQuestion(e.target.value)}
                  placeholder="e.g. What sticker or engraving is on the back?"
                />
              </div>
              <div className="field">
                <label style={{ color: 'var(--lilac-ink)' }}>Private Expected Answer</label>
                <input
                  value={secretAnswer}
                  onChange={(e) => setSecretAnswer(e.target.value)}
                  placeholder="e.g. Blue UKH sticker"
                />
              </div>
            </div>
          )}

          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isValuableNoPhoto}
                disabled={category === 'Gold & Valuables'}
                onChange={(e) => {
                  setHidePhoto(e.target.checked);
                  if (e.target.checked) setPhoto('');
                }}
              />
              <span>High-Value Privacy — Withhold Photo (Owner Must Describe)</span>
            </label>
          </div>

          {isValuableNoPhoto ? (
            <div className="surface-box" style={{ background: 'var(--sand-bg)', borderColor: 'var(--sand-ink)', color: 'var(--sand-ink)', fontSize: '0.84rem' }}>
              <div className="eyebrow" style={{ color: 'var(--sand-ink)', marginBottom: 4 }}>[ PHOTO WITHHELD — HIGH-VALUE ITEM ]</div>
              No public image will be shown. Anyone claiming this item must accurately describe its appearance and unique details.
            </div>
          ) : (
            <div className="field">
              <label>Item Photo (Optional)</label>
              <label className="niice-btn sm full" style={{ justifyContent: 'flex-start' }}>
                <Upload size={14} />
                {photo ? `Photo ready — ${photoInfo || 'click to replace'}` : 'Upload image (auto-compressed for Firestore)...'}
                <input type="file" accept="image/*" hidden onChange={handleFileChange} />
              </label>
              {photo && (
                <img
                  src={photo}
                  alt="Preview"
                  style={{ width: '100%', height: 150, objectFit: 'cover', border: '1px solid var(--stroke-dark)', marginTop: 6 }}
                />
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10 }}>
            <button
              type="submit"
              className="niice-btn full"
              style={{ background: 'var(--dark)', color: 'var(--light)', borderColor: 'var(--dark)' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Publishing to Firestore...' : 'Publish & Mint #UKH-LAF Tag'}</span>
              <span>▸</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
