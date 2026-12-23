import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Compass,
  Hash,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sun,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar } from '../ui';
import { AmbientMotionBg } from '../ui/AmbientMotionBg';
import { BrandLogo } from '../ui/BrandLogo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: string | number }>;
  tint: string;
  badge?: number;
}

export function AppLayout({
  children,
  rightSidebar,
  onOpenCreatePost,
  fullWidth = false,
}: {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
  onOpenCreatePost?: () => void;
  fullWidth?: boolean;
}) {
  const { user, logout } = useAuth();
  const { unreadNotifications, connected } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Subtle, semi-transparent tinted glass icons (balanced cool + warm palette — real, never loud)
  const navItems: NavItem[] = [
    { to: '/home', label: 'Home', icon: Home, tint: 'bg-sky-500/[0.11] text-sky-600 dark:text-sky-400' },
    { to: '/explore', label: 'Explore', icon: Compass, tint: 'bg-teal-500/[0.11] text-teal-600 dark:text-teal-400' },
    { to: '/communities', label: 'Rooms & Pools', icon: Hash, tint: 'bg-slate-500/[0.11] text-slate-600 dark:text-slate-300' },
    { to: '/friends', label: 'Friends', icon: Users, tint: 'bg-emerald-500/[0.11] text-emerald-600 dark:text-emerald-400' },
    { to: '/messages', label: 'Messages', icon: MessageCircle, tint: 'bg-blue-500/[0.11] text-blue-600 dark:text-blue-400' },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      tint: 'bg-amber-500/[0.13] text-amber-600 dark:text-amber-400',
      badge: unreadNotifications,
    },
    { to: '/saved', label: 'Saved', icon: Bookmark, tint: 'bg-orange-500/[0.11] text-orange-600 dark:text-orange-400' },
    {
      to: user?.username ? `/profile/${user.username}` : '/settings',
      label: 'My Profile',
      icon: UserIcon,
      tint: 'bg-cyan-500/[0.11] text-cyan-700 dark:text-cyan-400',
    },
    { to: '/settings', label: 'Settings', icon: Settings, tint: 'bg-stone-500/[0.11] text-stone-600 dark:text-stone-400' },
  ];

  if (user?.role === 'moderator' || user?.role === 'admin') {
    navItems.push({
      to: '/moderation',
      label: 'Moderation',
      icon: ShieldAlert,
      tint: 'bg-rose-500/[0.11] text-rose-600 dark:text-rose-400',
    });
  }
  if (user?.role === 'admin') {
    navItems.push({
      to: '/admin',
      label: 'Admin Panel',
      icon: ShieldCheck,
      tint: 'bg-emerald-500/[0.12] text-emerald-700 dark:text-emerald-400',
    });
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/explore?q=${encodeURIComponent(q)}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F7F6F3] dark:bg-[#0B0D11]">
      <AmbientMotionBg subtle />
      {/* Distinct Frosted Gradient Navbar */}
      <header className="sticky top-0 z-40 navbar-surface">
        <div className="max-w-[1360px] mx-auto h-15 py-2.5 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <Link to="/home" className="flex items-center gap-2.5 group">
              <BrandLogo size="sm" />
              <span className="hidden sm:inline font-display font-semibold tracking-tight text-[15px]">
                NIT Commons
              </span>
            </Link>
          </div>

          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" strokeWidth={1.8} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search usernames, interests, posts..."
                className="input-field pl-10 py-2 rounded-full text-xs bg-[#F1EFEA]/80 dark:bg-white/[0.05] border-transparent focus:bg-white dark:focus:bg-[#13161D]"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              onClick={() => (onOpenCreatePost ? onOpenCreatePost() : navigate('/create-post'))}
              className="btn-primary py-1.5 px-3.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span className="hidden sm:inline">Post</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300/90" strokeWidth={1.8} />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" strokeWidth={1.8} />
              )}
            </button>

            <Link
              to="/notifications"
              className="relative p-2 rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" strokeWidth={1.8} />
              {unreadNotifications > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              to={user?.username ? `/profile/${user.username}` : '/settings'}
              className="flex items-center gap-2 pl-1 pr-2 py-0.5 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
            >
              <Avatar
                name={user?.displayName || user?.username || 'N'}
                src={user?.avatar}
                size="sm"
                isOnline={connected}
              />
              <span className="hidden md:inline text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[100px] truncate">
                @{user?.username}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Glass Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full glass border-r border-[#E7E5DF] dark:border-white/10 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6 px-1">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="font-display font-semibold text-base">NIT Commons</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EFEDE8] dark:bg-white/[0.1] text-[#14161A] dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                    }`
                  }
                >
                  <span className={`ios-icon ${item.tint}`}>
                    <item.icon className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-semibold">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
            <button
              onClick={handleLogout}
              className="mt-4 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.8} /> Log out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-3 sm:px-4 py-6 pb-28 lg:pb-10 flex gap-7">
        {/* Minimal Left Sidebar (Desktop) — Calm, airy, transparent tinted icons */}
        <aside className="hidden lg:flex flex-col w-56 shrink-0 sticky top-20 h-[calc(100vh-6rem)]">
          <nav className="space-y-1 flex-1 overflow-y-auto pr-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-2.5 py-2 rounded-xl text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-white/90 dark:bg-white/[0.09] text-[#14161A] dark:text-white font-semibold border border-[#E7E5DF] dark:border-white/[0.1] shadow-[0_1px_4px_rgba(0,0,0,0.04)]'
                      : 'text-slate-600 dark:text-slate-400 font-medium border border-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.05] hover:text-[#14161A] dark:hover:text-white'
                  }`
                }
              >
                <span className={`ios-icon ${item.tint} opacity-85 group-hover:opacity-100`}>
                  <item.icon className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-semibold">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 mt-2 border-t border-[#E7E5DF]/80 dark:border-white/[0.07]">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-3 mb-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  connected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                }`}
              />
              {connected ? 'Connected' : 'Reconnecting...'}
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/[0.08] transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
              Log out
            </button>
          </div>
        </aside>

        {/* Center Main Column */}
        <main className={`flex-1 min-w-0 ${fullWidth ? '' : 'max-w-2xl mx-auto lg:mx-0'}`}>
          {children}
        </main>

        {/* Right Sidebar */}
        {rightSidebar && (
          <aside className="hidden xl:block w-80 shrink-0 space-y-5 sticky top-20 h-fit">
            {rightSidebar}
          </aside>
        )}
      </div>

      {/* Subtle Translucent Mobile Pill Tab Bar */}
      <nav className="lg:hidden fixed bottom-3 left-4 right-4 z-40 rounded-full glass border border-[#E7E5DF] dark:border-white/[0.12] px-2 py-1.5 flex items-center justify-around shadow-[0_10px_30px_rgba(0,0,0,0.14)]">
        {[
          { to: '/home', icon: Home, label: 'Home' },
          { to: '/explore', icon: Compass, label: 'Explore' },
          { to: '/friends', icon: Users, label: 'Friends' },
          { to: '/messages', icon: MessageCircle, label: 'Chat' },
          { to: '/notifications', icon: Bell, label: 'Alerts', badge: unreadNotifications },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-full text-[10px] font-medium transition-all ${
                isActive
                  ? 'bg-[#14161A]/10 dark:bg-white/[0.14] text-[#14161A] dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <item.icon className="w-4 h-4" strokeWidth={1.8} />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-rose-500" />
            ) : null}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
