import { ThemeProvider } from './contexts/ThemeContext'
import Navbar from './components/Navbar'
import HeroSection from './sections/HeroSection'
import ServicesSection from './sections/ServicesSection'
import WorkSection from './sections/WorkSection'
import AboutSection from './sections/AboutSection'
import ClientsSection from './sections/ClientsSection'
import ContactSection from './sections/ContactSection'
import './App.css'

export default function App() {
  return (
    <ThemeProvider>
      <div style={{ background: 'var(--bg)', color: 'var(--text)', minHeight: '100vh' }}>
        <Navbar />
        <main>
          <HeroSection />
          <ServicesSection />
          <WorkSection />
          <AboutSection />
          <ClientsSection />
          <ContactSection />
        </main>
      </div>
    </ThemeProvider>
  )
}
