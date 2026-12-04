import { useState } from 'react'
import { rsvpInvitation } from '../api.js'
import { useModalClose } from '../hooks/useModalClose.js'
import './Modal.css'
import './RsvpModal.css'

export default function RsvpModal({ inv, reminder, onClose, onDone }) {
  const bound = inv.max_guests - (inv.released || 0)
  const [count, setCount] = useState(inv.attendees || bound)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useModalClose(onClose)

  const send = async (attendees) => {
    setBusy(true)
    setError('')
    try {
      onDone(await rsvpInvitation(inv.token, attendees))
      onClose()
    } catch {
      setError('No se pudo enviar tu respuesta. Inténtalo de nuevo.')
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rsvp-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h3 id="rsvp-modal-title" className="modal-title">
          {reminder ? 'Aún no has confirmado' : 'Confirma tu asistencia'}
        </h3>
        {reminder && (
          <p className="rsvp-reminder">
            Nos encantaría contar contigo — confírmala cuando quieras.
          </p>
        )}
        <p className="rsvp-passes">
          Tienes <strong>{bound}</strong>{' '}
          {bound === 1 ? 'pase' : 'pases'}
        </p>
        {bound > 1 && (
          <>
            <label className="rsvp-label" htmlFor="rsvp-count">
              ¿Cuántos asistirán?
            </label>
            <select
              id="rsvp-count"
              className="rsvp-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              disabled={busy}
            >
              {Array.from(
                { length: bound },
                (_, i) => bound - i,
              ).map((n) => (
                <option key={n} value={n}>
                  {n === bound
                    ? `Todos (${n})`
                    : n === 1
                      ? '1 persona'
                      : `${n} personas`}
                </option>
              ))}
            </select>
          </>
        )}
        {inv.confirmed && (
          <p className="rsvp-note">
            {inv.attendees === 0
              ? 'Elegiste: no asistirás.'
              : bound === 1
                ? 'Elegiste: sí asistirás.'
                : `Elegiste: asistirán ${inv.attendees}.`}{' '}
            {bound <= 0
              ? 'Esta invitación está cerrada.'
              : 'Puedes cambiar tu respuesta.'}
          </p>
        )}
        {error && <p className="rsvp-error">{error}</p>}
        {bound > 0 && (
          <button
            type="button"
            className="rsvp-accept"
            onClick={() => send(count)}
            disabled={busy}
          >
            {busy ? 'Enviando…' : 'Aceptar invitación'}
          </button>
        )}
        <button
          type="button"
          className="rsvp-decline"
          onClick={() => send(0)}
          disabled={busy}
        >
          No podré asistir
        </button>
      </div>
    </div>
  )
}
