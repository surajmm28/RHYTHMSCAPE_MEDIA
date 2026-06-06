import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Phone, Send, CheckCircle, ArrowRight } from 'lucide-react'
import FadeIn from '../components/FadeIn'

type IconProps = { size?: number; style?: React.CSSProperties; className?: string }
const InstagramIcon = ({ size = 16, style, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style} className={className}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
)
const YoutubeIcon = ({ size = 16, style, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style} className={className}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58a2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
)
const LinkedinIcon = ({ size = 16, style, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style} className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
)

const CONTENT_TYPES = [
  'Advertisement / Commercial', 'CGI / Visual Effects', 'Documentary', 'Short Film',
  'Wedding Film', 'Event Aftermovie', 'Product Video', 'Brand Film',
  'Reel / Social Media', 'Informational Video', '360° VR Film', 'Photography',
]

const BUDGET_OPTIONS = ['< ₹25,000', '₹25,000 – ₹75,000', '₹75,000 – ₹2,00,000', '₹2,00,000 – ₹5,00,000', '₹5,00,000+', 'Let\'s discuss']
const TIMELINE_OPTIONS = ['As soon as possible', 'Within 1 month', '1 – 3 months', '3 – 6 months', '6+ months']
const HOW_OPTIONS = ['Instagram', 'YouTube', 'LinkedIn', 'Google Search', 'Word of mouth', 'Past client referral', 'Other']

interface FormData {
  name: string; email: string; phone: string; company: string
  contentTypes: string[]; projectTitle: string; description: string
  budget: string; timeline: string; location: string; howHeard: string
}

const EMPTY: FormData = {
  name: '', email: '', phone: '', company: '', contentTypes: [],
  projectTitle: '', description: '', budget: '', timeline: '', location: '', howHeard: '',
}

type Status = 'idle' | 'sending' | 'success' | 'error'

