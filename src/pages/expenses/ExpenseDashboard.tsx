import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Building2, FileSpreadsheet, IndianRupee, Plus, Receipt, Smartphone, TrendingDown, Truck } from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import KpiCard from '../../components/KpiCard';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch, formatINR } from '../../api/client';

export interface ExpenseItem {
  id: string;
  expense_code: string;
  date: string;
  time: string;
  category: string;
  particulars: string;
  vendor: string;
  vehicle_no?: string;
  amount: number;
  payment_mode: string;
  created_by: string;
}

export default function ExpenseDashboard() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [fCategory, setFCategory] = useState('');
  const [fMode, setFMode] = useState('');

  useEffect(() => {
    apiFetch<ExpenseItem[]>('/api/expenses').then(setExpenses).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (!matchesDatePreset(e.date, preset)) return false;
      if (fCategory && e.category.toLowerCase() !== fCategory.toLowerCase()) return false;
      if (fMode && e.payment_mode !== fMode) return false;
      if (!q) return true;
      return `${e.expense_code} ${e.category} ${e.particulars} ${e.vendor} ${e.vehicle_no || ''}`.toLowerCase().includes(q);
    });
  }, [expenses, preset, search, fCategory, fMode]);

  const stats = useMemo(() => {
    const total = filtered.reduce((a, b) => a + b.amount, 0);
    const cash = filtered.filter((e) => e.payment_mode === 'Cash').reduce((a, b) => a + b.amount, 0);
    const upi = filtered.filter((e) => e.payment_mode === 'UPI / GPay').reduce((a, b) => a + b.amount, 0);
    const bank = filtered.filter((e) => e.payment_mode === 'Bank Transfer').reduce((a, b) => a + b.amount, 0);
    const other = total - cash - upi - bank;
    const vehicleExp = filtered.filter((e) => e.vehicle_no || e.category === 'fuel' || e.category === 'transport').reduce((a, b) => a + b.amount, 0);
    const avg = filtered.length ? total / filtered.length : 0;
    return { total, cash, upi, bank, other, vehicleExp, avg };
  }, [filtered]);

  const catSummary = useMemo(() => {
    const map = new Map<string, { count: number; amount: number }>();
    filtered.forEach((e) => {
      const k = e.category.charAt(0).toUpperCase() + e.category.slice(1);
      const cur = map.get(k) || { count: 0, amount: 0 };
      cur.count += 1;
      cur.amount += e.amount;
      map.set(k, cur);
    });
    return Array.from(map.entries())
      .map(([category, v]) => ({ category, ...v }))
      .sort((a, b) => b.amount - a.amount);
  }, [filtered]);

  const pct = (val: number) => (stats.total > 0 ? ((val / stats.total) * 100).toFixed(1) : '0.0');

  return (
    <AppShell moduleLabel="Expenses" areaLabel="Expenses" areaPath="/expenses">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Expense Dashboard</h1>
            <p className="text-xs text-slate-500">
              {preset === 'All' ? 'All Time' : preset} · {filtered.length} expense entries
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/expenses/register" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Expense Register
            </Link>
            <Link to="/expenses/entry" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-amber-700">
              <Plus className="h-3.5 w-3.5" />
              New Expense
            </Link>
          </div>
        </div>

        <DateFilterBar
          preset={preset}
          onPresetChange={setPreset}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search description, vendor…"
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((v) => !v)}
        />

        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
            <select value={fCategory} onChange={(e) => setFCategory(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Categories</option>
              {['fuel', 'maintenance', 'salary', 'utility', 'transport', 'office', 'misc', 'spare', 'raw material'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select value={fMode} onChange={(e) => setFMode(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Payment Modes</option>
              <option value="Cash">Cash</option>
              <option value="UPI / GPay">UPI / GPay</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Total Expenses" value={formatINR(stats.total)} icon={<IndianRupee className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="No. of Entries" value={filtered.length} icon={<Receipt className="h-3.5 w-3.5" />} iconBg="bg-slate-100 text-slate-600" />
          <KpiCard label="Cash" value={formatINR(stats.cash)} icon={<Banknote className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="UPI / GPay" value={formatINR(stats.upi)} icon={<Smartphone className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Bank" value={formatINR(stats.bank)} icon={<Building2 className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="Vehicle Exp" value={formatINR(stats.vehicleExp)} icon={<Truck className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Avg Expense" value={formatINR(stats.avg)} icon={<TrendingDown className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Category-wise Expense</h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Count</th>
                  <th className="py-2 text-right">Amount</th>
                  <th className="py-2 text-right">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {catSummary.map((c) => (
                  <tr key={c.category}>
                    <td className="py-2 font-medium text-slate-800">{c.category}</td>
                    <td className="py-2 text-right">{c.count}</td>
                    <td className="py-2 text-right font-semibold">{formatINR(c.amount)}</td>
                    <td className="py-2 text-right text-slate-500">{pct(c.amount)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Payment Mode Breakdown</h3>
            <div className="mt-4 space-y-4 text-xs">
              {[
                { label: 'Bank Transfer', val: stats.bank, color: 'bg-violet-500' },
                { label: 'Cash', val: stats.cash, color: 'bg-emerald-500' },
                { label: 'UPI / GPay', val: stats.upi, color: 'bg-blue-500' },
                { label: 'Other', val: stats.other, color: 'bg-slate-400' },
              ].map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between font-medium">
                    <span>{b.label}</span>
                    <span>{formatINR(b.val)} <span className="text-slate-400">({pct(b.val)}%)</span></span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${b.color}`} style={{ width: `${Math.min(100, Number(pct(b.val)))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Recent Expenses ({filtered.length})</h3>
            <div className="flex items-center gap-3">
              <ExportButtons filename="expenses" rows={filtered as unknown as Record<string, unknown>[]} />
              <Link to="/expenses/register" className="text-xs font-semibold text-amber-600 hover:underline">
                View Full Register →
              </Link>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Time</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Particulars</th>
                  <th className="py-2">Vendor</th>
                  <th className="py-2 text-right">Amount</th>
                  <th className="py-2">Mode</th>
                  <th className="py-2">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="py-2.5 text-slate-500">{e.date} {e.time}</td>
                    <td className="py-2.5 capitalize font-medium text-slate-800">{e.category}</td>
                    <td className="py-2.5 text-slate-700">{e.particulars}</td>
                    <td className="py-2.5 text-slate-600">{e.vendor}</td>
                    <td className="py-2.5 text-right font-semibold">{formatINR(e.amount)}</td>
                    <td className="py-2.5 text-slate-600">{e.payment_mode}</td>
                    <td className="py-2.5 text-slate-500">{e.created_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
