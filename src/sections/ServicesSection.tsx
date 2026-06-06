import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Film, BookOpen, Zap, Package, Camera, Sparkles, Globe, Aperture } from 'lucide-react'
import FadeIn from '../components/FadeIn'

const SERVICES = [
  { icon: Film,     title: 'Brand Films',      num: '01', desc: "Cinematic stories that embody your brand's soul. From concept to final frame — crafted with precision.", accent: '#0047CC' },
  { icon: BookOpen, title: 'Documentaries',     num: '02', desc: 'Real stories, thoughtfully captured to inform, inspire, and connect deeply with your audience.',        accent: '#1A5FE0' },
  { icon: Zap,      title: 'Reels & Short-form',num: '03', desc: 'Quick, impactful edits tailored for the swipe-fast world of social media.',                             accent: '#0047CC' },
  { icon: Package,  title: 'Product Videos',    num: '04', desc: 'Clean, striking visuals that let your product speak with undeniable clarity and confidence.',            accent: '#1A5FE0' },
  { icon: Camera,   title: 'Event Aftermovies', num: '05', desc: 'Reliving real moments with energy, emotion, and rhythm — making your events immortal.',                 accent: '#0047CC' },
  { icon: Sparkles, title: 'CGI Magic',          num: '06', desc: 'Photoreal visual effects and 3D animation that defy the limits of reality.',                           accent: '#1A5FE0' },
  { icon: Globe,    title: '360° VR Films',      num: '07', desc: 'Immersive experiences designed to transport audiences entirely into your world.',                       accent: '#0047CC' },
  { icon: Aperture, title: 'Photography',        num: '08', desc: 'Still frames that capture emotion, story, and detail — one perfect shot at a time.',                   accent: '#1A5FE0' },
]

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 })
  const Icon = service.icon

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current!.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    cardRef.current!.style.transform = `perspective(700px) rotateX(${(y - 0.5) * -16}deg) rotateY(${(x - 0.5) * 16}deg) scale(1.03)`
    setMousePos({ x, y })
  }

  const onMouseLeave = () => {
    cardRef.current!.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)'
    setHovered(false)
  }

  return (
    <FadeIn delay={index * 0.06} y={35} className="h-full">
      <div
        ref={cardRef}
        className="relative rounded-2xl overflow-hidden cursor-default select-none h-full flex flex-col"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          transition: 'transform 0.12s ease-out, box-shadow 0.25s ease, border-color 0.25s ease',
          willChange: 'transform',
          transformStyle: 'preserve-3d',
          boxShadow: hovered ? '0 20px 60px rgba(0,71,204,0.2), 0 0 0 1px rgba(0,71,204,0.35)' : 'none',
          borderColor: hovered ? 'rgba(0,71,204,0.4)' : 'var(--border)',
        }}
        onMouseMove={onMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={onMouseLeave}
      >
        {/* Radial spotlight follows cursor */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none z-0"
              style={{
                background: `radial-gradient(circle 200px at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(0,71,204,0.15) 0%, transparent 70%)`,
              }}
            />
          )}
        </AnimatePresence>

        {/* Top border beam on hover */}
        <motion.div
          className="absolute top-0 left-0 h-0.5 rounded-full z-20"
          style={{ background: 'linear-gradient(90deg, transparent, #0047CC, #6699FF, transparent)' }}
          initial={{ width: '0%', opacity: 0 }}
          animate={hovered ? { width: '100%', opacity: 1 } : { width: '0%', opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />

        <div className="relative z-10 p-6 md:p-7 flex flex-col gap-4 flex-1">
          {/* Number */}
          <span
            className="text-xs font-bold tracking-[0.25em] uppercase"
            style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-heading)' }}
          >
            {service.num}
          </span>

          {/* Icon — always visible with brand blue, animates on hover */}
          <motion.div
            className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(0,71,204,0.12)' }}
            animate={hovered ? { rotate: [0, -10, 7, 0], scale: 1.12, background: 'rgba(0,71,204,0.22)' } : { rotate: 0, scale: 1, background: 'rgba(0,71,204,0.12)' }}
            transition={{ duration: 0.5 }}
          >
            <Icon size={30} style={{ color: '#0047CC' }} />
          </motion.div>

          {/* Title with animated underline */}
          <div>
            <h3
              className="text-lg font-semibold mb-1"
              style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
            >
              {service.title}
            </h3>
            <motion.div
              className="h-px rounded-full"
              style={{ background: 'linear-gradient(90deg, #0047CC, transparent)' }}
              initial={{ width: 0 }}
              animate={{ width: hovered ? '75%' : 0 }}
              transition={{ duration: 0.35 }}
            />
          </div>

          {/* Description — always visible */}
          <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--text-muted)' }}>
            {service.desc}
          </p>
        </div>
      </div>
    </FadeIn>
  )
}

export default function ServicesSection() {
  return (
    <section id="services" className="relative py-24 md:py-32 px-6 md:px-10 lg:px-16" style={{ background: 'var(--bg)' }}>
      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(var(--blue) 1px, transparent 1px), linear-gradient(90deg, var(--blue) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <span className="text-xs font-bold uppercase tracking-[0.25em] block mb-4" style={{ color: 'var(--blue)', fontFamily: 'var(--font-heading)' }}>
            What We Create
          </span>
        </FadeIn>
        <FadeIn delay={0.1}>
          <h2 className="font-bold leading-none tracking-tight mb-6" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
            Visuals that <span className="gradient-text">move people.</span>
          </h2>
        </FadeIn>
        <FadeIn delay={0.15}>
          <p className="text-base md:text-lg max-w-xl leading-relaxed mb-16 md:mb-20" style={{ color: 'var(--text-muted)' }}>
            We create visual stories that connect — thoughtfully, creatively, and on time.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
          {SERVICES.map((s, i) => <ServiceCard key={s.title} service={s} index={i} />)}
        </div>
      </div>
    </section>
  )
}
