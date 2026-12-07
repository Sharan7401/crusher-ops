import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowDownCircle, ArrowUpCircle, Box, Boxes, FileSpreadsheet, Layers, Plus, RefreshCw } from 'lucide-react';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import { apiFetch, formatINR } from '../../api/client';

export interface StockItem {
  id: string;
  name: string;
  item_type: 'Raw Material' | 'Finished Product';
  available: number;
  unit: string;
  reorder_level: number;
  unit_value: number;
  location: string;
}

export interface StockMovement {
  id: string;
  reference: string;
  date: string;
  material: string;
  item_type: string;
  movement_type: string;
  stock_in: number;
  stock_out: number;
  running_qty: number;
  unit: string;
  from_location: string;
  to_location: string;
  source: string;
  created_by: string;
}

export default function StockDashboard() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);

  useEffect(() => {
    apiFetch<{ items: StockItem[]; movements: StockMovement[] }>('/api/stocks')
      .then((res) => {
        setItems(res.items);
        setMovements(res.movements);
      })
      .catch(() => {});
  }, []);

  const rawItems = useMemo(() => items.filter((i) => i.item_type === 'Raw Material'), [items]);
  const finItems = useMemo(() => items.filter((i) => i.item_type === 'Finished Product'), [items]);
  const lowItems = useMemo(() => items.filter((i) => i.available <= i.reorder_level), [items]);
  const rawVal = useMemo(() => rawItems.reduce((a, b) => a + b.available * b.unit_value, 0), [rawItems]);
  const finVal = useMemo(() => finItems.reduce((a, b) => a + b.available * b.unit_value, 0), [finItems]);

  const statusBadge = (item: StockItem) => {
    if (item.available === 0) return <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">Out</span>;
    if (item.available <= item.reorder_level * 0.5) return <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">Critical</span>;
    if (item.available <= item.reorder_level) return <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Low</span>;
    return <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">OK</span>;
  };

  return (
    <AppShell moduleLabel="Stocks" areaLabel="Stocks" areaPath="/stocks">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Stock Dashboard</h1>
            <p className="text-xs text-slate-500">Current inventory &amp; recent movements</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/stocks/ledger" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Stock Ledger
            </Link>
            <Link to="/stocks/entry" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-violet-700">
              <Plus className="h-3.5 w-3.5" />
              New Stock Entry
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Raw Materials" value={rawItems.length} icon={<Boxes className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Finished Products" value={finItems.length} icon={<Box className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Stock In Today" value={0} icon={<ArrowDownCircle className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Stock Out Today" value={0} icon={<ArrowUpCircle className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Adjustments" value={0} icon={<RefreshCw className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Low Stock Items" value={lowItems.length} icon={<AlertCircle className="h-3.5 w-3.5" />} iconBg="bg-orange-50 text-orange-600" />
          <KpiCard label="Movements" value={movements.length} icon={<Layers className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Raw Material Stock Value" value={formatINR(rawVal)} subtext={`${rawItems.length} items`} />
          <KpiCard label="Finished Product Stock Value" value={formatINR(finVal)} subtext={`${finItems.length} items`} />
          <KpiCard label="Total Stock Value" value={formatINR(rawVal + finVal)} subtext="Raw + Finished" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Raw Material Stock</h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Material</th>
                  <th className="py-2 text-right">Available</th>
                  <th className="py-2">Unit</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rawItems.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2 font-medium text-slate-800">{i.name}</td>
                    <td className="py-2 text-right font-semibold">{i.available.toLocaleString('en-IN')}</td>
                    <td className="py-2 text-slate-500">{i.unit}</td>
                    <td className="py-2 text-right">{statusBadge(i)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Finished Product Stock</h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Available</th>
                  <th className="py-2">Unit</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {finItems.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2 font-medium text-slate-800">{i.name}</td>
                    <td className="py-2 text-right font-semibold">{i.available.toLocaleString('en-IN')}</td>
                    <td className="py-2 text-slate-500">{i.unit}</td>
                    <td className="py-2 text-right">{statusBadge(i)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">Low Stock Alerts ({lowItems.length})</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {lowItems.map((i) => (
              <span key={i.id} className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium text-amber-900">
                {i.name}: <strong>{i.available} {i.unit}</strong> (reorder: {i.reorder_level})
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Stock Movements ({movements.length})</h3>
            <Link to="/stocks/ledger" className="text-xs font-semibold text-violet-600 hover:underline">
              View Stock Ledger →
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Date</th>
                  <th className="py-2">Material/Product</th>
                  <th className="py-2">Type</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2">Source</th>
                  <th className="py-2">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 text-slate-500">{m.date}</td>
                    <td className="py-2.5 font-medium text-slate-800">{m.material}</td>
                    <td className="py-2.5">{m.movement_type}</td>
                    <td className="py-2.5 text-right font-semibold">{m.stock_in || m.stock_out} {m.unit}</td>
                    <td className="py-2.5 text-slate-600">{m.source}</td>
                    <td className="py-2.5 text-slate-500">{m.created_by}</td>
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