export default function ContactSection() {
  const [form, setForm] = useState<FormData>(EMPTY)
  const [status, setStatus] = useState<Status>('idle')

  const toggleType = (t: string) => setForm(f => ({
    ...f,
    contentTypes: f.contentTypes.includes(t)
      ? f.contentTypes.filter(x => x !== t)
      : [...f.contentTypes, t]
  }))

  const inputCls = 'w-full px-4 py-3 rounded-xl text-sm transition-all duration-200 outline-none'
  const inputStyle = {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    fontFamily: 'var(--font-body)',
  }
  const labelCls = 'block text-sm font-medium mb-1.5'
  const labelStyle = { color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.contentTypes.length === 0) { alert('Please select at least one content type.'); return }
    setStatus('sending')
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, submittedAt: new Date().toISOString() }),
      })
      if (!res.ok) throw new Error('Server error')
      setStatus('success')
      setForm(EMPTY)
      setTimeout(() => setStatus('idle'), 6000)
    } catch {
      // Fallback: open mailto with data
      const lines = [
        `Name: ${form.name}`, `Email: ${form.email}`, `Phone: ${form.phone}`,
        `Company: ${form.company}`, `Content Types: ${form.contentTypes.join(', ')}`,
        `Project: ${form.projectTitle}`, `Budget: ${form.budget}`, `Timeline: ${form.timeline}`,
        `Location: ${form.location}`, `How heard: ${form.howHeard}`,
        `\nDescription:\n${form.description}`,
      ].join('\n')
      window.open(`mailto:tejas@rhythmscape.in?subject=${encodeURIComponent('New Enquiry: ' + form.projectTitle)}&body=${encodeURIComponent(lines)}`)
      setStatus('success')
      setTimeout(() => setStatus('idle'), 5000)
    }
  }

  return (
    <section id="contact" className="py-24 md:py-32 px-6 md:px-10 lg:px-16 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(0,71,204,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-14 lg:gap-20">

          {/* Left — info (2 cols) */}
          <div className="lg:col-span-2">
            <FadeIn><span className="text-xs font-bold uppercase tracking-[0.25em] block mb-4" style={{ color: 'var(--blue)', fontFamily: 'var(--font-heading)' }}>Get in Touch</span></FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="font-bold leading-tight tracking-tight mb-5" style={{ fontSize: 'clamp(1.8rem, 4vw, 3.5rem)', color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>
                Let's build <span className="gradient-text">something</span> incredible.
              </h2>
            </FadeIn>
            <FadeIn delay={0.15}>
              <p className="text-base leading-relaxed mb-8" style={{ color: 'var(--text-muted)' }}>
                Fill in the enquiry form and our team will get back to you within 24 hours.
              </p>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="flex flex-col gap-4 mb-8">
                {[
                  { icon: Mail, label: 'tejas@rhythmscape.in', href: 'mailto:tejas@rhythmscape.in' },
                  { icon: Phone, label: '+91 98864 65439', href: 'tel:+919886465439' },
                ].map(item => (
                  <a key={item.label} href={item.href} className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:bg-[#0047CC]" style={{ background: 'rgba(0,71,204,0.12)' }}>
                      <item.icon size={17} style={{ color: '#3399FF' }} />
                    </div>
                    <span className="text-sm transition-colors duration-200 group-hover:text-[#3399FF]" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                    <ArrowRight size={13} style={{ color: 'var(--text-subtle)' }} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>

              <div className="flex gap-3">
                {[
                  { icon: InstagramIcon, href: 'https://instagram.com/rhythmscapemedia', label: 'Instagram' },
                  { icon: YoutubeIcon, href: 'https://youtube.com/@rhythmscapemedia', label: 'YouTube' },
                  { icon: LinkedinIcon, href: 'https://linkedin.com/company/rhythmscape-media', label: 'LinkedIn' },
                ].map(s => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                    style={{ background: 'rgba(0,71,204,0.12)', border: '1px solid var(--border)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#0047CC'; e.currentTarget.style.borderColor = '#0047CC' }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,71,204,0.12)'; e.currentTarget.style.borderColor = 'var(--border)' }}>
                    <s.icon size={15} style={{ color: '#3399FF' }} />
                  </a>
                ))}
              </div>
            </FadeIn>
          </div>

          {/* Right — form (3 cols) */}
          <FadeIn delay={0.1} y={40} className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl p-12 flex flex-col items-center justify-center text-center gap-4 noise-card"
                  style={{ background: 'var(--bg-card)', border: '1px solid rgba(34,197,94,0.3)', minHeight: 300 }}
                >
                  <CheckCircle size={52} style={{ color: '#22c55e' }} />
                  <h3 className="text-2xl font-bold" style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}>Enquiry Received!</h3>
                  <p className="text-base max-w-xs" style={{ color: 'var(--text-muted)' }}>
                    Thank you! Our team will review your submission and reach out within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  className="rounded-3xl p-6 md:p-8 flex flex-col gap-5 noise-card"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                >
                  {/* Row 1 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} style={labelStyle}>Full Name *</label>
                      <input required type="text" placeholder="Your name" value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        className={inputCls} style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    </div>
                    <div>
                      <label className={labelCls} style={labelStyle}>Email Address *</label>
                      <input required type="email" placeholder="you@company.com" value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        className={inputCls} style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} style={labelStyle}>Phone Number *</label>
                      <input required type="tel" placeholder="+91 98765 43210" value={form.phone}
                        onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        className={inputCls} style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    </div>
                    <div>
                      <label className={labelCls} style={labelStyle}>Company / Brand</label>
                      <input type="text" placeholder="Your company" value={form.company}
                        onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                        className={inputCls} style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    </div>
                  </div>

                  {/* Content type multi-select */}
                  <div>
                    <label className={labelCls} style={labelStyle}>Type of Content Required * <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>(select all that apply)</span></label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {CONTENT_TYPES.map(t => {
                        const active = form.contentTypes.includes(t)
                        return (
                          <button
                            key={t} type="button"
                            onClick={() => toggleType(t)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-150"
                            style={{
                              background: active ? '#0047CC' : 'var(--bg-elevated)',
                              color: active ? '#fff' : 'var(--text-muted)',
                              border: active ? '1px solid #0047CC' : '1px solid var(--border)',
                              fontFamily: 'var(--font-heading)',
                              transform: active ? 'scale(1.03)' : 'scale(1)',
                            }}
                          >
                            {t}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Project title */}
                  <div>
                    <label className={labelCls} style={labelStyle}>Project Title *</label>
                    <input required type="text" placeholder="e.g. Diwali Campaign 2025" value={form.projectTitle}
                      onChange={e => setForm(f => ({ ...f, projectTitle: e.target.value }))}
                      className={inputCls} style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = '#0047CC')}
                      onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                  </div>

                  {/* Row 3 — budget / timeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} style={labelStyle}>Budget Range *</label>
                      <select required value={form.budget}
                        onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                        className={inputCls} style={{ ...inputStyle, cursor: 'pointer' }}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')}>
                        <option value="">Select budget</option>
                        {BUDGET_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls} style={labelStyle}>Project Timeline *</label>
                      <select required value={form.timeline}
                        onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))}
                        className={inputCls} style={{ ...inputStyle, cursor: 'pointer' }}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')}>
                        <option value="">Select timeline</option>
                        {TIMELINE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Row 4 — location / how */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} style={labelStyle}>Shoot Location / City</label>
                      <input type="text" placeholder="e.g. Bangalore" value={form.location}
                        onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                        className={inputCls} style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    </div>
                    <div>
                      <label className={labelCls} style={labelStyle}>How did you hear about us?</label>
                      <select value={form.howHeard}
                        onChange={e => setForm(f => ({ ...f, howHeard: e.target.value }))}
                        className={inputCls} style={{ ...inputStyle, cursor: 'pointer' }}
                        onFocus={e => (e.target.style.borderColor = '#0047CC')}
                        onBlur={e => (e.target.style.borderColor = 'var(--border)')}>
                        <option value="">Select one</option>
                        {HOW_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className={labelCls} style={labelStyle}>Project Description *</label>
                    <textarea required rows={4} value={form.description}
                      placeholder="Describe your project — vision, target audience, specific requirements, reference links..."
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      className={`${inputCls} resize-none`} style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = '#0047CC')}
                      onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                  </div>

                  {/* Submit */}
                  <motion.button
                    type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    disabled={status === 'sending'}
                    className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                    style={{ background: status === 'sending' ? 'rgba(0,71,204,0.6)' : '#0047CC', fontFamily: 'var(--font-heading)' }}
                  >
                    {status === 'sending' ? (
                      <><span className="animate-spin inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full" /> Sending…</>
                    ) : (
                      <>Submit Enquiry <Send size={16} /></>
                    )}
                  </motion.button>

                  <p className="text-xs text-center" style={{ color: 'var(--text-subtle)' }}>
                    Your enquiry is saved securely and sent to our team inbox.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </FadeIn>
        </div>

        {/* Footer */}
        <FadeIn delay={0.3}>
          <div className="mt-16 md:mt-20 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-sm" style={{ color: 'var(--text-subtle)' }}>© 2025 Rhythmscape Media. All rights reserved.</p>
            <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Established 2014 · Bangalore, India</p>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
