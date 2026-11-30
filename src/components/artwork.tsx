import type { CSSProperties } from 'react';
import type { HomebrewItem } from '../lib/types';

/**
 * Original generated artwork. Each item's mark is drawn from a hash of its id,
 * so every card has a distinct, stable piece of geometry without shipping any
 * third-party art. Colours come from the item's hue, warmed toward the
 * interface's blue-violet range.
 */

function hashOf(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const PATTERNS = ['orbit', 'prism', 'current', 'lattice'] as const;
type Pattern = (typeof PATTERNS)[number];

function patternFor(seed: number): Pattern {
  return PATTERNS[seed % PATTERNS.length];
}

interface ArtworkProps {
  item: HomebrewItem;
  /** Larger marks for the detail screen and hero. */
  variant?: 'card' | 'hero';
  className?: string;
}

export function ItemArtwork({ item, variant = 'card', className }: ArtworkProps) {
  const seed = hashOf(item.id);
  const pattern = patternFor(seed);
  const hue = item.hue;
  const hueB = (hue + 42 + (seed % 30)) % 360;
  const tilt = (seed % 40) - 20;
  const uid = `art-${item.id}`;
  const hero = variant === 'hero';

  const style: CSSProperties = {
    background: `linear-gradient(148deg, hsl(${hue} 46% 18%), hsl(${hueB} 52% 8%) 72%)`,
  };

  return (
    <div className={className ? `artwork ${className}` : 'artwork'} style={style} aria-hidden="true">
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <linearGradient id={`${uid}-glow`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={`hsl(${hue} 88% 74%)`} stopOpacity="0.85" />
            <stop offset="55%" stopColor={`hsl(${hueB} 80% 62%)`} stopOpacity="0.5" />
            <stop offset="100%" stopColor={`hsl(${hueB} 70% 44%)`} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-line`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.66" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={`hsl(${hue} 90% 68%)`} stopOpacity="0.42" />
            <stop offset="100%" stopColor={`hsl(${hue} 90% 60%)`} stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="200" cy="126" rx="168" ry="122" fill={`url(#${uid}-halo)`} />

        <g
          transform={`translate(200 130) rotate(${tilt})`}
          fill="none"
          stroke={`url(#${uid}-line)`}
          strokeWidth={hero ? 1.6 : 1.4}
        >
          {pattern === 'orbit' && (
            <>
              <ellipse rx="96" ry="38" />
              <ellipse rx="66" ry="66" opacity="0.7" transform="rotate(38)" />
              <ellipse rx="38" ry="96" opacity="0.45" transform="rotate(-24)" />
              <circle r={hero ? 9 : 7} fill={`url(#${uid}-glow)`} stroke="none" cx="82" cy="-14" />
              <circle r="4.5" fill="#ffffff" fillOpacity="0.8" stroke="none" cy="-66" />
            </>
          )}
          {pattern === 'prism' && (
            <>
              <path d="M0-84 74 46H-74Z" />
              <path d="M0-84v130" opacity="0.5" />
              <path d="M-43-14H43" opacity="0.6" />
              <path d="M0 46 -37-22 37-22Z" fill={`url(#${uid}-glow)`} fillOpacity="0.35" stroke="none" />
            </>
          )}
          {pattern === 'current' && (
            <>
              <path d="M-104 0C-78-46-52-46-26 0S26 46 52 0 78-46 104 0" />
              <path d="M-104 34C-78-12-52-12-26 34S26 80 52 34 78-12 104 34" opacity="0.42" />
              <path d="M-104-34C-78-80-52-80-26-34S26 12 52-34 78-80 104-34" opacity="0.24" />
            </>
          )}
          {pattern === 'lattice' && (
            <>
              <path d="M-72-72h50v50h-50zM22-72h50v50h-50zM-72 22h50v50h-50z" />
              <path d="M22 22h50v50h-50z" fill={`url(#${uid}-glow)`} fillOpacity="0.4" stroke="none" />
              <path d="M-97-97v194h194v-194z" opacity="0.25" />
            </>
          )}
        </g>

        {/* A quiet horizon line so the mark sits in space rather than floating. */}
        <path d="M0 214h400" stroke="#ffffff" strokeOpacity="0.08" />
      </svg>
    </div>
  );
}

export function ItemMonogram({ item }: { item: HomebrewItem }) {
  const initials = item.title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  const style: CSSProperties = {
    background: `linear-gradient(150deg, hsl(${item.hue} 62% 32%), hsl(${(item.hue + 40) % 360} 58% 18%))`,
  };
  return (
    <span className="monogram" style={style} aria-hidden="true">
      {initials}
    </span>
  );
}
