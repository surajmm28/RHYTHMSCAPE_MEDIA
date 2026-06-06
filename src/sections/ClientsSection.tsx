import { useState } from 'react'
import { motion } from 'framer-motion'
import FadeIn from '../components/FadeIn'

const CLIENTS = [
  { name: 'BPL',       logo: 'https://rhythmscape.in/wp-content/uploads/2025/04/BPL_Logo.svg.png' },
  { name: 'Avantra',   logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-005-free-img.png' },
  { name: 'Spar',      logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-001-free-img.png' },
  { name: 'Trends',    logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-004-free-img.png' },
  { name: 'Partner 5', logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-002-free-img.png' },
  { name: 'Partner 6', logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-003-free-img.png' },
  { name: 'Partner 7', logo: 'https://websitedemos.net/marketing-agency-02/wp-content/uploads/sites/725/2020/11/logo-006-free-img.png' },
]

const DOUBLED = [...CLIENTS, ...CLIENTS, ...CLIENTS]

function ClientLogo({ client }: { client: typeof CLIENTS[0] }) {
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      className="flex items-center justify-center flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer relative"
      style={{
        width: 160,
        height: 80,
        background: hovered ? 'rgba(0,71,204,0.08)' : 'var(--bg-elevated)',
        border: hovered ? '1.5px solid rgba(0,71,204,0.45)' : '1px solid var(--border)',
        transition: 'background 0.25s, border-color 0.25s',
      }}
      animate={{
        scale: hovered ? 1.1 : 1,
        y: hovered ? -6 : 0,
        boxShadow: hovered
          ? '0 20px 50px rgba(0,71,204,0.22), 0 0 0 1px rgba(0,71,204,0.35)'
          : '0 2px 8px rgba(0,0,0,0.06)',
      }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      {/* Original colours — no filter applied */}
      <img
        src={client.logo}
        alt={client.name}
        className="object-contain transition-all duration-300"
        style={{
          width: '100%',
          height: '100%',
          padding: '10px 14px',
          filter: hovered ? 'drop-shadow(0 0 6px rgba(0,71,204,0.4))' : 'none',
          transform: hovered ? 'scale(1.08)' : 'scale(1)',
        }}
        loading="lazy"
        onError={e => {
          const target = e.currentTarget
          target.style.display = 'none'
          const text = document.createElement('span')
          text.textContent = client.name
          text.style.cssText =
            'font-weight:700;font-size:15px;color:var(--text-muted);font-family:var(--font-heading);letter-spacing:0.05em;'
          target.parentElement?.appendChild(text)
        }}
      />

      {/* Shine sweep on hover */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0, x: '-100%' }}
          animate={{ opacity: 1, x: '100%' }}
          transition={{ duration: 0.45 }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.12) 50%, transparent 75%)',
          }}
        />
      )}
    </motion.div>
  )
}

export default function ClientsSection() {
  return (
    <section className="py-20 md:py-28 overflow-hidden" style={{ background: 'var(--bg-card)' }}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 mb-12 text-center">
        <FadeIn>
          <span className="text-xs font-bold uppercase tracking-[0.25em] block mb-3" style={{ color: 'var(--blue)', fontFamily: 'var(--font-heading)' }}>
            Our Clients
          </span>
        </FadeIn>
        <FadeIn delay={0.1}>
          <h2 className="font-bold" style={{ fontSize: 'clamp(1.8rem, 4vw, 3.5rem)', color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
            The Brands We <span className="gradient-text">Flow With</span>
          </h2>
        </FadeIn>
      </div>

      <div className="relative py-4">
        {/* Edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, var(--bg-card), transparent)' }} />
        <div className="absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, var(--bg-card), transparent)' }} />

        <motion.div
          className="flex gap-6 items-center"
          animate={{ x: ['0%', '-33.33%'] }}
          transition={{ repeat: Infinity, duration: 22, ease: 'linear' }}
          style={{ width: 'max-content' }}
        >
          {DOUBLED.map((client, i) => (
            <ClientLogo key={`${client.name}-${i}`} client={client} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}
