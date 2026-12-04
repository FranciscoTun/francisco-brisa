import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import Reveal from './Reveal.jsx'
import './Countdown.css'

const TODAY_MS = 19 * 36e5
const PARTY_MS = 6 * 36e5
const FIREWORK_COLORS = ['#b98a3e', '#e3c47f', '#faf5ea', '#fffdf8']

function fireworks(live) {
  const base = { colors: FIREWORK_COLORS, disableForReducedMotion: true }
  if (!live) {
    confetti({
      ...base,
      particleCount: 70,
      spread: 90,
      startVelocity: 45,
      origin: { y: 0.55 },
    })
    return
  }
  const end = Date.now() + 3500
  const frame = () => {
    confetti({
      ...base,
      particleCount: 3,
      angle: 60,
      spread: 55,
      startVelocity: 60,
      origin: { x: 0, y: 0.75 },
    })
    confetti({
      ...base,
      particleCount: 3,
      angle: 120,
      spread: 55,
      startVelocity: 60,
      origin: { x: 1, y: 0.75 },
    })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
  ;[0, 700, 1500, 2400].forEach((t) =>
    setTimeout(
      () =>
        confetti({
          ...base,
          particleCount: 100,
          spread: 100,
          startVelocity: 42,
          origin: { x: 0.25 + 0.5 * Math.random(), y: 0.3 + 0.25 * Math.random() },
        }),
      t,
    ),
  )
}

export default function Countdown({ target }) {
  const [remaining, setRemaining] = useState(
    () => new Date(target).getTime() - Date.now(),
  )
  const firedRef = useRef(false)

  useEffect(() => {
    const id = setInterval(
      () => setRemaining(new Date(target).getTime() - Date.now()),
      1000,
    )
    return () => clearInterval(id)
  }, [target])

  useEffect(() => {
    if (firedRef.current || remaining > 0 || -remaining >= PARTY_MS) return
    firedRef.current = true
    fireworks(-remaining < 10000)
  }, [remaining])

  const elapsed = remaining <= 0
  const partyOver = elapsed && -remaining >= PARTY_MS
  const ms = Math.abs(remaining)
  const units = [
    ['Días', Math.floor(ms / 864e5)],
    ['Horas', Math.floor(ms / 36e5) % 24],
    ['Min', Math.floor(ms / 6e4) % 60],
    ['Seg', Math.floor(ms / 1e3) % 60],
  ]

  const body =
    elapsed && !partyOver ? (
      <p className="cd-big">¡Empezó la fiesta!</p>
    ) : (
      <div className="countdown-wrap">
        {elapsed ? (
          <p className="cd-big">¡Ya somos esposos!</p>
        ) : (
          remaining < TODAY_MS && <p className="cd-today">¡Es hoy!</p>
        )}
        <div className="countdown">
          {units.map(([label, value], i) => (
            <div className="cd-box" key={label} style={{ '--i': i }}>
              <span className="cd-num">{String(value).padStart(2, '0')}</span>
              <span className="cd-label">{label}</span>
            </div>
          ))}
        </div>
      </div>
    )

  return (
    <>
      {!elapsed && (
        <Reveal>
          <h2 className="section-title">Faltan</h2>
        </Reveal>
      )}
      <Reveal delay={150}>{body}</Reveal>
    </>
  )
}
