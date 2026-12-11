import { useEffect, useState } from 'react';
import { portraitBounds } from './portraitBounds';

// Share a bounded cache across cards, including when a player switches sides.
const cache = new Map<string, Promise<string>>();
function normalizedPortrait(src: string): Promise<string> {
  const existing = cache.get(src);
  if (existing) return existing;
  const pending = new Promise<string>(resolve => {
    const image = new Image();
    // Cross-origin sources need server CORS permission for pixel access.
    image.crossOrigin = 'anonymous';
    image.onerror = () => resolve(src);
    image.onload = () => {
      try {
        const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(src);
        ctx.drawImage(image, 0, 0, width, height);
        const bounds = portraitBounds(ctx.getImageData(0, 0, width, height).data, width, height);
        if (!bounds || (bounds.x === 0 && bounds.y === 0 && bounds.width === width && bounds.height === height)) return resolve(src);
        const cropped = document.createElement('canvas');
        cropped.width = bounds.width; cropped.height = bounds.height;
        const output = cropped.getContext('2d');
        if (!output) return resolve(src);
        output.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
        resolve(cropped.toDataURL('image/png'));
      } catch {
        // Keep the original if the source is protected or canvas access fails.
        resolve(src);
      }
    };
    image.src = src;
  });
  if (cache.size >= 40) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(src, pending);
  return pending;
}

export default function SidePortrait({ src, onError, grayscale = false }: { src: string; onError?: () => void; grayscale?: boolean }) {
  const [result, setResult] = useState<{ source: string; image: string } | null>(null);
  useEffect(() => {
    let active = true;
    void normalizedPortrait(src).then(image => { if (active) setResult({ source: src, image }); });
    return () => { active = false; };
  }, [src]);
  const display = result?.source === src ? result.image : src;
  return <><img className={grayscale ? "z165-photo-color" : undefined} src={display} alt="Avatar" onError={() => { if (display !== src) setResult({ source: src, image: src }); else onError?.(); }} />{grayscale && <img className="z165-photo-gray" src={display} alt="" aria-hidden="true" />}</>;
}
