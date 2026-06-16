import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, LogOut, Menu, X, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = () => api.get('/notifications/unread-count').then(({ data }) => setUnread(data.count)).catch(() => {});
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const getLinks = () => {
    if (!user) return [];
    if (user.role === 'admin') return [
      { to: '/admin', label: 'Dashboard' },
      { to: '/admin/mechanics', label: 'Mechanics' },
      { to: '/admin/bookings', label: 'Bookings' },
      { to: '/blog/manage', label: 'Blog' },
    ];
    if (user.role === 'mechanic') return [
      { to: '/mechanic/dashboard', label: 'My Jobs' },
    ];
    return [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/vehicles', label: 'Vehicles' },
      { to: '/book', label: 'Book Service' },
      { to: '/bookings', label: 'My Bookings' },
      { to: '/blog', label: 'Blog' },
    ];
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#0d0d0d] border-b border-[#222] sticky top-0 z-50 shadow-lg shadow-black/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="h-10 w-10 object-contain" />
            <div className="leading-tight">
              <span className="text-white font-bold text-lg">आयो </span>
              <span className="text-red-600 font-black text-lg tracking-wider">MECHANIC</span>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {!user && (
              <Link to="/blog" className={`px-3 py-2 rounded-lg text-sm font-medium transition ${isActive('/blog') ? 'text-red-500 bg-red-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>Blog</Link>
            )}
            {getLinks().map((l) => (
              <Link key={l.to} to={l.to} className={`px-3 py-2 rounded-lg text-sm font-medium transition ${isActive(l.to) ? 'text-red-500 bg-red-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/notifications" className="relative p-2 text-gray-400 hover:text-white transition">
                  <Bell className="w-5 h-5" />
                  {unread > 0 && <span className="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{unread > 9 ? '9+' : unread}</span>}
                </Link>
                <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300 hidden md:block">{user.name.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-red-500 transition" title="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-400 hover:text-white px-3 py-2 transition">Login</Link>
                <Link to="/register" className="bg-red-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-700 font-medium transition">Get Started</Link>
              </>
            )}
            <button className="md:hidden p-2 text-gray-400" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#111] border-t border-[#222] px-4 py-3 flex flex-col gap-1">
          {!user && <Link to="/blog" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white px-3 py-2 rounded-lg text-sm">Blog</Link>}
          {getLinks().map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white px-3 py-2 rounded-lg text-sm font-medium">{l.label}</Link>
          ))}
        </div>
      )}
    </nav>
  );
}
