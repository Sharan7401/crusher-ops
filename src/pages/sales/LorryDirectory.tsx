import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch, formatINR } from '../../api/client';

interface LorryItem {
  id: string;
  lorry_no: string;
  lorry_name: string;
  customer_name: string;
  driver: string;
  phone: string;
  length: number;
  breadth: number;
  height: number;
  cft: number;
  formula: string;
  first_seen: string;
  last_seen: string;
  visits: number;
  total_sales: number;
  status: string;
}

export default function LorryDirectory() {
  const [lorries, setLorries] = useState<LorryItem[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'recent' | 'visits' | 'sales' | 'number' | 'customer'>('recent');

  useEffect(() => {
    apiFetch<LorryItem[]>('/api/lorries').then(setLorries).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = lorries.filter((l) => {
      if (!q) return true;
      return `${l.lorry_no} ${l.lorry_name} ${l.customer_name} ${l.driver} ${l.phone}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      if (sort === 'visits') return b.visits - a.visits;
      if (sort === 'sales') return b.total_sales - a.total_sales;
      if (sort === 'number') return a.lorry_no.localeCompare(b.lorry_no);
      if (sort === 'customer') return a.customer_name.localeCompare(b.customer_name);
      return b.last_seen.localeCompare(a.last_seen);
    });
  }, [lorries, search, sort]);

  return (
    <AppShell moduleLabel="Lorry Directory" backTo="/sales/dashboard" areaLabel="Sales" areaPath="/sales/dashboard">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Lorry Directory</h1>
            <p className="text-xs text-slate-500">{filtered.length} registered lorries &amp; dimensions</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search number, name, customer, driver, phone…"
                className="h-9 w-72 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-slate-400"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
            >
              <option value="recent">Recently Visited</option>
              <option value="visits">Most Visits</option>
              <option value="sales">Highest Sales</option>
              <option value="number">Lorry Number</option>
              <option value="customer">Customer</option>
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-3">Lorry No</th>
                  <th className="px-3 py-3">Lorry Name</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Driver</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3 text-right">L</th>
                  <th className="px-3 py-3 text-right">B</th>
                  <th className="px-3 py-3 text-right">H</th>
                  <th className="px-3 py-3 text-right">CFT</th>
                  <th className="px-3 py-3">Formula</th>
                  <th className="px-3 py-3">First Seen</th>
                  <th className="px-3 py-3">Last Seen</th>
                  <th className="px-3 py-3 text-right">Visits</th>
                  <th className="px-3 py-3 text-right">Total Sales</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{l.lorry_no}</td>
                    <td className="px-3 py-2.5 text-slate-700">{l.lorry_name}</td>
                    <td className="px-3 py-2.5 text-slate-700">{l.customer_name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{l.driver}</td>
                    <td className="px-3 py-2.5 text-slate-600">{l.phone}</td>
                    <td className="px-3 py-2.5 text-right">{l.length}</td>
                    <td className="px-3 py-2.5 text-right">{l.breadth}</td>
                    <td className="px-3 py-2.5 text-right">{l.height}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{l.cft}</td>
                    <td className="px-3 py-2.5 text-slate-500">{l.formula}</td>
                    <td className="px-3 py-2.5 text-slate-500">{l.first_seen}</td>
                    <td className="px-3 py-2.5 text-slate-500">{l.last_seen}</td>
                    <td className="px-3 py-2.5 text-right">{l.visits}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(l.total_sales)}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-emerald-700">
                        {l.status}
                      </span>
                    </td>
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
