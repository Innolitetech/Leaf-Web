/**
 * Border Trail — CSS port of Motion-Primitives' BorderTrail (motion.dev offset-path
 * animation), restyled for Leaf. A soft champagne light travels around the
 * border of its positioned parent. Put it inside any element with position:relative
 * and a border-radius; it inherits the radius.
 */
export default function BorderTrail({ size = 90, duration = 7, color = 'gold', width = 1, delay = 0, className = '' }) {
  return (
    <span
      className={`border-trail border-trail--${color} ${className}`}
      style={{ '--bt-size': `${size}px`, '--bt-dur': `${duration}s`, '--bt-w': `${width}px`, '--bt-delay': `${delay}s` }}
      aria-hidden="true"
    >
      <span className="border-trail__light" />
    </span>
  )
}
