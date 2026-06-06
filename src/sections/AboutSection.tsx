import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Award, Users, Calendar, MapPin } from 'lucide-react'
import FadeIn from '../components/FadeIn'

const STATS = [
  { icon: Calendar, value: '10+', label: 'Years crafting stories' },
  { icon: Award, value: '50+', label: 'Brand partnerships' },
  { icon: Users, value: '200+', label: 'Projects delivered' },
  { icon: MapPin, value: 'BLR', label: 'Based in Bangalore' },
]

// Cinematic bokeh circles
function CinematicBg() {
  const circles = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    size: 30 + Math.random() * 100,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 5,
    duration: 6 + Math.random() * 8,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* Film strip top */}
      <svg className="absolute top-0 left-0 w-full opacity-[0.035]" height="60" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <rect width="1440" height="60" fill="none" stroke="#0047CC" strokeWidth="2" />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 72 + 8} y="8" width="44" height="44" rx="2" fill="#0047CC" />
        ))}
      </svg>

      {/* Film strip bottom */}
      <svg className="absolute bottom-0 left-0 w-full opacity-[0.035]" height="60" viewBox="0 0 1440 60" preserveAspectRatio="none">
        <rect width="1440" height="60" fill="none" stroke="#0047CC" strokeWidth="2" />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 72 + 8} y="8" width="44" height="44" rx="2" fill="#0047CC" />
        ))}
      </svg>

      {/* Bokeh circles */}
      {circles.map(c => (
        <motion.div
          key={c.id}
          className="absolute rounded-full"
          style={{
            width: c.size,
            height: c.size,
            left: `${c.x}%`,
            top: `${c.y}%`,
            background: 'radial-gradient(circle, rgba(0,71,204,0.5) 0%, transparent 70%)',
            filter: `blur(${c.size * 0.35}px)`,
            opacity: 0.06,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.04, 0.09, 0.04],
            scale: [1, 1.2, 1],
          }}
          transition={{
            repeat: Infinity,
            duration: c.duration,
            delay: c.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Lens flare diagonal */}
      <motion.div
        className="absolute"
        style={{
          width: 2,
          height: '70%',
          top: '15%',
          left: '55%',
          background: 'linear-gradient(to bottom, transparent, rgba(0,71,204,0.12), transparent)',
          transform: 'rotate(20deg)',
          filter: 'blur(3px)',
        }}
        animate={{ opacity: [0, 0.6, 0], x: [0, 30, 0] }}
        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
      />

      {/* Aperture ring */}
      <motion.div
        className="absolute"
        style={{
          width: 280,
          height: 280,
          top: '30%',
          right: '5%',
          border: '1px solid rgba(0,71,204,0.08)',
          borderRadius: '50%',
        }}
        animate={{ rotate: 360, scale: [1, 1.05, 1] }}
        transition={{ rotate: { repeat: Infinity, duration: 25, ease: 'linear' }, scale: { repeat: Infinity, duration: 6, ease: 'easeInOut' } }}
      />
      <motion.div
        className="absolute"
        style={{
          width: 180,
          height: 180,
          top: 'calc(30% + 50px)',
          right: 'calc(5% + 50px)',
          border: '1px solid rgba(0,71,204,0.06)',
          borderRadius: '50%',
        }}
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
      />
    </div>
  )
}

export default function AboutSection() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x1 = useTransform(scrollYProgress, [0, 1], ['-6%', '0%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['6%', '0%'])

  return (
    <section
      id="about"
      ref={ref}
      className="py-24 md:py-32 px-6 md:px-10 lg:px-16 relative overflow-hidden"
      style={{ background: 'var(--bg)' }}
    >
      <CinematicBg />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left */}
          <motion.div style={{ x: x1 }}>
            <FadeIn>
              <span className="text-xs font-bold uppercase tracking-[0.25em] block mb-4" style={{ color: 'var(--blue)', fontFamily: 'var(--font-heading)' }}>
                Our Story
              </span>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="font-bold leading-tight tracking-tight mb-6" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
                Many minds. <span className="gradient-text">One rhythm.</span>
              </h2>
            </FadeIn>
            <FadeIn delay={0.15}>
              <p className="text-base md:text-lg leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                Founded in 2014, we're a team of filmmakers, editors, and visual storytellers committed to thoughtful, well-crafted content.
              </p>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Led by award-winning director{' '}
                <span style={{ color: 'var(--text)', fontWeight: 600 }}>Tejas Mavinkurve</span>,
                we bring years of experience across brand films, documentaries, and CGI —
                from first draft to final frame.
              </p>
            </FadeIn>
          </motion.div>

          {/* Right — stats */}
          <motion.div style={{ x: x2 }} className="grid grid-cols-2 gap-4 md:gap-5">
            {STATS.map((stat, i) => {
              const Icon = stat.icon
              return (
                <FadeIn key={stat.label} delay={0.1 + i * 0.08} y={20}>
                  <motion.div
                    className="rounded-2xl p-6 flex flex-col gap-3 noise-card"
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                    whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(0,71,204,0.2)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon size={22} style={{ color: '#3399FF' }} />
                    <div className="text-3xl md:text-4xl font-bold" style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
                      {stat.value}
                    </div>
                    <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
                  </motion.div>
                </FadeIn>
              )
            })}
          </motion.div>
        </div>

        {/* Quote block */}
        <FadeIn delay={0.25} className="mt-20 md:mt-28">
          <div
            className="rounded-3xl p-10 md:p-14 text-center relative overflow-hidden noise-card"
            style={{ background: 'linear-gradient(135deg, rgba(0,71,204,0.1) 0%, rgba(0,71,204,0.04) 100%)', border: '1px solid rgba(0,71,204,0.2)' }}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12" style={{ background: 'linear-gradient(to bottom, transparent, var(--blue))' }} />
            <blockquote className="text-2xl md:text-4xl font-bold leading-tight tracking-tight" style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
              "We're a crew of frame-chasing cinematographers, beat-driven editors, and{' '}
              <span className="gradient-text">story-first creators.</span>"
            </blockquote>
            <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
              — Tejas Mavinkurve, Founder &amp; Director
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
