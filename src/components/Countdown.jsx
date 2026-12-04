import { useEffect, useState } from 'react'
import Reveal from './Reveal.jsx'
import './Countdown.css'

const TODAY_MS = 19 * 36e5
const PARTY_MS = 6 * 36e5

export default function Countdown({ target }) {
  const [remaining, setRemaining] = useState(
    () => new Date(target).getTime() - Date.now(),
  )

  useEffect(() => {
    const id = setInterval(
      () => setRemaining(new Date(target).getTime() - Date.now()),
      1000,
    )
    return () => clearInterval(id)
  }, [target])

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
