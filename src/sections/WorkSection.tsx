import { type CSSProperties, useRef, useState } from 'react'
import {
  motion, AnimatePresence,
  useScroll, useTransform, useSpring, useMotionValue,
} from 'framer-motion'
import { Play, X, ExternalLink } from 'lucide-react'

/*
  ANIMATION CONCEPT
  ─────────────────
  Cards start clustered near the grid centre (small offsets, each rotated).
  As the user scrolls they spread outward to their final grid positions.
  On hover: 3-D tilt tracks the mouse + card pops forward.
  Other cards dim while one is hovered.

  Scatter values = vector from each card's final cell to the grid centre
  (scaled to ~70 % so they start "near" centre, not exactly stacked).
*/

const CARDS = [
  // ── Row 1: landscape · landscape · portrait ────────────────────────────────
  {
    col: 'right' as const,
    tag: '03', title: 'Avantra',          subtitle: "Women's Day Campaign",    category: 'Brand Film',
    type: 'mp4' as const,
    src: 'https://rhythmscape.in/wp-content/uploads/2025/06/Avantra-Womens-Day.mp4',
    scatter: { x: 360, y: 130, rotate: 14 },
    range: [0.04, 0.60] as [number, number],
  },
  {
    col: 'right' as const,
    tag: '04', title: 'Spar Hypermarket', subtitle: 'Kitchen Fest · Retail',   category: 'Product Video',
    type: 'mp4' as const,
    src: 'https://rhythmscape.in/wp-content/uploads/2025/06/Spar-Kitchen-Fest.mp4',
    scatter: { x: -120, y: 130, rotate: -9 },
    range: [0.10, 0.66] as [number, number],
  },
  {
    col: 'left' as const,
    tag: '01', title: 'Rhythmscape',      subtitle: 'Showreel 2025',           category: 'Brand Reel',
    type: 'youtube' as const, src: 'QoZTocNt_ZY',
    scatter: { x: -440, y: 130, rotate: -18 },
    range: [0.00, 0.62] as [number, number],
  },

  // ── Row 2: portrait · landscape · landscape ────────────────────────────────
  {
    col: 'left' as const,
    tag: '02', title: 'Short Story',      subtitle: 'Social Short Film',       category: 'Short Film',
    type: 'youtube' as const, src: '2wQ8n3-_JMM',
    scatter: { x: 520, y: -140, rotate: 16 },
    range: [0.07, 0.68] as [number, number],
  },
  {
    col: 'right' as const,
    tag: '05', title: 'Trends Footwear',  subtitle: 'CGI · Product Spotlight', category: 'CGI Magic',
    type: 'mp4' as const,
    src: 'https://rhythmscape.in/wp-content/uploads/2025/06/Trends-Footwear-CGi.mp4',
    scatter: { x: 200, y: -140, rotate: 12 },
    range: [0.13, 0.69] as [number, number],
  },
  {
    col: 'right' as const,
    tag: '06', title: 'Visual Documentary', subtitle: 'Cinematic Story',       category: 'Documentary',
    type: 'youtube' as const, src: 'Nz2h_3SwVO0',
    scatter: { x: -280, y: -140, rotate: -14 },
    range: [0.06, 0.64] as [number, number],
  },
]

const ROW1 = CARDS.slice(0, 3)
const ROW2 = CARDS.slice(3, 6)

// ── Modal ─────────────────────────────────────────────────────────────────────
type ModalPayload = { type: 'mp4' | 'youtube'; src: string }

