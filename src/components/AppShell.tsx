import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Home,
  LayoutGrid,
  LogOut,
  Search,
  Shield,
  Users,
  X,
  AlertTriangle,
  Truck,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';

interface ApprovalItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  amount_label: string;
  requested_by: string;
  date: string;
  status: string;
}

interface SearchResult {
  type: string;
  title: string;
  subtitle: string;
  path: string;
}

interface AppShellProps {
  children: React.ReactNode;
  moduleLabel?: string;
  backTo?: string;
  showCompanySelectors?: boolean;
  activeBottomTab?: 'home' | 'area' | 'tasks' | 'search' | 'alerts';
  areaLabel?: string;
  areaPath?: string;
}

export function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 19L8.5 7L12 13L15.5 6L21 19H3Z" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function AppShell({
  children,
  moduleLabel,
  backTo = '/',
  showCompanySelectors = false,
  activeBottomTab = 'area',
  areaLabel = 'Area',
  areaPath = '/',
}: AppShellProps) {
  const { user, switchRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [company, setCompany] = useState('All Companies');
  const [branch, setBranch] = useState('All Branches');
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);

  useEffect(() => {
    if (alertsOpen) {
      apiFetch<ApprovalItem[]>('/api/approvals')
        .then(setApprovals)
        .catch(() => {});
    }
  }, [alertsOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setSearching(true);
      apiFetch<{ results: SearchResult[] }>(`/api/search?q=${encodeURIComponent(searchQuery)}`)
        .then((res) => setSearchResults(res.results))
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const handleApprovalAction = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/approvals/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch {
      // ignore
    }
  };

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Sticky Header */}
      <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandLogo size={36} />
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-slate-900">CrusherOps</div>
            <div className="text-[11px] font-medium text-slate-500">Management System</div>
          </div>
        </Link>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {isHome ? (
          <span className="text-sm font-medium text-slate-500">Main Dashboard</span>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate(backTo)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {moduleLabel && (
              <>
                <span className="text-slate-300">/</span>
                <span className="font-medium text-slate-600">{moduleLabel}</span>
              </>
            )}
          </div>
        )}

        <div className="ml-auto flex items-center gap-2.5">
          {showCompanySelectors && (
            <div className="hidden items-center gap-2 md:flex">
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                aria-label="Company"
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 shadow-xs outline-none hover:border-slate-300"
              >
                <option value="All Companies">All Companies</option>
                <option value="Hillcrest Crushers Pvt Ltd">Hillcrest Crushers Pvt Ltd</option>
              </select>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                aria-label="Branch"
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 shadow-xs outline-none hover:border-slate-300"
              >
                <option value="All Branches">All Branches</option>
                <option value="Choutuppal Main Plant">Choutuppal Main Plant</option>
              </select>
            </div>
          )}

          <button
            onClick={() => setSearchOpen(true)}
            title="Global Search"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            onClick={() => setAlertsOpen(true)}
            title="Notifications & Alerts"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500" />
          </button>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                {user?.name?.charAt(0).toUpperCase() || 'S'}
              </div>
              <div className="hidden text-left leading-tight sm:block">
                <div className="text-xs font-semibold text-slate-900">{user?.name || 'Sharan'}</div>
                <div className="text-[11px] text-slate-500">{user?.role || 'Super Admin'}</div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <div className="text-xs font-semibold text-slate-900">{user?.name}</div>
                    <div className="text-[11px] text-slate-500">{user?.email}</div>
                  </div>
                  <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Switch Demo Role
                  </div>
                  <button
                    onClick={async () => {
                      await switchRole('Admin');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="h-3.5 w-3.5 text-slate-600" />
                      Admin
                    </span>
                    {user?.category === 'Admin' && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={async () => {
                      await switchRole('Manager');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 text-blue-600" />
                      Manager
                    </span>
                    {user?.category === 'Manager' && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl p-4 pb-28 lg:p-8">{children}</main>

      {/* Bottom Docked Navigation Bar (shown on sub-pages) */}
      {!isHome && (
        <nav className="no-print fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-around py-2">
            <Link
              to="/"
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
                activeBottomTab === 'home' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Home</span>
            </Link>
            <Link
              to={areaPath}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold ${
                activeBottomTab === 'area' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="h-5 w-5" />
              <span>{areaLabel}</span>
            </Link>
            <Link
              to="/approvals"
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
                activeBottomTab === 'tasks' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ClipboardList className="h-5 w-5" />
              <span>Tasks</span>
            </Link>
            <button
              onClick={() => setSearchOpen(true)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
            >
              <Search className="h-5 w-5" />
              <span>Search</span>
            </button>
            <button
              onClick={() => setAlertsOpen(true)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
            >
              <Bell className="h-5 w-5" />
              <span>Alerts</span>
            </button>
          </div>
        </nav>
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 p-4 pt-20 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vehicles, suppliers, customers, orders, invoices..."
                className="w-full text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3">
              {searching && <div className="py-6 text-center text-xs text-slate-500">Searching index…</div>}
              {!searching && !searchQuery.trim() && (
                <div className="py-6 text-center text-xs text-slate-400">
                  Type a vehicle number, customer name, sale code, or supplier to search across modules.
                </div>
              )}
              {!searching && searchQuery.trim() && searchResults.length === 0 && (
                <div className="py-6 text-center text-xs text-slate-500">No matching records found.</div>
              )}
              <div className="space-y-1">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(r.path);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-slate-50"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">{r.title}</div>
                      <div className="text-xs text-slate-500">{r.subtitle}</div>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {r.type}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Slide-Over Drawer */}
      {alertsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setAlertsOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Notifications & Alerts</h3>
                <p className="text-xs text-slate-500">{pendingApprovals.length} pending approvals & live plant alerts</p>
              </div>
              <button
                onClick={() => setAlertsOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Pending Approvals
                </div>
                <div className="space-y-2.5">
                  {approvals.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {item.category} · {item.requested_by} · {item.date}
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            item.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : item.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      {item.status === 'pending' && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            onClick={() => handleApprovalAction(item.id, 'approved')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleApprovalAction(item.id, 'rejected')}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Operational Alerts
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <div className="text-xs font-semibold text-amber-900">Low Stock Alert</div>
                      <div className="text-xs text-amber-700">GSB Mix (12 ton), Ballast (15 ton), 6mm Aggregate (38 ton), sakka (0 m³)</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <div>
                      <div className="text-xs font-semibold text-blue-900">Vehicles Inside Gate</div>
                      <div className="text-xs text-blue-700">8 vehicles currently inside yard / pending weighment</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <div className="text-xs font-semibold text-rose-900">Machine Repair Scheduled</div>
                      <div className="text-xs text-rose-700">Secondary Cone Crusher mantle inspection due</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
