import { Volume2 } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        {/* Brand */}
        <div className="app-footer-brand">
          <div className="app-footer-icon">
            <Volume2 size={16} strokeWidth={2.4} />
          </div>

          <div>
            <p className="app-footer-name">VoiceFlow</p>
            <p className="app-footer-tagline">Text to Speech</p>
          </div>
        </div>

        {/* Copyright */}
        <p className="app-footer-copyright">
          &copy; {currentYear} VoiceFlow. All rights reserved.
        </p>

        <nav className="app-footer-links" aria-label="Legal navigation">
          <Link to="/privacy" className="app-footer-link">
            Privacy Policy
          </Link>
          <Link to="/terms" className="app-footer-link">
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
