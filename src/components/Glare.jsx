import GlareHover from './reactbits/GlareHover.jsx'

/** ReactBits GlareHover with Leaf defaults (soft champagne streak). */
export default function Glare({ children, className = '', radius = 'inherit', mode = 'hover', opacity = 0.32, ...rest }) {
  return (
    <GlareHover
      width="100%"
      height="100%"
      borderRadius={radius}
      glareColor="#F3E7C2"
      glareOpacity={opacity}
      glareAngle={-38}
      glareSize={34}
      softness={0.7}
      blendMode="soft-light"
      mode={mode}
      transitionDuration={900}
      className={`glare ${className}`}
      {...rest}
    >
      {children}
    </GlareHover>
  )
}
