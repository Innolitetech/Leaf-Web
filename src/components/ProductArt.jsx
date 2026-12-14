import { useId } from 'react'

/**
 * Illustrated product render in Leaf's palette — used until real product
 * photography is uploaded (Dashboard → Products → Image URL).
 */
const TONES = {
  emerald: { body: '#0B4035', cap: '#C9A45C', label: '#F7F3EA', ink: '#062E27', bg: ['#1A5446', '#062E27'] },
  forest: { body: '#062E27', cap: '#E0C98B', label: '#E0C98B', ink: '#031C18', bg: ['#234E42', '#031C18'] },
  sage: { body: '#A9B8A0', cap: '#0B4035', label: '#F7F3EA', ink: '#0B4035', bg: ['#68766A', '#234E42'] },
  gold: { body: '#B88A3E', cap: '#062E27', label: '#F7F3EA', ink: '#062E27', bg: ['#69583A', '#2A2414'] },
  ivory: { body: '#F7F3EA', cap: '#0B4035', label: '#0B4035', ink: '#F7F3EA', bg: ['#2F5F52', '#0B4035'] },
  bronze: { body: '#69583A', cap: '#E0C98B', label: '#F7F3EA', ink: '#3A301E', bg: ['#4D5E52', '#1A2A24'] },
}

function Label({ x, y, w, h, t, name, size }) {
  const words = name.split(' ')
  const mid = Math.ceil(words.length / 2)
  const lines = words.length > 2 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [name]
  const cx = x + w / 2
  const longest = Math.max(...lines.map((l) => l.length))
  const fs = Math.min(10, (w - 14) / (longest * 0.66))
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={t.label} />
      <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} rx="3" fill="none" stroke={t.ink} strokeOpacity="0.25" />
      <text x={cx} y={y + h * 0.3} textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="700" fontSize={Math.min(26, w * 0.2)} letterSpacing="3" fill={t.ink}>LEAF</text>
      <path d={`M${cx - 14} ${y + h * 0.38} H${cx + 14}`} stroke="#C9A45C" strokeWidth="1.5" />
      {lines.map((l, i) => (
        <text key={i} x={cx} y={y + h * 0.53 + i * (fs + 3)} textAnchor="middle" fontFamily="DM Sans, sans-serif" fontWeight="600" fontSize={fs} letterSpacing="0.4" fill={t.ink}>{l.toUpperCase()}</text>
      ))}
      <text x={cx} y={y + h - 12} textAnchor="middle" fontFamily="DM Sans, sans-serif" fontSize="9" letterSpacing="1" fill={t.ink} opacity="0.7">{size}</text>
    </g>
  )
}

export default function ProductArt({ art = {}, name = '', size = '', className = '' }) {
  const t = TONES[art.tone] || TONES.emerald
  const id = useId().replace(/:/g, '')
  const shine = `url(#shine-${id})`
  const shape = art.shape || 'bottle'

  let body
  switch (shape) {
    case 'jar':
      body = (
        <>
          <rect x="110" y="250" width="180" height="170" rx="24" fill={t.body} />
          <rect x="104" y="212" width="192" height="50" rx="12" fill={t.cap} />
          <rect x="104" y="250" width="192" height="6" fill="#000" opacity="0.12" />
          <Label x={128} y={282} w={144} h={118} t={t} name={name} size={size} />
          <rect x="118" y="258" width="20" height="150" rx="10" fill={shine} />
        </>
      )
      break
    case 'tube':
      body = (
        <>
          <path d="M122 96 H278 L262 352 Q200 366 138 352 Z" fill={t.body} />
          <rect x="118" y="88" width="164" height="16" rx="3" fill={t.body} />
          <path d="M122 92 H278" stroke="#000" strokeOpacity="0.18" strokeDasharray="3 4" />
          <rect x="158" y="352" width="84" height="66" rx="10" fill={t.cap} />
          <Label x={150} y={150} w={100} h={150} t={t} name={name} size={size} />
          <path d="M136 110 L150 340" stroke="#fff" strokeOpacity="0.18" strokeWidth="12" strokeLinecap="round" />
        </>
      )
      break
    case 'dropper':
      body = (
        <>
          <ellipse cx="200" cy="140" rx="22" ry="40" fill="#1C1A16" />
          <rect x="172" y="176" width="56" height="34" rx="6" fill={t.cap} />
          <rect x="182" y="206" width="36" height="24" fill={t.body} opacity="0.9" />
          <rect x="146" y="226" width="108" height="194" rx="22" fill={t.body} />
          <Label x={160} y={262} w={80} h={132} t={t} name={name} size={size} />
          <rect x="154" y="236" width="12" height="170" rx="6" fill={shine} />
        </>
      )
      break
    case 'pump':
      body = (
        <>
          <path d="M160 116 H232 Q244 116 246 126 L246 130 H230 V138 H160 Z" fill={t.cap} />
          <rect x="194" y="136" width="12" height="40" fill={t.cap} />
          <rect x="176" y="170" width="48" height="30" rx="6" fill={t.cap} />
          <rect x="140" y="196" width="120" height="224" rx="34" fill={t.body} />
          <Label x={158} y={240} w={84} h={140} t={t} name={name} size={size} />
          <rect x="150" y="212" width="14" height="190" rx="7" fill={shine} />
        </>
      )
      break
    case 'box':
      body = (
        <>
          <path d="M110 190 L150 160 H330 L290 190 Z" fill={t.cap} opacity="0.85" />
          <path d="M290 190 L330 160 V390 L290 420 Z" fill={t.body} opacity="0.7" />
          <rect x="110" y="190" width="180" height="230" fill={t.body} />
          <rect x="190" y="190" width="20" height="230" fill={t.cap} />
          <path d="M190 190 L230 160 H250 L210 190 Z" fill={t.cap} />
          <Label x={128} y={250} w={144} h={110} t={t} name={name} size={size} />
        </>
      )
      break
    default:
      body = (
        <>
          <rect x="172" y="92" width="56" height="54" rx="9" fill={t.cap} />
          <rect x="182" y="142" width="36" height="28" fill={t.body} />
          <path d="M140 210 Q140 168 182 166 H218 Q260 168 260 210 V398 Q260 420 238 420 H162 Q140 420 140 398 Z" fill={t.body} />
          <Label x={156} y={236} w={88} h={150} t={t} name={name} size={size} />
          <rect x="148" y="200" width="13" height="200" rx="6.5" fill={shine} />
        </>
      )
  }

  return (
    <svg className={`product-art ${className}`} viewBox="0 0 400 500" role="img" aria-label={`${name} — illustrated product render`}>
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={t.bg[0]} />
          <stop offset="1" stopColor={t.bg[1]} />
        </radialGradient>
        <linearGradient id={`shine-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#bg-${id})`} />
      <path d="M70 500 V200 A130 130 0 0 1 330 200 V500" fill="none" stroke="#E0C98B" strokeOpacity="0.28" />
      <path d="M318 110 C 360 130 372 180 350 220 C 318 200 300 150 318 110 Z" fill="#A9B8A0" opacity="0.14" />
      <path d="M318 110 C 330 160 340 190 350 220" stroke="#E0C98B" strokeOpacity="0.3" fill="none" />
      <ellipse cx="200" cy="428" rx="118" ry="13" fill="#000" opacity="0.32" />
      {body}
    </svg>
  )
}
