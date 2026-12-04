import { useEffect, useState } from 'react'
import { WEDDING } from '../config.js'
import Countdown from '../components/Countdown.jsx'
import DressCodeModal from '../components/DressCodeModal.jsx'
import FloatingControls from '../components/FloatingControls.jsx'
import GiftsModal from '../components/GiftsModal.jsx'
import MusicModal from '../components/MusicModal.jsx'
import Petals from '../components/Petals.jsx'
import PhotoCarousel from '../components/PhotoCarousel.jsx'
import PhotoModal from '../components/PhotoModal.jsx'
import Reveal from '../components/Reveal.jsx'
import RsvpModal from '../components/RsvpModal.jsx'
import ShareAlbum from '../components/ShareAlbum.jsx'
import TipsModal from '../components/TipsModal.jsx'
import bgVideoPortrait from '../assets/videos/video_background_portrait.mp4'
import bgVideoLandscape from '../assets/videos/video_background_landscape.mp4'
import {
  CalendarIcon,
  ClipboardIcon,
  ClockIcon,
  DressIcon,
  GiftIcon,
  PinIcon,
  RingsIcon,
  SuitIcon,
} from '../components/icons.jsx'
import './Invitation.css'

const photoModules = import.meta.glob(
  '../assets/photos/*.{png,jpg,jpeg,webp,avif}',
  { eager: true, query: '?url', import: 'default' },
)
const photos = Object.values(photoModules)

