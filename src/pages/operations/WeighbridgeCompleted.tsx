import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/AppShell';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch } from '../../api/client';
import type { WeighmentEntry } from './WeighbridgeDashboard';

export default function WeighbridgeCompleted({ mode = 'completed' }: { mode?: 'completed' | 'history' }) {
  const [entries, setEntries] = useState<WeighmentEntry[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    apiFetch<WeighmentEntry[]>('/api/gate-entries').then(setEntries).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (mode === 'completed' && e.status !== 'completed') return false;
      if (filter === 'all') return true;
      return e.purpose.toLowerCase().includes(filter.toLowerCase());
    });
  }, [entries, mode, filter]);

  return (
    <AppShell
      moduleLabel={mode === 'completed' ? 'Completed Weighments' : 'Weighbridge History'}
      backTo="/weighbridge"
      areaLabel="Operations"
      areaPath="/operations"
    >
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {mode === 'completed' ? 'Completed Weighments' : 'Weighbridge History'}
            </h1>
            <p className="text-xs text-slate-500">{filtered.length} records</p>
          </div>
          <ExportButtons filename="weighbridge-records" rows={filtered as unknown as Record<string, unknown>[]} />
        </div>

        {mode === 'history' && (
          <div className="flex flex-wrap gap-2">
            {['all', 'raw material inward', 'finished goods dispatch', 'reweighment', 'manual'].map((chip) => (
              <button
                key={chip}
                onClick={() => setFilter(chip)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                  filter === chip ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3">Ticket</th>
                  <th className="px-3 py-3">Vehicle</th>
                  <th className="px-3 py-3">Material</th>
                  <th className="px-3 py-3 text-right">Gross</th>
                  <th className="px-3 py-3 text-right">Tare</th>
                  <th className="px-3 py-3 text-right">Net</th>
                  <th className="px-3 py-3 text-right">Diff</th>
                  <th className="px-3 py-3">Completed</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((w) => {
                  const gross = Math.max(w.first_weight || 0, w.second_weight || 0);
                  const tare = Math.min(w.first_weight || 0, w.second_weight || 0);
                  return (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{w.entry_no}</td>
                      <td className="px-3 py-2.5">{w.vehicle_no}</td>
                      <td className="px-3 py-2.5">{w.material}</td>
                      <td className="px-3 py-2.5 text-right">{gross ? `${gross} t` : '—'}</td>
                      <td className="px-3 py-2.5 text-right">{tare ? `${tare} t` : '—'}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-700">{w.net_weight ? `${w.net_weight} t` : '—'}</td>
                      <td className="px-3 py-2.5 text-right">{w.diff_pct ?? 0}%</td>
                      <td className="px-3 py-2.5 text-slate-500">{w.entry_time}</td>
                      <td className="px-3 py-2.5 capitalize">{w.status.replace(/_/g, ' ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
