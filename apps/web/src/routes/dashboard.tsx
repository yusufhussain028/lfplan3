import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth, useUser, UserButton } from '@clerk/react';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  Bell,
  Search,
  TrendingUp,
  Activity,
  DollarSign,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      navigate({ to: '/sign-in' });
    }
  }, [isSignedIn, isLoaded, navigate]);

  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const token = await getToken();
      return api.get('/api/v1/me', token);
    },
    enabled: isSignedIn,
  });

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user?.emailAddresses[0]?.emailAddress ?? 'User';

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-border bg-white dark:bg-slate-900">
        <div className="flex h-16 items-center px-6 border-b border-border">
          <span className="text-xl font-bold text-primary">LFPlan3</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                item.active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'h-9 w-9',
                  userButtonPopoverCard: 'shadow-xl',
                },
              }}
              userProfileMode="modal"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.emailAddresses[0]?.emailAddress}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-white dark:bg-slate-900 px-6">
          <div className="flex items-center gap-3 flex-1 max-w-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="relative rounded-full p-2 hover:bg-accent">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'h-9 w-9',
                  userButtonPopoverCard: 'shadow-xl',
                },
              }}
              userProfileMode="modal"
            />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Welcome */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">
              Good {getGreeting()}, {user?.firstName ?? 'there'} 👋
            </h1>
            <p className="mt-1 text-muted-foreground">
              {format(new Date(), 'EEEE, MMMM d, yyyy')} · Here's what's happening today.
            </p>
          </div>

          {/* Stats grid */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-white dark:bg-slate-900 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <div className="rounded-lg bg-primary/10 p-2">
                    <stat.icon className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tabular-nums">{stat.value}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                  <ArrowUpRight className="h-3 w-3" />
                  {stat.change} from last month
                </p>
              </div>
            ))}
          </div>

          {/* Info card */}
          <div className="rounded-xl border border-border bg-white dark:bg-slate-900 p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Account Overview</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{displayName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{user?.emailAddresses[0]?.emailAddress}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Member since</span>
                <span className="font-medium">
                  {user?.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-muted-foreground">DB Sync</span>
                <span className={cn('font-medium', profile ? 'text-emerald-600' : 'text-amber-600')}>
                  {profile ? 'Synced to Neon ✓' : 'Pending...'}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            To sign out or change your password → click your avatar in the top right or bottom left
          </p>
        </main>
      </div>
    </div>
  );
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Analytics', icon: BarChart3, active: false },
  { label: 'Team', icon: Users, active: false },
  { label: 'Settings', icon: Settings, active: false },
];

const stats = [
  { label: 'Total Revenue', value: '$45,231', change: '+20.1%', icon: DollarSign },
  { label: 'Active Users', value: '2,350', change: '+15.3%', icon: Users },
  { label: 'Growth Rate', value: '12.5%', change: '+4.6%', icon: TrendingUp },
  { label: 'Sessions', value: '8,642', change: '+8.2%', icon: Activity },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
