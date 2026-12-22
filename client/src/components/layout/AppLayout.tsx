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

  const navItems = [
    { to: '/home', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/communities', label: 'Communities', icon: Hash },
    { to: '/friends', label: 'Friends', icon: Users },
    { to: '/messages', label: 'Messages', icon: MessageCircle },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/saved', label: 'Saved', icon: Bookmark },
    { to: user?.username ? `/profile/${user.username}` : '/settings', label: 'My Profile', icon: UserIcon },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  if (user?.role === 'moderator' || user?.role === 'admin') {
    navItems.push({ to: '/moderation', label: 'Moderation', icon: ShieldAlert });
  }
  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheck });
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
    <div className="min-h-screen flex flex-col dark:aurora-bg">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass border-b border-slate-200/80 dark:border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto h-16 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/home" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C5CFC] via-[#6D4CFF] to-[#22D3EE] flex items-center justify-center text-white font-display font-bold shadow-[0_0_20px_rgba(124,92,252,0.45)] group-hover:scale-105 transition-transform">
                N
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="font-bold tracking-tight text-sm group-hover:text-brand-500 transition-colors">
                  NITH Commons
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Verified Campus
                </p>
              </div>
            </Link>
          </div>

          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search usernames, interests, or discussions..."
                className="input-field pl-10 py-2 rounded-full text-xs"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              onClick={() => (onOpenCreatePost ? onOpenCreatePost() : navigate('/create-post'))}
              className="btn-primary py-2 px-3.5 text-xs rounded-full"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Post</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
              aria-label="Toggle theme"
              title="Switch light/dark theme"
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <Link
              to="/notifications"
              className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              to={user?.username ? `/profile/${user.username}` : '/settings'}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <Avatar
                name={user?.displayName || user?.username || 'N'}
                src={user?.avatar}
                size="sm"
                isOnline={connected}
              />
              <span className="hidden md:inline text-xs font-medium max-w-[100px] truncate">
                @{user?.username}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full bg-white dark:bg-[#0d111a] border-r border-slate-200 dark:border-white/10 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-base">NITH Commons</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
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
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-600/15 text-brand-500 dark:text-brand-400'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`
                  }
                >
                  <item.icon className="w-4.5 h-4.5" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
            <button
              onClick={handleLogout}
              className="mt-4 flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10"
            >
              <LogOut className="w-4.5 h-4.5" /> Log out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-4 py-5 pb-24 lg:pb-8 flex gap-6">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-20 h-[calc(100vh-6rem)]">
          <nav className="space-y-1 flex-1 overflow-y-auto pr-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600/12 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                  }`
                }
              >
                <item.icon className="w-[18px] h-[18px]" />
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-bold">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className="pt-4 mt-2 border-t border-slate-200/80 dark:border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-3 mb-2">
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    connected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                  }`}
                />
                {connected ? 'Live connected' : 'Reconnecting...'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Log out
            </button>
          </div>
        </aside>

        {/* Center Main Column */}
        <main className={`flex-1 min-w-0 ${fullWidth ? '' : 'max-w-3xl mx-auto lg:mx-0'}`}>
          {children}
        </main>

        {/* Right Sidebar */}
        {rightSidebar && (
          <aside className="hidden xl:block w-80 shrink-0 space-y-5 sticky top-20 h-fit">
            {rightSidebar}
          </aside>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-slate-200/80 dark:border-white/[0.06] px-2 py-2 flex items-center justify-around">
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
              `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-medium ${
                isActive ? 'text-brand-500' : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-rose-500" />
            ) : null}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
