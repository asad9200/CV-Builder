import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Layers, LogOut, User, LayoutDashboard, MoonStar, SunMedium, Menu, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useState, useEffect } from 'react';
import { useTheme } from '../context/useTheme';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Close mobile menu on route change without triggering synchronous state updates.
  useEffect(() => {
    if (!mobileOpen && !showDropdown) return;
    window.requestAnimationFrame(() => {
      setMobileOpen(false);
      setShowDropdown(false);
    });
  }, [location.pathname, mobileOpen, showDropdown]);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/templates', label: 'Templates' },
    { to: '/builder', label: 'Builder' },
    ...(isAuthenticated ? [{ to: '/dashboard', label: 'My CVs' }] : []),
  ];

  return (
    <header className="navbar-wrap">
      <div className="navbar-inner app-shell">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="navbar-logo-icon">
            <Layers className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <span className="navbar-logo-text">CV Builder</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="navbar-links">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`navbar-link${location.pathname === to ? ' active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side actions */}
        <div className="navbar-actions">
          <button
            type="button"
            onClick={toggleTheme}
            className="navbar-icon-btn"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <SunMedium className="w-4 h-4" />
            ) : (
              <MoonStar className="w-4 h-4" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="navbar-avatar-btn"
              >
                <div className="navbar-avatar">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="navbar-avatar-name">
                  {user?.name?.split(' ')[0] || 'User'}
                </span>
              </button>

              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div className="navbar-dropdown">
                    <div className="navbar-dropdown-header">
                      <p className="navbar-dropdown-name">{user?.name}</p>
                      <p className="navbar-dropdown-email">{user?.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setShowDropdown(false)}
                      className="navbar-dropdown-item"
                    >
                      <LayoutDashboard className="w-4 h-4" /> My Resumes
                    </Link>
                    <Link
                      to="/builder"
                      onClick={() => setShowDropdown(false)}
                      className="navbar-dropdown-item"
                    >
                      <User className="w-4 h-4" /> New Resume
                    </Link>
                    <button onClick={handleLogout} className="navbar-dropdown-item navbar-dropdown-logout">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="navbar-auth-link">Sign in</Link>
              <Link to="/register" className="navbar-auth-btn">Sign up</Link>
            </div>
          )}

          {/* Hamburger toggle — mobile only */}
          <button
            type="button"
            className="navbar-hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <div className={`navbar-mobile${mobileOpen ? ' open' : ''}`}>
        <nav className="navbar-mobile-links">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`navbar-mobile-link${location.pathname === to ? ' active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        {!isAuthenticated && (
          <div className="navbar-mobile-auth">
            <Link to="/login" className="navbar-mobile-auth-link">Sign in</Link>
            <Link to="/register" className="navbar-mobile-auth-btn">Sign up</Link>
          </div>
        )}
      </div>
    </header>
  );
}
