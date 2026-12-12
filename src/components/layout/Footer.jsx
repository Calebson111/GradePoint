const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="brand-mark" aria-hidden="true">GP</div>
          <div>
            <div className="footer-name">GradePoint</div>
          </div>
        </div>
        <p className="footer-copy caption muted">&copy; {CURRENT_YEAR} GradePoint.</p>
      </div>
    </footer>
  );
}
