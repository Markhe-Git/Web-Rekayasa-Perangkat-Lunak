'use client';
import { ICONS } from '@/lib/icons';

/**
 * Komponen ikon terpusat.
 * Merender <img src="/icons/..." /> jika path SVG di `src/lib/icons.js` sudah diisi,
 * atau merender fallback emoji bawaan jika `src` masih kosong.
 */
export default function AppIcon({ name, size = 18, className = '', alt, style }) {
  const entry = ICONS[name];
  if (!entry) return null;

  if (entry.src) {
    return (
      <img
        src={entry.src}
        alt={alt ?? entry.label ?? name}
        width={size}
        height={size}
        className={`app-icon-img ${className}`.trim()}
        style={{ width: size, height: size, ...style }}
      />
    );
  }

  return (
    <span
      className={className || undefined}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, ...style }}
      aria-hidden={alt ? undefined : true}
    >
      {entry.fallback}
    </span>
  );
}
