import './HomePage.css'

export default function HomePage({ navigate }) {
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-content">
          <span className="hero-eyebrow">Nigerian University GPA &amp; CGPA Calculator</span>
          <h1 id="hero-heading" className="hero-title">
            Understand your academic performance.<br />
            Track your journey, one grade at a time.
          </h1>
          <p className="hero-description">
            Calculate semester GPA and cumulative CGPA instantly. Optionally save
            your semesters, track carryovers, and plan toward your target CGPA &mdash;
            all in your browser, no account required.
          </p>
          <div className="hero-actions">
            <button
              className="btn btn-primary btn-lg btn-full"
              onClick={() => navigate('/quick-calculate')}
            >
              Quick Calculate
            </button>
            <button
              className="btn btn-outline btn-lg btn-full"
              onClick={() => navigate('/records')}
            >
              My Records
            </button>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <svg viewBox="0 0 420 220" className="hero-chart" role="img" aria-label="Academic progress trend">
            <defs>
              <linearGradient id="gradeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.15" />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <polyline points="40,160 100,130 160,150 220,100 280,80 340,110 400,90" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="40,160 100,130 160,150 220,100 280,80 340,110 400,90" fill="url(#gradeGradient)" stroke="none" opacity="0.12" />
            <circle cx="40" cy="160" r="4" fill="var(--color-primary)" />
            <circle cx="100" cy="130" r="4" fill="var(--color-accent)" />
            <circle cx="160" cy="150" r="4" fill="var(--color-primary)" />
            <circle cx="220" cy="100" r="4" fill="var(--color-accent)" />
            <circle cx="280" cy="80" r="4" fill="var(--color-primary)" />
            <circle cx="340" cy="110" r="4" fill="var(--color-accent)" />
            <circle cx="400" cy="90" r="4" fill="var(--color-primary)" />
          </svg>
          <p className="hero-visual-caption">Your grades, visualized over time.</p>
        </div>
      </section>

      <section className="features" aria-labelledby="features-heading">
        <div className="features-inner">
          <h2 id="features-heading" className="section-title">Built for Nigerian university students</h2>
          <p className="features-intro caption muted">Everything you need to stay on top of your academics.</p>
          <ul className="feature-grid">
            <li className="feature-card card card-hover card-padded">
              <div className="feature-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 18" />
                  <path d="M5 12h14" />
                </svg>
              </div>
              <h3 className="feature-title">Quick GPA &amp; CGPA</h3>
              <p className="feature-description">
                Calculate semester GPA and cumulative CGPA instantly. Add courses,
                enter grades, and see results update live.
              </p>
            </li>
            <li className="feature-card card card-hover card-padded">
              <div className="feature-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <h3 className="feature-title">Academic Records</h3>
              <p className="feature-description">
                Save semesters, track courses and carryovers, and monitor your CGPA
                over time &mdash; all stored in your browser.
              </p>
            </li>
            <li className="feature-card card card-hover card-padded">
              <div className="feature-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <h3 className="feature-title">CGPA Target Prediction</h3>
              <p className="feature-description">
                Set a target CGPA and see the average grade point you need across
                your remaining credit units to reach it.
              </p>
            </li>
            <li className="feature-card card card-hover card-padded">
              <div className="feature-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <polyline points="2 17 12 22 22 17" />
                </svg>
              </div>
              <h3 className="feature-title">What-if Simulator</h3>
              <p className="feature-description">
                Test hypothetical grades in an isolated scenario. See how different
                outcomes affect your CGPA without touching saved records.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="privacy" aria-labelledby="privacy-heading">
        <div className="privacy-inner">
          <div className="privacy-content">
            <h2 id="privacy-heading" className="section-title">Your data stays yours</h2>
            <ul className="privacy-list">
              <li className="privacy-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
                <span>No compulsory registration or account required.</span>
              </li>
              <li className="privacy-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
                <span>Quick calculations are not automatically saved.</span>
              </li>
              <li className="privacy-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
                <span>Explicitly saved records remain in your browser on this device.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
