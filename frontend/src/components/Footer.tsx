import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="footer-inner app-shell">
        <div className="footer-brand">
          <div className="footer-brand-icon">
            <Layers className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <div>
            <span className="footer-brand-text">CV Builder</span>
            <p className="footer-copy">&copy; {new Date().getFullYear()} All rights reserved.</p>
          </div>
        </div>

        <nav className="footer-links">
          <Link to="/templates" className="footer-link">Templates</Link>
          <Link to="/builder" className="footer-link">Builder</Link>
          <Link to="/login" className="footer-link">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
