import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Ban, CheckCircle2, Clock, Gauge, Pause, Play, Scale } from 'lucide-react';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import { apiFetch } from '../../api/client';

export interface WeighmentEntry {
  id: string;
  entry_no: string;
  vehicle_no: string;
  driver_name: string;
  purpose: string;
  material: string;
  supplier_or_customer: string;
  entry_time: string;
  status: 'inside' | 'pending_first' | 'pending_second' | 'completed' | 'on_hold';
  weighbridge_no: string;
  first_weight?: number;
  first_weight_type?: 'Loaded' | 'Tare';
  first_slip_no?: string;
  second_weight?: number;
  net_weight?: number;
  expected_weight?: number;
  diff_pct?: number;
  operator?: string;
}

export default function WeighbridgeDashboard() {
  const [entries, setEntries] = useState<WeighmentEntry[]>([]);
  const [live, setLive] = useState(true);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    apiFetch<WeighmentEntry[]>('/api/gate-entries').then(setEntries).catch(() => {});
  }, []);

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      setTick((t) => t + 1);
      setNow(new Date());
    }, 750);
    return () => clearInterval(timer);
  }, [live]);

  const counts = useMemo(() => ({
    pendingFirst: entries.filter((e) => e.status === 'pending_first').length,
    pendingSecond: entries.filter((e) => e.status === 'pending_second').length,
    completed: entries.filter((e) => e.status === 'completed').length,
    weightDiffs: entries.filter((e) => (e.diff_pct || 0) > 0.5).length,
    reweighments: 0,
    onHold: entries.filter((e) => e.status === 'on_hold').length,
  }), [entries]);

  const wb1Live = (38.42 + Math.sin(tick * 0.45) * 0.08).toFixed(2);
  const wb2Live = (12.15 + Math.cos(tick * 0.35) * 0.04).toFixed(2);
  const completedList = entries.filter((e) => e.status === 'completed');

  return (
    <AppShell moduleLabel="Operations" backTo="/operations" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">WEIGHBRIDGE</div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Weighbridge Dashboard</h1>
            <p className="text-xs text-slate-500">Real-time weighing operations and vehicle throughput</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLive((v) => !v)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {live ? <Pause className="h-3.5 w-3.5 text-amber-600" /> : <Play className="h-3.5 w-3.5 text-emerald-600" />}
              {live ? 'Pause Live' : 'Resume Live'}
            </button>
            <Link
              to="/weighbridge/pending-first"
              className="inline-flex h-10 items-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
            >
              New Weighment
            </Link>
          </div>
        </div>

        {/* Live Digital Scale Streamer */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>WB-01 · PLANT GATE (100t)</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${live ? 'text-emerald-400' : 'text-amber-400'}`}>
                <span className={`h-2 w-2 rounded-full ${live ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
                {live ? 'STREAMING' : 'PAUSED'}
              </span>
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tracking-tight">{wb1Live} t</div>
            <div className="mt-1 text-[11px] text-slate-400">Last tick: {now.toLocaleTimeString()}</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>WB-02 · YARD (80t)</span>
              <span className="font-mono text-[11px] text-blue-400">ACTIVE</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tracking-tight">{wb2Live} t</div>
            <div className="mt-1 text-[11px] text-slate-400">Stability: ±0.02t · Auto-capture ready</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Live Throughput</div>
            <div className="mt-2 text-2xl font-bold text-slate-900">{Math.round(14 + Math.abs(Math.sin(tick * 0.2)) * 4)} vehicles/hr</div>
            <div className="mt-1 text-xs text-slate-500">Avg turnaround: 14.2 min</div>
          </div>
        </div>

        {/* 6 KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Pending First" value={counts.pendingFirst} icon={<Clock className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Pending Second" value={counts.pendingSecond} icon={<Scale className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Completed Today" value={counts.completed} icon={<CheckCircle2 className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Weight Diffs" value={counts.weightDiffs} icon={<AlertTriangle className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Reweighments" value={counts.reweighments} icon={<Gauge className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="On Hold" value={counts.onHold} icon={<Ban className="h-3.5 w-3.5" />} iconBg="bg-slate-100 text-slate-600" />
        </div>

        {/* Recent Weighments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Weighments</h3>
            <Link to="/weighbridge/completed" className="text-xs font-semibold text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {completedList.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
              No weighments yet. Pending first weighments will appear on the board.
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                    <th className="px-2 py-2">Ticket</th>
                    <th className="px-2 py-2">Vehicle</th>
                    <th className="px-2 py-2">Material</th>
                    <th className="px-2 py-2 text-right">1st Wt</th>
                    <th className="px-2 py-2 text-right">2nd Wt</th>
                    <th className="px-2 py-2 text-right">Net Wt</th>
                    <th className="px-2 py-2">Operator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedList.map((w) => (
                    <tr key={w.id}>
                      <td className="px-2 py-2.5 font-semibold text-slate-900">{w.entry_no}</td>
                      <td className="px-2 py-2.5">{w.vehicle_no}</td>
                      <td className="px-2 py-2.5">{w.material}</td>
                      <td className="px-2 py-2.5 text-right">{w.first_weight} t</td>
                      <td className="px-2 py-2.5 text-right">{w.second_weight} t</td>
                      <td className="px-2 py-2.5 text-right font-bold text-emerald-700">{w.net_weight} t</td>
                      <td className="px-2 py-2.5 text-slate-500">{w.operator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 6 Analytics Sections */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { title: 'Weighments by Hour', desc: '08:00–12:00 Peak (6 trips) · 12:00–16:00 (4 trips)' },
            { title: 'Weighments by Operator', desc: 'Karthik Reddy: 8 weighments · Vikram Singh: 2 gate entries' },
            { title: 'Material Quantity Weighed', desc: 'Boulders: 28.2t · 40mm Aggregate: 3.0t · Manufactured Sand: Pending' },
            { title: 'Weight Differences by Status', desc: 'Normal (<1%): 2 · Review (1–3%): 0 · Critical (>5%): 0' },
            { title: 'Reweighment Reasons', desc: 'No reweighment exceptions logged today' },
            { title: 'Average Processing Time (min)', desc: '14.2 min average gate-in to second-weight completion' },
          ].map((sec) => (
            <div key={sec.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h4 className="text-xs font-bold text-slate-900">{sec.title}</h4>
              <p className="mt-1.5 text-xs text-slate-500">{sec.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
