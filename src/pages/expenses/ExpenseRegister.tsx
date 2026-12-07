import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Plus } from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch, formatINR } from '../../api/client';
import type { ExpenseItem } from './ExpenseDashboard';

export default function ExpenseRegister() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch<ExpenseItem[]>('/api/expenses').then(setExpenses).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (!matchesDatePreset(e.date, preset)) return false;
      if (!q) return true;
      return `${e.expense_code} ${e.category} ${e.particulars} ${e.vendor}`.toLowerCase().includes(q);
    });
  }, [expenses, preset, search]);

  return (
    <AppShell moduleLabel="Expense Register" backTo="/expenses" areaLabel="Expenses" areaPath="/expenses">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Expense Register</h1>
            <p className="text-xs text-slate-500">{filtered.length} entries</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/expenses" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <ExportButtons filename="expense-register" rows={filtered as unknown as Record<string, unknown>[]} />
            <Link to="/expenses/entry" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" />
              New Expense
            </Link>
          </div>
        </div>

        <DateFilterBar preset={preset} onPresetChange={setPreset} search={search} onSearchChange={setSearch} searchPlaceholder="Search code, category, vendor…" />

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3">S.No</th>
                  <th className="px-3 py-3">Expense Code</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Time</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Particulars</th>
                  <th className="px-3 py-3">Vendor / Paid To</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3">Payment Mode</th>
                  <th className="px-3 py-3">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{e.expense_code}</td>
                    <td className="px-3 py-2.5">{e.date}</td>
                    <td className="px-3 py-2.5 text-slate-500">{e.time}</td>
                    <td className="px-3 py-2.5 capitalize">{e.category}</td>
                    <td className="px-3 py-2.5">{e.particulars}</td>
                    <td className="px-3 py-2.5">{e.vendor}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(e.amount)}</td>
                    <td className="px-3 py-2.5">{e.payment_mode}</td>
                    <td className="px-3 py-2.5 text-slate-500">{e.created_by}</td>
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
