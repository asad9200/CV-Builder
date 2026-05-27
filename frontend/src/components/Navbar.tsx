import { Link, useNavigate } from 'react-router-dom';
import { Layers, LogOut, User, LayoutDashboard, MoonStar, SunMedium } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/70 bg-[rgba(248,250,252,0.82)] backdrop-blur-xl">
      <div className="app-shell flex flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 hover:opacity-90 transition cursor-pointer">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[1.15rem] border border-[rgba(98,112,127,0.14)] bg-white text-[var(--app-accent)] shadow-[0_16px_30px_-24px_rgba(24,34,45,0.38)]">
            <Layers className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-[15px] font-semibold tracking-tight text-slate-900">AI CV Builder</span>
            <span className="block truncate text-xs text-slate-500">Calm, polished resume workspace</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[rgba(98,112,127,0.14)] bg-white/72 px-1.5 py-1 lg:flex">
          <Link to="/" className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">Home</Link>
          <Link to="/templates" className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">Templates</Link>
          <Link to="/builder" className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">Builder</Link>
          {isAuthenticated && (
            <Link to="/dashboard" className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">
              <LayoutDashboard className="w-3.5 h-3.5" /> My CVs
            </Link>
          )}
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="app-glass app-glass-hover flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <SunMedium className="w-4 h-4" /> : <MoonStar className="w-4 h-4" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>

        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="app-glass app-glass-hover flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              {user?.name?.split(' ')[0] || 'User'}
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-[1.25rem] border border-[rgba(98,112,127,0.14)] bg-white py-2 shadow-[0_20px_40px_-18px_rgba(24,34,45,0.2)]">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition"
                  >
                    <LayoutDashboard className="w-4 h-4" /> My Resumes
                  </Link>
                  <Link
                    to="/builder"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition"
                  >
                    <User className="w-4 h-4" /> New Resume
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-3 border-t border-slate-100 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="app-button-secondary rounded-full px-5 py-2 text-sm font-medium transition">
              Sign in
            </Link>
            <Link to="/register" className="app-button-primary rounded-full px-5 py-2 text-sm font-medium transition">
              Sign up
            </Link>
          </>
        )}
        </div>
      </div>
    </header>
  );
}
