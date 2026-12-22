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
import { BrandLogo } from '../ui/BrandLogo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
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

  // Authentic iOS Settings-style vibrant rounded-square icon colors
  const navItems: NavItem[] = [
    { to: '/home', label: 'Home', icon: Home, iconBg: 'bg-gradient-to-br from-[#0A84FF] to-[#38BDF8]' },
    { to: '/explore', label: 'Explore', icon: Compass, iconBg: 'bg-gradient-to-br from-[#0EA5E9] to-[#10B981]' },
    { to: '/communities', label: 'Communities', icon: Hash, iconBg: 'bg-gradient-to-br from-[#5E5CE6] to-[#BF5AF2]' },
    { to: '/friends', label: 'Friends', icon: Users, iconBg: 'bg-gradient-to-br from-[#34C759] to-[#14B8A6]' },
    { to: '/messages', label: 'Messages', icon: MessageCircle, iconBg: 'bg-gradient-to-br from-[#2563EB] to-[#0EA5E9]' },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      iconBg: 'bg-gradient-to-br from-[#FF375F] to-[#FF6482]',
      badge: unreadNotifications,
    },
    { to: '/saved', label: 'Saved', icon: Bookmark, iconBg: 'bg-gradient-to-br from-[#FF9F0A] to-[#FFD60A]' },
    {
      to: user?.username ? `/profile/${user.username}` : '/settings',
      label: 'My Profile',
      icon: UserIcon,
      iconBg: 'bg-gradient-to-br from-[#30B0C7] to-[#2563EB]',
    },
    { to: '/settings', label: 'Settings', icon: Settings, iconBg: 'bg-gradient-to-br from-slate-500 to-slate-700' },
  ];

  if (user?.role === 'moderator' || user?.role === 'admin') {
    navItems.push({
      to: '/moderation',
      label: 'Moderation',
      icon: ShieldAlert,
      iconBg: 'bg-gradient-to-br from-[#FF9F0A] to-[#FF375F]',
    });
  }
  if (user?.role === 'admin') {
    navItems.push({
      to: '/admin',
      label: 'Admin Panel',
      icon: ShieldCheck,
      iconBg: 'bg-gradient-to-br from-[#10B981] to-[#0284C7]',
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
    <div className="min-h-screen flex flex-col ios-ambient-bg">
      {/* Frosted iOS Top Bar */}
      <header className="sticky top-0 z-40 glass border-b border-white/60 dark:border-white/[0.08]">
        <div className="max-w-[1400px] mx-auto h-16 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-full bg-white/60 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/10 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/home" className="flex items-center gap-2.5 group">
              <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
              <div className="hidden sm:block leading-tight">
                <p className="font-display font-bold tracking-tight text-[15px] group-hover:text-sky-500 transition-colors">
                  NITH Commons
                </p>
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  ● Verified Campus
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
                placeholder="Search usernames, interests, or posts..."
                className="input-field pl-10 py-2 rounded-full text-xs"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              onClick={() => (onOpenCreatePost ? onOpenCreatePost() : navigate('/create-post'))}
              className="btn-primary py-2 px-4 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Post</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-white/70 dark:bg-white/[0.07] hover:bg-white dark:hover:bg-white/15 border border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-200 transition-all active:scale-95"
              aria-label="Toggle theme"
              title="Switch light/dark theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-600" />}
            </button>

            <Link
              to="/notifications"
              className="relative p-2.5 rounded-full bg-white/70 dark:bg-white/[0.07] hover:bg-white dark:hover:bg-white/15 border border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-200 transition-all active:scale-95"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#FF375F] text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              to={user?.username ? `/profile/${user.username}` : '/settings'}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/60 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/10 border border-slate-200/60 dark:border-white/10 transition-all"
            >
              <Avatar
                name={user?.displayName || user?.username || 'N'}
                src={user?.avatar}
                size="sm"
                isOnline={connected}
              />
              <span className="hidden md:inline text-xs font-semibold font-mono max-w-[100px] truncate">
                @{user?.username}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Glass Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full glass border-r border-white/60 dark:border-white/10 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6 px-1">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="font-display font-bold text-base">NITH Commons</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-2.5 py-2 rounded-2xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white/90 dark:bg-white/[0.12] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/[0.06]'
                    }`
                  }
                >
                  <span className={`ios-icon ${item.iconBg}`}>
                    <item.icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FF375F] text-white font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
            <button
              onClick={handleLogout}
              className="mt-4 flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-semibold text-[#FF375F] hover:bg-[#FF375F]/10 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-4 py-5 pb-28 lg:pb-8 flex gap-6">
        {/* Left Sidebar (Desktop) — iOS Liquid Glass Card */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-20 h-[calc(100vh-6rem)]">
          <div className="card p-3 flex flex-col h-full">
            <nav className="space-y-1 flex-1 overflow-y-auto pr-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 px-2.5 py-2 rounded-2xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#2563EB]/15 via-[#0EA5E9]/12 to-[#10B981]/10 dark:from-white/[0.14] dark:to-white/[0.08] text-slate-900 dark:text-white shadow-sm ring-1 ring-sky-500/20 dark:ring-white/15'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <span className={`ios-icon ${item.iconBg} group-hover:scale-105 transition-transform`}>
                    <item.icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FF375F] text-white font-bold shadow-sm">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 mt-2 border-t border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 px-2.5 mb-2">
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      connected ? 'bg-[#34C759] shadow-[0_0_8px_#34C759]' : 'bg-[#FF9F0A] animate-pulse'
                    }`}
                  />
                  {connected ? 'Live connected' : 'Reconnecting...'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-2.5 py-2 rounded-2xl text-sm font-medium text-slate-500 hover:text-[#FF375F] hover:bg-[#FF375F]/10 transition-colors"
              >
                <LogOut className="w-4 h-4 ml-1" />
                Log out
              </button>
            </div>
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

      {/* Floating iOS Liquid Glass Pill Tab Bar (Mobile) */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-full glass border border-white/80 dark:border-white/[0.14] px-2 py-2 flex items-center justify-around shadow-[0_14px_40px_rgba(0,0,0,0.22)]">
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
              `relative flex flex-col items-center gap-0.5 px-3.5 py-1.5 rounded-full text-[10px] font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#10B981] text-white shadow-[0_4px_14px_rgba(14,165,233,0.45)]'
                  : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-[#FF375F] ring-2 ring-white dark:ring-[#080C17]" />
            ) : null}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
