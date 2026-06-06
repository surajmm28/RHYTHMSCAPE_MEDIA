import { motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={toggle}
      className="relative w-14 h-7 rounded-full cursor-pointer transition-colors duration-300 flex items-center px-1"
      style={{
        background: isDark ? 'rgba(0,71,204,0.2)' : 'rgba(0,71,204,0.12)',
        border: '1px solid rgba(0,71,204,0.3)',
      }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="w-5 h-5 rounded-full flex items-center justify-center"
        style={{
          background: 'var(--blue)',
          marginLeft: isDark ? 0 : '28px',
        }}
      >
        {isDark
          ? <Moon size={11} className="text-white" />
          : <Sun size={11} className="text-white" />
        }
      </motion.div>
    </button>
  )
}
