import React, { useEffect, useState } from 'react';
import { Lock, Save, Settings, Shield, Users } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  category: 'Admin' | 'Manager' | 'Employee';
  active: boolean;
}

interface AdminSettings {
  seat_limits: { Admin: number; Manager: number; Employee: number };
  module_access: Record<'Admin' | 'Manager' | 'Employee', Record<string, boolean>>;
}

const ROLES = [
  'Super Admin',
  'Admin',
  'Plant Manager',
  'Sales Manager',
  'Purchase Manager',
  'Accounts Executive',
  'Weighbridge Operator',
  'Gate Supervisor',
  'Stock Keeper',
  'Production Supervisor',
  'Fleet Manager',
  'Maintenance Lead',
  'Driver',
  'Employee',
];

const MODULES = ['Sales', 'Purchases', 'Expenses', 'Stocks', 'Report', 'Operations'];

export default function UserManagement() {
  const [tab, setTab] = useState<'seats' | 'modules' | 'users'>('seats');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [settings, setSettings] = useState<AdminSettings>({
    seat_limits: { Admin: 5, Manager: 10, Employee: 20 },
    module_access: {
      Admin: { Sales: true, Purchases: true, Expenses: true, Stocks: true, Report: true, Operations: true },
      Manager: { Sales: true, Purchases: true, Expenses: true, Stocks: true, Report: true, Operations: true },
      Employee: { Sales: true, Purchases: false, Expenses: false, Stocks: true, Report: false, Operations: true },
    },
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCat, setInviteCat] = useState<'Admin' | 'Manager' | 'Employee'>('Employee');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch<{ users: AdminUser[]; settings: AdminSettings }>('/api/admin/users')
      .then((res) => {
        setUsers(res.users);
        setSettings(res.settings);
      })
      .catch(() => {});
  }, []);

  const adminCount = users.filter((u) => u.category === 'Admin').length;
  const mgrCount = users.filter((u) => u.category === 'Manager').length;
  const empCount = users.filter((u) => u.category === 'Employee').length;

  const saveSettings = async () => {
    await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
    setMsg('Settings saved.');
    setTimeout(() => setMsg(''), 2500);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    const created = await apiFetch<AdminUser>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ email: inviteEmail, category: inviteCat }),
    });
    setUsers((prev) => [...prev, created]);
    setInviteEmail('');
  };

  const handleRoleChange = async (id: string, role: string) => {
    const updated = await apiFetch<AdminUser>(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  return (
    <AppShell moduleLabel="User & Access Management" backTo="/" areaLabel="Area" areaPath="/">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">User &amp; Access Management</h1>
            <p className="text-xs text-slate-500">Control who can log in and what they can see.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 border-b border-slate-200 text-xs font-semibold">
          {[
            { key: 'seats', label: 'Seat Limits', icon: <Lock className="h-3.5 w-3.5" /> },
            { key: 'modules', label: 'Module Access', icon: <Shield className="h-3.5 w-3.5" /> },
            { key: 'users', label: 'Users', icon: <Users className="h-3.5 w-3.5" /> },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`inline-flex items-center gap-1.5 border-b-2 pb-3 transition ${
                tab === t.key ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">{msg}</div>}

        {tab === 'seats' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Login Seat Limits</h2>
              <p className="text-xs text-slate-500">Set the maximum number of users allowed per role category.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(
                [
                  { key: 'Admin', count: adminCount, icon: <Shield className="h-4 w-4 text-slate-700" /> },
                  { key: 'Manager', count: mgrCount, icon: <Users className="h-4 w-4 text-slate-700" /> },
                  { key: 'Employee', count: empCount, icon: <Users className="h-4 w-4 text-slate-700" /> },
                ] as const
              ).map((item) => {
                const maxVal = settings.seat_limits[item.key];
                return (
                  <div key={item.key} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      {item.icon}
                      {item.key}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-2xl font-bold text-slate-900">{item.count}</span>
                      <span className="text-slate-400">/</span>
                      <input
                        type="number"
                        value={maxVal}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            seat_limits: { ...settings.seat_limits, [item.key]: Number(e.target.value) },
                          })
                        }
                        className="h-9 w-16 rounded-lg border border-slate-200 px-2 text-sm font-semibold"
                      />
                      <span className="text-xs text-slate-500">max</span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-400">{Math.max(0, maxVal - item.count)} seats available</div>
                  </div>
                );
              })}
            </div>
            <button onClick={saveSettings} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
              <Save className="h-3.5 w-3.5" />
              Save Limits
            </button>
          </div>
        )}

        {tab === 'modules' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Module Access Matrix</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                    <th className="py-2">Module</th>
                    <th className="py-2 text-center">Admin</th>
                    <th className="py-2 text-center">Manager</th>
                    <th className="py-2 text-center">Employee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MODULES.map((m) => (
                    <tr key={m}>
                      <td className="py-2.5 font-semibold text-slate-800">{m}</td>
                      {(['Admin', 'Manager', 'Employee'] as const).map((cat) => (
                        <td key={cat} className="py-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(settings.module_access[cat]?.[m])}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                module_access: {
                                  ...settings.module_access,
                                  [cat]: { ...settings.module_access[cat], [m]: e.target.checked },
                                },
                              })
                            }
                            className="h-4 w-4 rounded border-slate-300"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={saveSettings} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
              <Save className="h-3.5 w-3.5" />
              Save Module Access
            </button>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-4">
            <form onSubmit={handleInvite} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Invite user by email…"
                className="h-9 flex-1 min-w-[200px] rounded-xl border border-slate-200 px-3 text-xs"
              />
              <select value={inviteCat} onChange={(e) => setInviteCat(e.target.value as typeof inviteCat)} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs">
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
              <button type="submit" className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800">
                Invite
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">Active Users ({users.length})</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                      <th className="py-2">Name</th>
                      <th className="py-2">Email</th>
                      <th className="py-2">Role</th>
                      <th className="py-2">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 font-semibold text-slate-900">{u.name}</td>
                        <td className="py-2.5 text-slate-600">{u.email}</td>
                        <td className="py-2.5">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                          >
                            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                        <td className="py-2.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                            {u.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
