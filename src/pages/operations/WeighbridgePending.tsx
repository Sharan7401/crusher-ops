import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';
import type { WeighmentEntry } from './WeighbridgeDashboard';

export default function WeighbridgePending({ stage }: { stage: 'first' | 'second' }) {
  const [entries, setEntries] = useState<WeighmentEntry[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch<WeighmentEntry[]>('/api/gate-entries').then(setEntries).catch(() => {});
  }, []);

  const targetStatus = stage === 'first' ? 'pending_first' : 'pending_second';
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (e.status !== targetStatus) return false;
      if (!q) return true;
      return `${e.vehicle_no} ${e.entry_no} ${e.material} ${e.supplier_or_customer}`.toLowerCase().includes(q);
    });
  }, [entries, targetStatus, search]);

  return (
    <AppShell
      moduleLabel={stage === 'first' ? 'Pending First Weight' : 'Pending Second Weight'}
      backTo="/weighbridge"
      areaLabel="Operations"
      areaPath="/operations"
    >
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {stage === 'first' ? 'Pending First Weight' : 'Pending Second Weight'}
            </h1>
            <p className="text-xs text-slate-500">{filtered.length} vehicles waiting</p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vehicle, ticket, material…"
              className="h-9 w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={stage === 'first' ? `/weighbridge/first-weight/${item.id}` : `/weighbridge/second-weight/${item.id}`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {item.vehicle_no} <span className="font-normal text-slate-400">/ {item.entry_no}</span>
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {item.purpose} · {item.material}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {item.supplier_or_customer} · {item.entry_time}
                  {stage === 'second' && item.first_weight ? ` · 1st Wt: ${item.first_weight}t (${item.first_weight_type})` : ''}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
