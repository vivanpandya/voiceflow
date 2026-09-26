import { Volume2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface NavbarProps {
  onAboutClick: () => void;
}

function Navbar({ onAboutClick }: NavbarProps) {
  const { pathname } = useLocation();

  return (
    <header className="app-navbar">
      <div className="app-navbar-inner">
        {/* Brand */}
        <Link to="/" className="app-brand" aria-label="VoiceFlow home">
          <div className="app-brand-icon">
            <Volume2 size={20} strokeWidth={2.4} />
          </div>

          <div className="app-brand-content">
            <span className="app-brand-name">
              VoiceFlow
            </span>

            <span className="app-brand-subtitle">
              Text to Speech
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="app-nav" aria-label="Main navigation">
          <Link
            to="/"
            className={`app-nav-link ${
              pathname === "/" ? "app-nav-link-active" : ""
            }`}
          >
            Home
          </Link>

          <button
            type="button"
            className="app-nav-link app-nav-button"
            onClick={onAboutClick}
          >
            About
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