function VideoModal({ p, onClose }: { p: ModalPayload; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10"
      style={{ background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(32px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1,    opacity: 1 }}
        exit   ={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        className="relative w-full max-w-5xl rounded-2xl overflow-hidden bg-black"
        style={{ aspectRatio: '16/9' }}
        onClick={e => e.stopPropagation()}
      >
        {p.type === 'youtube' ? (
          <iframe
            src={`https://www.youtube.com/embed/${p.src}?autoplay=1&rel=0&modestbranding=1`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen title="Project video"
          />
        ) : (
          <video src={p.src} className="w-full h-full object-cover" autoPlay controls playsInline />
        )}
        <motion.button
          onClick={onClose}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
          className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer z-10"
          style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}
        >
          <X size={18} />
        </motion.button>
      </motion.div>
    </motion.div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
type SV = ReturnType<typeof useSpring>

function Card({
  card, smoothProgress, cardHeight, onOpen, hoveredId, onHoverChange,
}: {
  card: typeof CARDS[0]
  smoothProgress: SV
  cardHeight: string
  onOpen: () => void
  hoveredId: string | null
  onHoverChange: (id: string | null) => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)

  // Scroll-driven spread from centre
  const x           = useTransform(smoothProgress, card.range, [card.scatter.x, 0])
  const y           = useTransform(smoothProgress, card.range, [card.scatter.y, 0])
  const rotate      = useTransform(smoothProgress, card.range, [card.scatter.rotate, 0])
  const scrollScale = useTransform(smoothProgress, card.range, [0.80, 1])

  // 3-D tilt (mouse tracking)
  const tiltX  = useMotionValue(0)
  const tiltY  = useMotionValue(0)
  const sTiltX = useSpring(tiltX, { stiffness: 180, damping: 22 })
  const sTiltY = useSpring(tiltY, { stiffness: 180, damping: 22 })

  const isHovered = hoveredId === card.tag
  const isDimmed  = hoveredId !== null && !isHovered

  // YouTube iframe cover for portrait (9:16) cards holding 16:9 video
  const ytStyle: CSSProperties = card.col === 'left'
    ? { position: 'absolute', top: 0, left: '-108%', width: '316%', height: '100%', border: 'none', pointerEvents: 'none' }
    : { position: 'absolute', top: 0, left: 0,       width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }

  return (
    // Outer: carries scroll transforms + dim animation
    <motion.div
      style={{
        width: '100%', height: cardHeight,
        x, y, rotate, scale: scrollScale,
        position: 'relative',
        zIndex: isHovered ? 20 : 1,
      }}
      animate={{ filter: isDimmed ? 'brightness(0.32)' : 'brightness(1)' }}
      transition={{ filter: { duration: 0.4, ease: 'easeOut' } }}
    >
      {/* Inner: 3-D tilt + hover pop */}
      <motion.div
        ref={cardRef}
        className="absolute inset-0 rounded-2xl overflow-hidden cursor-pointer"
        style={{
          rotateX: sTiltX,
          rotateY: sTiltY,
          transformPerspective: 900,
          willChange: 'transform',
        }}
        whileHover={{ scale: 1.07 }}
        transition={{ scale: { type: 'spring', stiffness: 280, damping: 24 } }}
        onMouseMove={(e) => {
          const rect = cardRef.current!.getBoundingClientRect()
          const mx = (e.clientX - rect.left  - rect.width  / 2) / (rect.width  / 2)
          const my = (e.clientY - rect.top   - rect.height / 2) / (rect.height / 2)
          tiltY.set(mx * 14)
          tiltX.set(-my * 9)
        }}
        onMouseLeave={() => {
          tiltX.set(0)
          tiltY.set(0)
          onHoverChange(null)
        }}
        onHoverStart={() => onHoverChange(card.tag)}
        onClick={onOpen}
      >
        {/* ── Media ── */}
        {card.type === 'mp4' ? (
          <video
            src={card.src}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay muted loop playsInline
          />
        ) : (
          <iframe
            src={`https://www.youtube.com/embed/${card.src}?autoplay=1&mute=1&loop=1&controls=0&playlist=${card.src}&rel=0&modestbranding=1&playsinline=1`}
            style={ytStyle}
            allow="autoplay; encrypted-media"
            title={card.title}
          />
        )}

        {/* ── Base gradient ── */}
        <div className="absolute inset-0" style={{
          background: [
            'linear-gradient(to top,  rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 45%, transparent 70%)',
            'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 30%)',
          ].join(', '),
        }} />

        {/* ── Gloss highlight that appears on hover (simulates light catching the tilt) ── */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.16) 0%, transparent 55%)' }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        {/* ── Blue tint on hover ── */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(0,60,200,0.30) 0%, transparent 60%)' }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.35 }}
        />

        {/* ── Play button ── */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.75 }}
          transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }}
        >
          <div style={{
            width: 60, height: 60, borderRadius: '50%',
            background: 'rgba(255,255,255,0.95)',
            boxShadow: '0 0 0 10px rgba(255,255,255,0.10), 0 10px 44px rgba(0,60,200,0.60)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Play size={22} fill="#0047CC" style={{ color: '#0047CC', marginLeft: 3 }} />
          </div>
        </motion.div>

        {/* ── YT badge ── */}
        {card.type === 'youtube' && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-xs font-bold"
            style={{ background: 'rgba(185,0,0,0.88)', fontFamily: 'var(--font-heading)', letterSpacing: '0.04em' }}>
            <ExternalLink size={9} /> YT
          </div>
        )}

        {/* ── Info ── */}
        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
          <span className="block text-xs font-bold uppercase tracking-widest mb-0.5"
            style={{ color: '#7BB8FF', fontFamily: 'var(--font-heading)' }}>
            {card.tag} · {card.category}
          </span>
          <h3 className="font-bold text-white leading-tight"
            style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(0.72rem, 1vw, 0.95rem)' }}>
            {card.title}
          </h3>
          <p className="text-white/55 mt-0.5" style={{ fontSize: 'clamp(0.62rem, 0.8vw, 0.78rem)' }}>
            {card.subtitle}
          </p>
        </div>

      </motion.div>
    </motion.div>
  )
}

