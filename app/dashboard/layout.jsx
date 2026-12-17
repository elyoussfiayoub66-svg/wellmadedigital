'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  LayoutDashboard,
  Users,
  User,
  CreditCard,
  Receipt,
  Settings,
  LogOut,
  Calendar,
  CheckSquare,
  FolderGit2,
  Search,
  PieChart,
  MessageSquare,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  Menu,
  Calculator,
  LayoutTemplate,
  BarChart,
  Activity,
  Star,
  GitBranch,
  X,
  FileSignature,
  Mail,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import NotificationsDropdown from '@/components/NotificationsDropdown';

function NavTooltip({ label, children }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState(0);
  const ref = useRef(null);

  const handleEnter = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setPos(rect.top + rect.height / 2);
    }
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className="fixed left-[78px] z-[999] pointer-events-none"
          style={{ top: pos, transform: 'translateY(-50%)' }}
        >
          <div className="bg-[#1A1A1F] border border-[#F7F5F0]/15 text-[#F7F5F0] text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
            {label}
          </div>
        </div>
      )}
    </div>
  );
}

const topNavGroup = {
  label: 'Project',
  items: [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Insights', href: '/dashboard/insights', icon: BarChart },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'Calendar', href: '/dashboard/calendar', icon: Calendar },
    { name: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
  ],
};

const branchNavGroups = [
  {
    label: 'Acquisition & Ops',
    items: [
      { name: 'Leads', href: '/dashboard/leads', icon: Users },
      { name: 'Prospects', href: '/dashboard/prospects', icon: Search },
      { name: 'Email Marketing', href: '/dashboard/email-marketing', icon: Mail },
      { name: 'Workflows', href: '/dashboard/workflows', icon: FolderGit2 },
      { name: 'Automations', href: '/dashboard/automations', icon: MessageSquare },
      { name: 'Projects', href: '/dashboard/projects', icon: FolderGit2 },
    ],
  },
  {
    label: 'Finance & Clients',
    items: [
      { name: 'Clients', href: '/dashboard/clients', icon: Users },
      { name: 'Contracts', href: '/dashboard/contracts', icon: FileSignature },
      { name: 'Invoices', href: '/dashboard/invoices', icon: Receipt },
      { name: 'Payments', href: '/dashboard/payments', icon: CreditCard },
      { name: 'Expenses', href: '/dashboard/expenses', icon: PieChart },
      { name: 'Team', href: '/dashboard/team', icon: Users },
    ],
  },
  {
    label: 'Platform Services',
    items: [
      { name: 'Landing Pages', href: '/dashboard/landing-pages', icon: LayoutTemplate },
      { name: 'LP Analytics', href: '/dashboard/lp-analytics', icon: TrendingUp },
      { name: 'Case Studies', href: '/dashboard/case-studies', icon: TrendingUp },
      { name: 'Pixel Config', href: '/dashboard/pixels', icon: Activity },
      { name: 'Calculator', href: '/dashboard/pricing-calculator', icon: Calculator },
      { name: 'Profile', href: '/dashboard/profile', icon: User },
      { name: 'Settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [navSearch, setNavSearch] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
      }
    };
    checkUser();
  }, [router]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!user) return;

    let subscription;
    const setupUnread = async () => {
      const supabase = createClient();

      const { data: members } = await supabase
        .from('project_members')
        .select('project_id')
        .eq('user_id', user.id);

      if (members && members.length > 0) {
        const projectIds = members.map((m) => m.project_id);
        const { count, error } = await supabase
          .from('project_messages')
          .select('*', { count: 'exact', head: true })
          .in('project_id', projectIds)
          .neq('sender_id', user.id)
          .gt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

        if (!error && count !== null) {
          setUnreadCount(count);
        }
      }

      subscription = supabase
        .channel('chat_unread')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'project_messages' },
          (payload) => {
            if (payload.new.sender_id !== user.id) {
              setUnreadCount((prev) => prev + 1);
            }
          }
        )
        .subscribe();
    };

    setupUnread();

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [user]);

  const displayUnread = pathname === '/dashboard/chat' ? 0 : unreadCount;

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const allItems = [
    ...topNavGroup.items,
    ...branchNavGroups.flatMap((g) => g.items),
  ];
  const currentItem =
    allItems.find((item) => item.href === pathname) ||
    allItems.find((item) => item.href !== '/dashboard' && pathname.startsWith(item.href));
  const currentTitle = currentItem?.name || 'Overview';

  const query = navSearch.trim().toLowerCase();
  const filteredTopItems = topNavGroup.items.filter((i) =>
    i.name.toLowerCase().includes(query)
  );
  const filteredBranchGroups = branchNavGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => i.name.toLowerCase().includes(query)),
    }))
    .filter((g) => g.items.length > 0);

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0B0B0D]">
        <div className="w-5 h-5 rounded-full border-2 border-[#2A2A2B] border-t-[#C2496B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0B0B0D] overflow-hidden text-[#F7F5F0]">
      {/* ── Full-Width Top Header Bar (Exact Reference Image 2 Layout) ──────── */}
      <header className="h-14 sm:h-16 bg-[#0B0B0D] px-3 sm:px-5 flex items-center justify-between shrink-0 z-30">
        {/* Left: Brand Mark / Account Pill / Workspace Pill */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl text-[#F7F5F0]/70 hover:text-[#F7F5F0] hover:bg-[#18181D] transition-colors md:hidden"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Rounded-square dark logo badge */}
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-xl bg-[#16161B] border border-[#F7F5F0]/10 flex items-center justify-center p-1.5 shrink-0 hover:border-[#C2496B]/50 transition-colors"
          >
            <img
              src="/assets/logo.png?v=2"
              alt="Wellmade Digital"
              className="w-full h-full object-contain"
            />
          </Link>

          <span className="text-[#F7F5F0]/20 text-sm font-light hidden sm:inline">/</span>

          {/* Account Pill (cansaas@gmail.com [Free] v style) */}
          <Link
            href="/dashboard/profile"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151519] border border-[#F7F5F0]/[0.08] hover:border-[#F7F5F0]/20 transition-colors text-xs max-w-[230px]"
          >
            <User className="w-3.5 h-3.5 text-[#F7F5F0]/55 shrink-0" />
            <span className="truncate font-medium text-[#F7F5F0]/90">{user.email}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#F7F5F0]/10 text-[10px] font-semibold text-[#C8A464] shrink-0">
              Admin
            </span>
            <ChevronDown className="w-3 h-3 text-[#F7F5F0]/45 shrink-0" />
          </Link>

          <span className="text-[#F7F5F0]/20 text-sm font-light hidden sm:inline">/</span>

          {/* Current Page / Workspace Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151519] border border-[#F7F5F0]/[0.08] text-xs font-medium text-[#F7F5F0] truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] shrink-0" />
            <span className="truncate">{currentTitle}</span>
          </div>
        </div>

        {/* Right: Compute/Status Pill + Notifications + Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151519] border border-[#F7F5F0]/[0.08] text-[11px] font-medium text-[#F7F5F0]/75">
            <span className="text-[#F7F5F0]/45">Compute</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Primary</span>
          </div>

          {user && <NotificationsDropdown userId={user.id} />}

          <Link
            href="/dashboard/profile"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C2496B] to-[#9B2F4E] text-[#F7F5F0] flex items-center justify-center font-bold text-xs shrink-0 border border-[#F7F5F0]/20 hover:opacity-90 transition-opacity"
            title={user.email}
          >
            {user.email?.charAt(0).toUpperCase()}
          </Link>
        </div>
      </header>

      {/* ── Body: Inset Sidebar + Inset Main Panel (Exact Reference Image 2) ── */}
      <div className="flex-1 flex gap-3 px-3 pb-3 min-h-0 overflow-hidden">
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Inset Rounded Sidebar Card */}
        <aside
          className={`fixed md:relative inset-y-3 left-3 md:inset-y-0 md:left-0 bg-[#141418] text-[#F7F5F0] flex flex-col shrink-0 rounded-2xl border border-[#F7F5F0]/[0.08] z-40 transition-all duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0 w-64' : '-translate-x-[120%] md:translate-x-0'
          } ${collapsed ? 'md:w-[68px]' : 'md:w-64'}`}
        >
          {/* Mobile Header inside drawer */}
          <div className="flex md:hidden items-center justify-between px-4 py-3 border-b border-[#F7F5F0]/[0.07]">
            <span className="text-xs font-semibold text-[#F7F5F0]/80">Navigation</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1 rounded-lg text-[#F7F5F0]/50 hover:text-[#F7F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Input with `/` shortcut badge */}
          {!collapsed && (
            <div className="p-3 pb-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#F7F5F0]/45" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={navSearch}
                  onChange={(e) => setNavSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-8 pr-8 py-2 bg-[#1B1B20] rounded-xl border border-[#F7F5F0]/[0.08] focus:border-[#C2496B]/60 focus:outline-none text-xs text-[#F7F5F0] placeholder:text-[#F7F5F0]/45 transition-all"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#F7F5F0]/[0.06] border border-[#F7F5F0]/10 text-[10px] font-mono text-[#F7F5F0]/45">
                  /
                </span>
              </div>
            </div>
          )}

          {/* Nav List */}
          <nav
            className={`flex-1 overflow-y-auto custom-scrollbar ${
              collapsed ? 'p-2 space-y-1.5' : 'p-3 space-y-4'
            }`}
          >
            {/* Top Group: Project */}
            {filteredTopItems.length > 0 && (
              <div>
                {!collapsed && (
                  <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#F7F5F0]/40">
                    {topNavGroup.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {filteredTopItems.map((item) => {
                    const isActive = pathname === item.href;
                    if (collapsed) {
                      return (
                        <NavTooltip key={item.name} label={item.name}>
                          <Link
                            href={item.href}
                            className={`relative flex items-center justify-center w-full py-2.5 rounded-xl transition-all ${
                              isActive
                                ? 'bg-[#F7F5F0]/10 text-[#F7F5F0]'
                                : 'text-[#F7F5F0]/50 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/[0.04]'
                            }`}
                          >
                            <item.icon className="w-[17px] h-[17px]" />
                            {item.name === 'Chat' && displayUnread > 0 && (
                              <span className="absolute top-1.5 right-2 w-2 h-2 bg-[#C2496B] rounded-full" />
                            )}
                          </Link>
                        </NavTooltip>
                      );
                    }
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all ${
                          isActive
                            ? 'bg-[#F7F5F0]/10 text-[#F7F5F0] font-medium'
                            : 'text-[#F7F5F0]/65 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/[0.04]'
                        }`}
                      >
                        <item.icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#C2496B]' : 'text-[#F7F5F0]/50'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                        {item.name === 'Chat' && displayUnread > 0 && (
                          <span className="ml-auto bg-[#C2496B] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                            {displayUnread > 99 ? '99+' : displayUnread}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Branch Selector Pill (Exact Reference Image 2 "Branch -> [production ↕]") */}
            {!collapsed && (
              <div>
                <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#F7F5F0]/40">
                  Branch
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#1B1B20] border border-[#F7F5F0]/[0.08] text-xs font-medium text-[#F7F5F0]">
                  <span className="inline-flex items-center gap-2">
                    <GitBranch className="w-3.5 h-3.5 text-[#C2496B]" />
                    <span>production</span>
                  </span>
                  <ChevronsUpDown className="w-3.5 h-3.5 text-[#F7F5F0]/45" />
                </div>
              </div>
            )}

            {/* Remaining Groups */}
            {filteredBranchGroups.map((group) => (
              <div key={group.label}>
                {!collapsed && (
                  <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#F7F5F0]/40">
                    {group.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    if (collapsed) {
                      return (
                        <NavTooltip key={item.name} label={item.name}>
                          <Link
                            href={item.href}
                            className={`relative flex items-center justify-center w-full py-2.5 rounded-xl transition-all ${
                              isActive
                                ? 'bg-[#F7F5F0]/10 text-[#F7F5F0]'
                                : 'text-[#F7F5F0]/50 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/[0.04]'
                            }`}
                          >
                            <item.icon className="w-[17px] h-[17px]" />
                          </Link>
                        </NavTooltip>
                      );
                    }
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all ${
                          isActive
                            ? 'bg-[#F7F5F0]/10 text-[#F7F5F0] font-medium'
                            : 'text-[#F7F5F0]/65 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/[0.04]'
                        }`}
                      >
                        <item.icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#C2496B]' : 'text-[#F7F5F0]/50'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom "Scale your infrastructure" Card + Sign Out (Exact Reference Image 2) */}
          <div className="p-2.5 border-t border-[#F7F5F0]/[0.07] space-y-1.5 shrink-0">
            {!collapsed && (
              <Link
                href="/dashboard/pricing-calculator"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#1B1B20] border border-[#F7F5F0]/[0.08] hover:border-[#C2496B]/40 transition-colors"
              >
                <Star className="w-3.5 h-3.5 text-[#C8A464] fill-[#C8A464] shrink-0" />
                <span className="text-xs font-medium text-[#F7F5F0] truncate">
                  Scale your infrastructure
                </span>
              </Link>
            )}

            {collapsed ? (
              <NavTooltip label="Sign Out">
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center w-full py-2.5 rounded-xl text-[#F7F5F0]/50 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                >
                  <LogOut className="w-[17px] h-[17px]" />
                </button>
              </NavTooltip>
            ) : (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3 py-2 w-full rounded-xl text-[#F7F5F0]/55 hover:text-red-400 hover:bg-red-500/10 transition-colors text-xs cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex absolute -right-3 top-14 z-30 w-6 h-6 bg-[#1B1B20] border border-[#F7F5F0]/15 text-[#F7F5F0]/60 rounded-full items-center justify-center hover:border-[#C2496B] hover:text-[#F7F5F0] transition-all cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>
        </aside>

        {/* Inset Rounded Main Content Panel */}
        <main className="flex-1 bg-[#101013] rounded-2xl border border-[#F7F5F0]/[0.07] overflow-y-auto p-4 sm:p-6 md:p-8 text-[#F7F5F0] custom-scrollbar">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
