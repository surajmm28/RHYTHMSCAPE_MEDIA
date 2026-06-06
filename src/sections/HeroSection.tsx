import { useRef, useEffect } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { Play, ChevronDown } from 'lucide-react'

/*
  SCROLL TIMELINE  (zone = 380 vh, sticky = 100 vh, travel = 280 vh)
  ────────────────────────────────────────────────────────────────────
   0 %          — video plays, badge + scroll hint visible, all text hidden
   4 % → 13 %  — "Every Story"  rises in
  17 % → 26 %  — "Has a Rhythm" rises in
  30 % → 39 %  — "We find it."  rises in
  43 % → 52 %  — sub-headline fades in
  49 % → 57 %  — CTAs fade in

  Opacity uses raw scrollYProgress (no spring) so scrolling back up
  immediately hides lines at the same thresholds they appeared.
  Y-position uses smoothP (spring) for the elastic rise-in feel.
*/

export default function HeroSection() {
  const zoneRef  = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const { scrollYProgress } = useScroll({
    target: zoneRef,
    offset: ['start start', 'end end'],
  })

  const smoothP = useSpring(scrollYProgress, { stiffness: 90, damping: 28, restDelta: 0.0005 })

  // Scroll hint — vanishes as soon as the user starts scrolling
  const hintO = useTransform(scrollYProgress, [0, 0.04], [1, 0])

  // Opacity: raw scrollYProgress — instant response on scroll-up, no lag
  const l1O  = useTransform(scrollYProgress, [0.04, 0.13], [0, 1])
  const l2O  = useTransform(scrollYProgress, [0.17, 0.26], [0, 1])
  const l3O  = useTransform(scrollYProgress, [0.30, 0.39], [0, 1])
  const subO = useTransform(scrollYProgress, [0.43, 0.52], [0, 1])
  const ctaO = useTransform(scrollYProgress, [0.49, 0.57], [0, 1])

  // Y-position: smoothP spring — elastic rise-in feel on scroll-down
  const l1Y  = useTransform(smoothP, [0.04, 0.13], [64, 0])
  const l2Y  = useTransform(smoothP, [0.17, 0.26], [64, 0])
  const l3Y  = useTransform(smoothP, [0.30, 0.39], [64, 0])
  const subY = useTransform(smoothP, [0.43, 0.52], [28, 0])
  const ctaY = useTransform(smoothP, [0.49, 0.57], [18, 0])

  // Force-play video on load (handles strict autoplay policies)
  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    const attempt = () => {
      vid.muted = true
      vid.play().catch(() => {
        const onInteract = () => {
          vid.play().catch(() => {})
          document.removeEventListener('click',  onInteract)
          document.removeEventListener('scroll', onInteract)
        }
        document.addEventListener('click',  onInteract, { once: true })
        document.addEventListener('scroll', onInteract, { once: true })
      })
    }
    attempt()
    vid.addEventListener('canplay', attempt, { once: true })
    return () => vid.removeEventListener('canplay', attempt)
  }, [])

  return (
    <section>
      {/* ── Scroll zone ── */}
      <div ref={zoneRef} style={{ minHeight: '380vh' }}>

        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          overflow: 'hidden', background: '#000',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>

          {/* Showreel video */}
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ opacity: 0.5, zIndex: 1 }}
            src="https://rhythmscape.in/wp-content/uploads/2025/04/Website-Landing-page-Video-Final-2.mp4"
            autoPlay muted loop playsInline
          />

          {/* Gradient veil */}
          <div className="absolute inset-0 pointer-events-none" style={{
            zIndex: 2,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0.22) 60%, rgba(0,0,0,0.72) 100%)',
          }} />

          {/* Blue accent glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{
            zIndex: 2,
            width: 700, height: 700, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,71,204,0.20) 0%, transparent 65%)',
            filter: 'blur(60px)',
          }} />

          {/* ── Content ── */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            style={{ zIndex: 10 }}
          >
            {/* Badge — appears on load, no scroll required */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-widest mb-10 md:mb-14"
              style={{
                background: 'rgba(0,71,204,0.18)',
                border: '1px solid rgba(0,71,204,0.4)',
                color: '#88CCFF',
                fontFamily: 'var(--font-heading)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0047CC] animate-pulse" />
              Est. 2014 · Award-Winning · Bangalore
            </motion.div>

            {/* Three text lines — hidden until scroll triggers them */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(0.3rem, 1vh, 1rem)' }}>

              {/* Line 1 */}
              <motion.div
                initial={{ opacity: 0 }}
                style={{ opacity: l1O, y: l1Y }}
              >
                <p style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.8rem, 4.5vw, 6rem)',
                  fontWeight: 300,
                  color: 'rgba(255,255,255,0.70)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  lineHeight: 1,
                }}>
                  Every Story
                </p>
              </motion.div>

              {/* Line 2 */}
              <motion.div
                initial={{ opacity: 0 }}
                style={{ opacity: l2O, y: l2Y }}
              >
                <p style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(3.5rem, 9.5vw, 13rem)',
                  fontWeight: 900,
                  color: '#ffffff',
                  letterSpacing: '-0.03em',
                  textTransform: 'uppercase',
                  lineHeight: 0.9,
                }}>
                  Has a Rhythm
                </p>
              </motion.div>

              {/* Line 3 */}
              <motion.div
                initial={{ opacity: 0 }}
                style={{ opacity: l3O, y: l3Y }}
              >
                <p className="gradient-text" style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.8rem, 4vw, 5.5rem)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                  letterSpacing: '0.02em',
                  lineHeight: 1,
                }}>
                  We find it.
                </p>
              </motion.div>

            </div>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0 }}
              style={{ opacity: subO, y: subY, color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--font-body)' }}
              className="mt-8 md:mt-10 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
            >
              Visual stories that connect — thoughtfully, creatively, and on time.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0 }}
              style={{ opacity: ctaO, y: ctaY }}
              className="mt-10 md:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <a
                href="#work"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full text-white font-medium text-base transition-all duration-200 hover:scale-105 cursor-pointer glow-blue"
                style={{ background: 'var(--blue)', fontFamily: 'var(--font-heading)' }}
              >
                <Play size={16} fill="white" />
                See Our Work
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-medium text-base transition-all duration-200 hover:scale-105 cursor-pointer"
                style={{
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.08)',
                  fontFamily: 'var(--font-heading)',
                }}
              >
                Start a Project
              </a>
            </motion.div>

          </div>

          {/* Scroll hint — fades out once scrolling begins */}
          <motion.div
            style={{ opacity: hintO, zIndex: 10 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <span className="text-xs uppercase tracking-[0.2em]"
              style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-heading)' }}>
              Scroll
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              <ChevronDown size={18} />
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
