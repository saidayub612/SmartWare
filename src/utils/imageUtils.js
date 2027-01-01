/**
 * Client-side image compression, fallback placeholder, and smart item matching.
 */

export const FALLBACK_ITEM_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#f1f5f9"/>
      <rect x="330" y="185" width="140" height="100" fill="none" stroke="#94a3b8" stroke-width="4"/>
      <circle cx="370" cy="220" r="10" fill="#94a3b8"/>
      <polyline points="340,275 385,235 415,260 440,240 460,275" fill="none" stroke="#94a3b8" stroke-width="4"/>
      <text x="400" y="325" text-anchor="middle" font-family="monospace" font-size="14" fill="#64748b">IMAGE UNAVAILABLE · UKH LAF</text>
    </svg>`,
  );

/**
 * Resize and compress an uploaded image File into a Firestore-safe JPEG data URL.
 * Shrinks multi-megabyte phone photos to ~50-90 KB (well under Firestore's 1 MB doc cap).
 */
export function compressImageFile(file, maxDimension = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({ dataUrl, kb, width, height });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'lost', 'found', 'item',
  'ukh', 'campus', 'floor', 'room', 'left', 'after', 'inside', 'small',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

/**
 * Find active opposite-type (lost <-> found) campus items that likely match.
 */
export function findPossibleMatches(targetItem, allItems, limit = 3) {
  if (!targetItem || targetItem.status === 'reunited') return [];
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';
  const targetTokens = new Set(tokenize(`${targetItem.title} ${targetItem.description}`));

  return allItems
    .filter((it) => it.id !== targetItem.id && it.type === oppositeType && it.status !== 'reunited')
    .map((candidate) => {
      let score = 0;
      const reasons = [];

      if (candidate.category === targetItem.category) {
        score += 40;
        reasons.push('Same category');
      }
      if (candidate.location === targetItem.location) {
        score += 35;
        reasons.push('Same building');
      }

      const candidateTokens = tokenize(`${candidate.title} ${candidate.description}`);
      const shared = [...new Set(candidateTokens.filter((w) => targetTokens.has(w)))];
      if (shared.length > 0) {
        score += Math.min(shared.length * 15, 45);
        reasons.push(`Matches "${shared.slice(0, 2).join(', ')}"`);
      }

      return { item: candidate, score, reasons };
    })
    .filter((m) => m.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