const dateLabel = new Date(WEDDING.dateISO).toLocaleDateString('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateLabelCap = dateLabel.replace(/^./, (c) => c.toUpperCase())

const pad = (n) => String(n).padStart(2, '0')
const gcalFmt = (d) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
const gcalStart = new Date(WEDDING.dateISO)
const gcalEnd = new Date(gcalStart.getTime() + 6 * 3600e3)
const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Boda ${WEDDING.her} & ${WEDDING.him}`)}&dates=${gcalFmt(gcalStart)}/${gcalFmt(gcalEnd)}&details=${encodeURIComponent('¡Nos casamos! Te esperamos.')}&location=${encodeURIComponent(`${WEDDING.reception.place}, ${WEDDING.reception.address}`)}`

function EventCard({
  icon,
  title,
  place,
  date,
  address,
  time,
  btnLabel,
  btnUrl,
  btn2Label,
  btn2Url,
  delay,
}) {
  return (
    <Reveal delay={delay}>
      <article className="info-card">
        <div className="info-icon">{icon}</div>
        <h3 className="info-title">{title}</h3>
        <p className="info-place">{place}</p>
        {date && (
          <p className="info-line">
            <CalendarIcon /> {date}
          </p>
        )}
        <p className="info-line">
          <PinIcon /> {address}
        </p>
        <p className="info-line">
          <ClockIcon /> {time}
        </p>
        <div className="info-btns">
          <a
            className="info-btn"
            href={btnUrl}
            target="_blank"
            rel="noreferrer"
          >
            {btnLabel}
          </a>
          {btn2Url && (
            <a
              className="info-btn info-btn-alt"
              href={btn2Url}
              target="_blank"
              rel="noreferrer"
            >
              {btn2Label}
            </a>
          )}
        </div>
      </article>
    </Reveal>
  )
}

export default function Invitation({ inv, onUpdate }) {
  const [musicOpen, setMusicOpen] = useState(false)
  const [rsvpOpen, setRsvpOpen] = useState(false)
  const [rsvpReminder, setRsvpReminder] = useState(false)
  const [dressOpen, setDressOpen] = useState(false)
  const [tipsOpen, setTipsOpen] = useState(false)
  const [giftsOpen, setGiftsOpen] = useState(false)
  const [photoOpen, setPhotoOpen] = useState(null)
  const [portrait, setPortrait] = useState(
    () => matchMedia('(orientation: portrait)').matches,
  )

  useEffect(() => {
    const mq = matchMedia('(orientation: portrait)')
    const fn = () => setPortrait(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  // Recordatorio de RSVP: pendiente + más de 7 días de creada
  useEffect(() => {
    if (inv.confirmed || !inv.created_at) return
    const age = Date.now() - new Date(inv.created_at).getTime()
    if (age < 7 * 24 * 60 * 60 * 1000) return
    const t = setTimeout(() => {
      setRsvpReminder(true)
      setRsvpOpen(true)
    }, 2000)
    return () => clearTimeout(t)
  }, [inv.confirmed, inv.created_at])

  const heroSrc = portrait ? bgVideoPortrait : bgVideoLandscape

  return (
    <div className="invite">
      <Petals count={16} />

      <header className="hero">
        <video
          key={heroSrc}
          className="hero-video"
          src={heroSrc}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="hero-overlay" />
        <div className="hero-fade" />
        <div className="hero-content">
          <p className="hero-pre">¡Nos casamos!</p>
          <h1 className="hero-names">
            {WEDDING.her} <span>&amp;</span> {WEDDING.him}
          </h1>
          <div className="divider" />
          <p className="hero-date">{dateLabel}</p>
          <div className="divider" />
        </div>
        <p className="hero-scroll" aria-hidden="true">
          Desliza
        </p>
      </header>

      <section className="section">
        <Reveal>
          <h2 className="section-title">Faltan</h2>
        </Reveal>
        <Reveal delay={150}>
          <Countdown target={WEDDING.dateISO} />
        </Reveal>
      </section>

      <section className="section section-alt">
        <Reveal>
          <h2 className="section-title">Cuándo &amp; Dónde</h2>
        </Reveal>
        <div className="cards">
          {/* Card de Ceremonia — oculto temporalmente, se muestra solo Recepción
          <EventCard
            icon={<RingsIcon />}
            title="Ceremonia"
            place={WEDDING.ceremony.place}
            address={WEDDING.ceremony.address}
            time={WEDDING.ceremony.time}
            mapsUrl={WEDDING.ceremony.mapsUrl}
            delay={100}
          />
          */}
          <EventCard
            icon={<RingsIcon />}
            title="Recepción"
            place={WEDDING.reception.place}
            date={dateLabelCap}
            address={WEDDING.reception.address}
            time={WEDDING.reception.time}
            btnLabel="Cómo llegar"
            btnUrl={WEDDING.reception.mapsUrl}
            btn2Label="Agendar"
            btn2Url={gcalUrl}
            delay={250}
          />
        </div>
      </section>

      <section className="section">
        <Reveal>
          <h2 className="section-title">Retratos de nuestro amor</h2>
          <p className="section-subtitle">La clave es disfrutar cada momento</p>
        </Reveal>
        {photos.length > 0 ? (
          <Reveal delay={150}>
            <PhotoCarousel photos={photos} onZoom={setPhotoOpen} />
          </Reveal>
        ) : (
          <Reveal delay={150}>
            <p className="gallery-empty">
              Próximamente compartiremos nuestras fotos aquí
            </p>
          </Reveal>
        )}
      </section>

      <section className="section section-alt">
        <Reveal>
          <h2 className="section-title">Música</h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="music-quote">
            ¿Cuál es la canción que no puede faltar en la lista de reproducción
            de la fiesta?
          </p>
        </Reveal>
        <Reveal delay={300}>
          <button
            type="button"
            className="music-btn"
            onClick={() => setMusicOpen(true)}
          >
            Sugerir canción
          </button>
        </Reveal>
      </section>

      <section className="section">
        <Reveal>
          <h2 className="section-title">Código de vestimenta</h2>
        </Reveal>
        <Reveal delay={150}>
          <div className="dress-icons">
            <div className="info-icon">
              <SuitIcon />
            </div>
            <div className="info-icon">
              <DressIcon />
            </div>
          </div>
          <p className="dress-code">{WEDDING.dressCode.label}</p>
          <p className="dress-hint">{WEDDING.dressCode.hint}</p>
          <button
            type="button"
            className="music-btn"
            onClick={() => setDressOpen(true)}
          >
            Ver más
          </button>
        </Reveal>
      </section>

      <section className="section section-alt">
        <Reveal>
          <h2 className="section-title">Tips y notas</h2>
        </Reveal>
        <Reveal delay={150}>
          <div className="dress-icons">
            <div className="info-icon">
              <ClipboardIcon />
            </div>
          </div>
          <p className="dress-hint">Información adicional a considerar</p>
          <button
            type="button"
            className="music-btn"
            onClick={() => setTipsOpen(true)}
          >
            Ver más
          </button>
        </Reveal>
      </section>

      <section className="section">
        <Reveal>
          <h2 className="section-title">Regalos</h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="gifts-teaser">{WEDDING.gifts.teaser}</p>
          <div className="dress-icons">
            <div className="info-icon gift-icon">
              <GiftIcon />
            </div>
          </div>
          <button
            type="button"
            className="music-btn"
            onClick={() => setGiftsOpen(true)}
          >
            Ver más
          </button>
        </Reveal>
      </section>

      <section className="section section-alt">
        <ShareAlbum />
      </section>

      <section className="section rsvp">
        <Reveal>
          <h2 className="section-title">Confirma tu asistencia</h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="rsvp-text">
            Nos encantaría contar contigo en este día tan especial.
          </p>
        </Reveal>
        <Reveal delay={300}>
          <button
            type="button"
            className="rsvp-btn"
            onClick={() => setRsvpOpen(true)}
          >
            Confirmar asistencia
          </button>
        </Reveal>
        {inv.confirmed && (
          <Reveal delay={400}>
            <p className="rsvp-status">
              {inv.attendees === 0
                ? 'Confirmaste que no asistirás'
                : `Asistencia confirmada para ${inv.attendees} ${inv.attendees === 1 ? 'persona' : 'personas'}`}
            </p>
          </Reveal>
        )}
      </section>

      <FloatingControls />
      {musicOpen && (
        <MusicModal token={inv.token} onClose={() => setMusicOpen(false)} />
      )}
      {rsvpOpen && (
        <RsvpModal
          inv={inv}
          reminder={rsvpReminder}
          onClose={() => {
            setRsvpOpen(false)
            setRsvpReminder(false)
          }}
          onDone={onUpdate}
        />
      )}
      {dressOpen && <DressCodeModal onClose={() => setDressOpen(false)} />}
      {tipsOpen && <TipsModal onClose={() => setTipsOpen(false)} />}
      {giftsOpen && (
        <GiftsModal token={inv.token} onClose={() => setGiftsOpen(false)} />
      )}
      {photoOpen && (
        <PhotoModal src={photoOpen} onClose={() => setPhotoOpen(null)} />
      )}

      <footer className="footer">
        <Reveal>
          <p className="footer-names">
            {WEDDING.her} &amp; {WEDDING.him}
          </p>
          <p className="footer-date">{dateLabel}</p>
        </Reveal>
      </footer>
    </div>
  )
}
