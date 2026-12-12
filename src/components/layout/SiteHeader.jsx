import { useState } from 'react'
import { useTheme } from '../../app/useTheme'

export default function SiteHeader({ navigate, currentPath }) {
  const { theme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = path => currentPath === path

  const themeLabels = {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  }

  return (
    <>
      <header className="site-header" aria-label="Primary navigation">
        <div className="header-inner">
          <div className="brand" onClick={() => navigate('/')} role="button" tabIndex={0} style={{ cursor: 'pointer' }}>
            <div className="brand-mark" aria-hidden="true">GP</div>
            <div>
              <span className="brand-name">GradePoint</span>
              <p className="brand-tagline caption muted">Your academic journey, calculated.</p>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Desktop navigation">
            <a
              href="/quick-calculate"
              onClick={e => {
                e.preventDefault()
                navigate('/quick-calculate')
              }}
              className={`nav-link ${isActive('/quick-calculate') ? 'active' : ''}`}
              aria-current={isActive('/quick-calculate') ? 'page' : undefined}
            >
              Quick Calculate
            </a>
            <a
              href="/records"
              onClick={e => {
                e.preventDefault()
                navigate('/records')
              }}
              className={`nav-link ${isActive('/records') ? 'active' : ''}`}
              aria-current={isActive('/records') ? 'page' : undefined}
            >
              My Records
            </a>
            <a
              href="/predictor"
              onClick={e => {
                e.preventDefault()
                navigate('/predictor')
              }}
              className={`nav-link ${isActive('/predictor') ? 'active' : ''}`}
              aria-current={isActive('/predictor') ? 'page' : undefined}
            >
              CGPA Predictor
            </a>
          </nav>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Switch theme"
            title={`Switch to ${themeLabels[theme]} theme`}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79" />
              </svg>
            )}
          </button>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {mobileOpen ? (
                <line x1="18" y1="6" x2="6" y2="18" />
              ) : (
                <>
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>

      <nav className={`mobile-nav ${mobileOpen ? 'open' : ''}`} id="mobile-nav" aria-label="Mobile navigation">
        <a
          href="/"
          onClick={e => {
            e.preventDefault()
            navigate('/')
            setMobileOpen(false)
          }}
          className={`nav-link ${isActive('/') ? 'active' : ''}`}
          aria-current={isActive('/') ? 'page' : undefined}
        >
          Home
        </a>
        <a
          href="/quick-calculate"
          onClick={e => {
            e.preventDefault()
            navigate('/quick-calculate')
            setMobileOpen(false)
          }}
          className={`nav-link ${isActive('/quick-calculate') ? 'active' : ''}`}
          aria-current={isActive('/quick-calculate') ? 'page' : undefined}
        >
          Quick Calculate
        </a>
        <a
          href="/records"
          onClick={e => {
            e.preventDefault()
            navigate('/records')
            setMobileOpen(false)
          }}
          className={`nav-link ${isActive('/records') ? 'active' : ''}`}
          aria-current={isActive('/records') ? 'page' : undefined}
        >
          My Records
        </a>
        <a
          href="/predictor"
          onClick={e => {
            e.preventDefault()
            navigate('/predictor')
            setMobileOpen(false)
          }}
          className={`nav-link ${isActive('/predictor') ? 'active' : ''}`}
          aria-current={isActive('/predictor') ? 'page' : undefined}
        >
          CGPA Predictor
        </a>
        <button
          className="nav-link btn-ghost"
          onClick={() => {
            toggleTheme()
            setMobileOpen(false)
          }}
        >
          {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </nav>
    </>
  )
}
