import { useEffect, useRef, useState } from 'react'
import { leafy } from '../data/site.js'
import { waLink } from '../lib/orderUtils.js'

export function LeafyMascot({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="leafy-mascot">
      <path d="M32 4C50 10 58 26 52 42c-4 11-13 17-20 18-7-1-16-7-20-18C6 26 14 10 32 4Z" fill="#0B4035" stroke="#C9A45C" strokeWidth="2" />
      <path d="M32 8v50M32 22l-9-7M32 22l9-7M32 34l-11-7M32 34l11-7" stroke="#E0C98B" strokeWidth="1.4" strokeLinecap="round" opacity=".65" />
      <ellipse cx="32" cy="37" rx="13" ry="11" fill="#F7F3EA" />
      <circle cx="27" cy="36" r="2" fill="#031C18" className="leafy-eye" />
      <circle cx="37" cy="36" r="2" fill="#031C18" className="leafy-eye" />
      <path d="M28 41q4 3.5 8 0" stroke="#031C18" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="23.5" cy="40" r="1.8" fill="#E0C98B" opacity=".7" />
      <circle cx="40.5" cy="40" r="1.8" fill="#E0C98B" opacity=".7" />
    </svg>
  )
}

const answer = (q) => {
  const t = q.toLowerCase()
  const map = {
    'explore salon services': 'service',
    'hair treatments': 'keratin',
    'bridal & groom makeup': 'bridal',
    'shop & orders': 'order',
    'muhurtham dates': 'muhurtham',
    'contact leaf': 'contact',
  }
  const probe = map[t] || t
  return (leafy.responses.find((r) => r.keys.some((k) => probe.includes(k))) || { reply: leafy.fallback }).reply
}

export default function Leafy() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([{ from: 'leafy', text: leafy.welcome }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const log = useRef(null)
  const wa = waLink('Hello Leaf — I would like to make an enquiry.')

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const ask = (q) => {
    if (!q.trim()) return
    setMsgs((m) => [...m, { from: 'me', text: q }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { from: 'leafy', text: answer(q) }])
    }, 650)
  }

  return (
    <div className={`leafy ${open ? 'is-open' : ''}`}>
      {open && (
        <section className="leafy__panel" role="dialog" aria-label="Chat with Leafy" data-lenis-prevent>
          <header className="leafy__head">
            <LeafyMascot size={42} />
            <div>
              <strong>Hello, I’m Leafy!</strong>
              <span>Your Leaf Salon &amp; Academy Assistant</span>
            </div>
            <button className="leafy__close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>
          <div className="leafy__log" ref={log} aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={`bubble bubble--${m.from}`}>{m.text}</p>
            ))}
            {typing && <p className="bubble bubble--leafy bubble--typing"><i /><i /><i /></p>}
          </div>
          <div className="leafy__chips">
            {leafy.quick.map((q) => (
              <button key={q} onClick={() => ask(q)}>{q}</button>
            ))}
          </div>
          <form className="leafy__form" onSubmit={(e) => (e.preventDefault(), ask(input))}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Leafy anything..." aria-label="Message Leafy" />
            <button type="submit" aria-label="Send">→</button>
          </form>
          {wa ? (
            <a className="leafy__wa" href={wa} target="_blank" rel="noreferrer">Continue on WhatsApp ↗</a>
          ) : (
            <p className="leafy__wa leafy__wa--off">WhatsApp contact will be connected once Leaf confirms the number.</p>
          )}
        </section>
      )}
      <button className="leafy__launcher" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close Leafy chat' : 'Need help? Ask Leafy!'} aria-expanded={open}>
        <LeafyMascot />
        <span className="leafy__spark" aria-hidden="true">✦</span>
        {!open && <span className="leafy__tip">Need help? Ask Leafy!</span>}
      </button>
    </div>
  )
}
