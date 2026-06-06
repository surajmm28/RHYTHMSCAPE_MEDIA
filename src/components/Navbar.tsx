import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import ThemeToggle from './ThemeToggle'

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme } = useTheme()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? theme === 'dark'
              ? 'bg-[#08080F]/90 backdrop-blur-xl border-b border-[rgba(0,71,204,0.15)]'
              : 'bg-white/90 backdrop-blur-xl border-b border-[rgba(0,71,204,0.15)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center gap-3 group" aria-label="Rhythmscape Media">
            <img src="/logo.svg" alt="Rhythmscape Media" className="w-10 h-10 md:w-12 md:h-12 rounded-lg" />
            <span
              className="font-heading font-bold text-sm md:text-base uppercase tracking-widest hidden sm:block"
              style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
            >
              Rhythmscape<span style={{ color: 'var(--blue)' }}> Media</span>
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium uppercase tracking-widest transition-colors duration-200 hover:opacity-100"
                style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--blue)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <a
              href="#contact"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium uppercase tracking-widest text-white transition-all duration-200 hover:scale-105 cursor-pointer"
              style={{ background: 'var(--blue)', fontFamily: 'var(--font-heading)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--blue-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--blue)')}
            >
              Start a Project
            </a>
            <button
              className="md:hidden p-2 rounded-lg cursor-pointer"
              style={{ color: 'var(--text)' }}
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 pt-20 px-6 flex flex-col gap-6"
            style={{ background: 'var(--bg)' }}
          >
            {NAV_LINKS.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="text-3xl font-bold uppercase"
                style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </motion.a>
            ))}
            <a
              href="#contact"
              className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-full text-base font-medium uppercase tracking-widest text-white w-fit"
              style={{ background: 'var(--blue)', fontFamily: 'var(--font-heading)' }}
              onClick={() => setMenuOpen(false)}
            >
              Start a Project
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