// ── Section ───────────────────────────────────────────────────────────────────
export default function WorkSection() {
  const [modal,     setModal]     = useState<ModalPayload | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const zoneRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: zoneRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 75, damping: 30, restDelta: 0.0005 })

  const hdrY      = useTransform(smoothProgress, [0, 0.18], [22, 0])
  const gridScale = useTransform(smoothProgress, [0.72, 1.0], [1, 0.73])

  return (
    <>
      <AnimatePresence>
        {modal && <VideoModal p={modal} onClose={() => setModal(null)} />}
      </AnimatePresence>

      <section id="work" style={{ background: 'var(--bg-card)' }}>
        <div ref={zoneRef} style={{ minHeight: '200vh' }}>
          <div style={{
            position: 'sticky', top: 0, height: '100vh',
            overflow: 'hidden', display: 'flex', flexDirection: 'column',
            alignItems: 'center', background: 'var(--bg-card)',
          }}>

            {/* Header */}
            <motion.div style={{ y: hdrY }} className="w-full px-6 md:px-10 pt-7 pb-3 flex-shrink-0">
              <span className="block text-xs font-bold uppercase tracking-[0.25em] mb-2"
                style={{ color: 'var(--blue)', fontFamily: 'var(--font-heading)' }}>
                Featured Work
              </span>
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-bold tracking-tight"
                  style={{ fontSize: 'clamp(1.4rem, 2.8vw, 2.6rem)', color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
                  High-impact reels.{' '}
                  <span className="gradient-text">Crafted with precision.</span>
                </h2>
                <p className="text-sm flex-shrink-0 pb-1"
                  style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-heading)' }}>
                  {CARDS.length} films
                </p>
              </div>
            </motion.div>

            {/* Grid */}
            <div style={{
              flex: 1, minHeight: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100%', paddingBottom: '1.5vh',
            }}>
              <motion.div style={{
                width: 'min(calc(158vh + 14px), 96vw)',
                display: 'flex', flexDirection: 'column', gap: 14,
                scale: gridScale,
              }}>
                {/* Row 1 */}
                <div style={{ display: 'flex', gap: 14 }}>
                  {ROW1.map(c => (
                    <div key={c.tag} style={c.col === 'left' ? { width: '19.7vh', flexShrink: 0 } : { flex: 1, minWidth: 0 }}>
                      <Card
                        card={c} smoothProgress={smoothProgress} cardHeight="35vh"
                        onOpen={() => setModal({ type: c.type, src: c.src })}
                        hoveredId={hoveredId} onHoverChange={setHoveredId}
                      />
                    </div>
                  ))}
                </div>
                {/* Row 2 */}
                <div style={{ display: 'flex', gap: 14 }}>
                  {ROW2.map(c => (
                    <div key={c.tag} style={c.col === 'left' ? { width: '19.7vh', flexShrink: 0 } : { flex: 1, minWidth: 0 }}>
                      <Card
                        card={c} smoothProgress={smoothProgress} cardHeight="35vh"
                        onOpen={() => setModal({ type: c.type, src: c.src })}
                        hoveredId={hoveredId} onHoverChange={setHoveredId}
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>
    </>
  )
}
