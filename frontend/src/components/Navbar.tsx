import { Link, useNavigate } from 'react-router-dom';
import { Layers, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <header className="w-full bg-primary border-b border-primary-dark/30 px-6 py-4 flex items-center justify-between shadow-sm relative z-50">
      
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 text-black hover:opacity-80 transition cursor-pointer">
        <div className="bg-white p-1 rounded-md border-b-2 border-slate-300">
           <Layers className="w-6 h-6 text-black" fill="#fff" />
        </div>
        <span className="text-xl font-extrabold tracking-tight">AI CV Builder</span>
      </Link>

      {/* Center Nav Pill */}
      <nav className="absolute left-1/2 -translate-x-1/2 hidden lg:flex items-center bg-white rounded-full p-1.5 shadow-md">
        <Link to="/" className="px-5 py-2 text-sm font-semibold text-slate-700 hover:text-black transition">Home</Link>
        <div className="w-[1px] h-4 bg-slate-200" />
        <Link to="/templates" className="px-5 py-2 text-sm font-semibold text-slate-700 hover:text-black transition">Templates</Link>
        <div className="w-[1px] h-4 bg-slate-200" />
        <Link to="/builder" className="px-5 py-2 text-sm font-semibold text-slate-700 hover:text-black transition">Builder</Link>
        {isAuthenticated && (
          <>
            <div className="w-[1px] h-4 bg-slate-200" />
            <Link to="/dashboard" className="px-5 py-2 text-sm font-semibold text-slate-700 hover:text-black transition flex items-center gap-1">
              <LayoutDashboard className="w-3.5 h-3.5" /> My CVs
            </Link>
          </>
        )}
      </nav>

      {/* Right Side Auth Buttons */}
      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-black/80 rounded-full hover:bg-black transition"
            >
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              {user?.name?.split(' ')[0] || 'User'}
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-[0_20px_40px_-12px_rgba(0,0,0,0.25)] border border-slate-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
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
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition border-t border-slate-100 mt-1"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="px-5 py-2 text-sm font-semibold text-black border border-black/80 rounded-full hover:bg-black/5 transition">
              Sign in
            </Link>
            <Link to="/register" className="px-5 py-2 text-sm font-semibold text-white bg-black rounded-full hover:bg-slate-800 hover:shadow-lg transition">
              Sign up
            </Link>
          </>
        )}
      </div>

    </header>
  );
}
