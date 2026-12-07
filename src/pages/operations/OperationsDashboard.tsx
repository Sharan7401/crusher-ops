import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Camera,
  Clock,
  ClipboardList,
  Factory,
  Fuel,
  Gauge,
  Pause,
  Play,
  Scale,
  Settings,
  Truck,
  Wrench,
} from 'lucide-react';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import { apiFetch } from '../../api/client';

interface GateEntry {
  id: string;
  status: string;
}

export default function OperationsDashboard() {
  const [gateEntries, setGateEntries] = useState<GateEntry[]>([]);
  const [prodCount, setProdCount] = useState(8);
  const [live, setLive] = useState(true);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    apiFetch<GateEntry[]>('/api/gate-entries').then(setGateEntries).catch(() => {});
    apiFetch<Array<unknown>>('/api/production').then((p) => setProdCount(p.length)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      setTick((t) => t + 1);
      setNow(new Date());
    }, 800);
    return () => clearInterval(timer);
  }, [live]);

  const vehiclesInside = gateEntries.filter((g) => g.status !== 'completed').length;
  const pending1st = gateEntries.filter((g) => g.status === 'pending_first').length;
  const pending2nd = gateEntries.filter((g) => g.status === 'pending_second').length;
  const completedToday = gateEntries.filter((g) => g.status === 'completed').length;

  const liveScale = (38.4 + Math.sin(tick * 0.4) * 0.12).toFixed(2);
  const liveTph = Math.round(215 + Math.cos(tick * 0.5) * 14);

  const sections = [
    {
      title: 'Gate & Vehicle Movement',
      icon: <Truck className="h-4 w-4 text-slate-600" />,
      links: [
        { label: 'New Gate Entry', to: '/gate/vehicle-entry', icon: <Camera className="h-4 w-4" /> },
        { label: 'Vehicles Inside', to: '/capture', icon: <Truck className="h-4 w-4" /> },
        { label: 'Capture Center', to: '/capture', icon: <Camera className="h-4 w-4" /> },
        { label: 'Gate History', to: '/gate/entry-history', icon: <ClipboardList className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Weighbridge',
      icon: <Scale className="h-4 w-4 text-slate-600" />,
      links: [
        { label: 'Weighbridge Dashboard', to: '/weighbridge', icon: <Gauge className="h-4 w-4" /> },
        { label: 'Pending First Weight', to: '/weighbridge/pending-first', icon: <Clock className="h-4 w-4" /> },
        { label: 'Pending Second Weight', to: '/weighbridge/pending-second', icon: <Clock className="h-4 w-4" /> },
        { label: 'Completed Weighments', to: '/weighbridge/completed', icon: <ClipboardList className="h-4 w-4" /> },
        { label: 'Weighbridge History', to: '/weighbridge/history', icon: <ClipboardList className="h-4 w-4" /> },
        { label: 'Weighbridge Settings', to: '/weighbridge/settings', icon: <Settings className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Production',
      icon: <Factory className="h-4 w-4 text-slate-600" />,
      links: [
        { label: 'Production Dashboard', to: '/production/new', icon: <Factory className="h-4 w-4" /> },
        { label: 'New Production Shift', to: '/production/new', icon: <Factory className="h-4 w-4" /> },
        { label: 'Production History', to: '/production/history', icon: <ClipboardList className="h-4 w-4" /> },
        { label: 'Wastage & Loss', to: '/production/wastage', icon: <AlertTriangle className="h-4 w-4" /> },
        { label: 'Machine Hours', to: '/production/machine-hours', icon: <Clock className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Fleet & Fuel',
      icon: <Fuel className="h-4 w-4 text-slate-600" />,
      links: [
        { label: 'Vehicles', to: '/fleet/vehicles', icon: <Truck className="h-4 w-4" /> },
        { label: 'Drivers', to: '/fleet/drivers', icon: <Truck className="h-4 w-4" /> },
        { label: 'Trips', to: '/fleet/trips', icon: <Truck className="h-4 w-4" /> },
        { label: 'Kilometres Log', to: '/fleet/kilometres', icon: <Gauge className="h-4 w-4" /> },
        { label: 'Fuel Log', to: '/fleet/fuel', icon: <Fuel className="h-4 w-4" /> },
        { label: 'Fleet Maintenance', to: '/fleet/maintenance', icon: <Wrench className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Machinery / Maintenance',
      icon: <Wrench className="h-4 w-4 text-slate-600" />,
      links: [
        { label: 'Crusher Machines', to: '/machinery/machines', icon: <Settings className="h-4 w-4" /> },
        { label: 'Breakdown Log', to: '/machinery/breakdown', icon: <AlertTriangle className="h-4 w-4" /> },
        { label: 'Preventive Maintenance', to: '/machinery/maintenance', icon: <Wrench className="h-4 w-4" /> },
      ],
    },
  ];

  return (
    <AppShell moduleLabel="Operations" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Operations Dashboard</h1>
            <p className="text-xs text-slate-500">Gate, weighbridge, production, fleet &amp; maintenance overview</p>
          </div>

          {/* Live Telemetry Ticker */}
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-xs">
            <span className={`h-2 w-2 rounded-full ${live ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
            <div className="text-xs">
              <span className="font-semibold text-slate-900">WB-01: {liveScale}t</span>
              <span className="mx-2 text-slate-300">|</span>
              <span className="font-semibold text-blue-700">Crusher: {liveTph} TPH</span>
              <span className="mx-2 text-slate-300">|</span>
              <span className="font-mono text-[11px] text-slate-500">{now.toLocaleTimeString()}</span>
            </div>
            <button
              onClick={() => setLive((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              {live ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {live ? 'Pause' : 'Resume'}
            </button>
          </div>
        </div>

        {/* 12 KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Vehicles Inside" value={vehiclesInside} icon={<Truck className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Pending 1st Wt" value={pending1st} icon={<Clock className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Pending 2nd Wt" value={pending2nd} icon={<Clock className="h-3.5 w-3.5" />} iconBg="bg-orange-50 text-orange-600" />
          <KpiCard label="Weighments Today" value={completedToday} icon={<Scale className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="Production Today" value={prodCount} icon={<Factory className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Active Machines" value={4} icon={<Activity className="h-3.5 w-3.5" />} iconBg="bg-cyan-50 text-cyan-600" />
          <KpiCard label="Breakdowns" value={0} icon={<AlertTriangle className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Fuel Alerts" value={1} icon={<AlertTriangle className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Output Today" value={813} subtext="Finished product" />
          <KpiCard label="Raw Consumed Today" value={983} subtext="Raw material" />
          <KpiCard label="Downtime Today" value="0.0 hrs" subtext="Machine hours" />
          <KpiCard label="Total Vehicles" value={12} subtext="In fleet" />
        </div>

        {/* Operational Sections */}
        <div className="space-y-4">
          {sections.map((sec) => (
            <div key={sec.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                {sec.icon}
                <span>{sec.title}</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {sec.links.map((lnk) => (
                  <Link
                    key={lnk.label}
                    to={lnk.to}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2.5 text-slate-700">
                      {lnk.icon}
                      {lnk.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
