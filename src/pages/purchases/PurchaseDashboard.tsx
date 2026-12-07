import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Box,
  FileSpreadsheet,
  IndianRupee,
  Layers,
  Plus,
  Receipt,
  ShoppingBag,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import KpiCard from '../../components/KpiCard';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch, formatINR } from '../../api/client';

export interface PurchaseItem {
  id: string;
  purchase_code: string;
  date: string;
  time: string;
  supplier: string;
  lorry_no: string;
  driver: string;
  slip_no: string;
  raw_material: string;
  quantity: number;
  unit: string;
  rate: number;
  gross: number;
  transport: number;
  royalty: number;
  other: number;
  total: number;
  paid: number;
  payment_status: string;
  approval_status: string;
  created_by: string;
}

export default function PurchaseDashboard() {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [fSupplier, setFSupplier] = useState('');
  const [fMaterial, setFMaterial] = useState('');
  const [fStatus, setFStatus] = useState('');

  useEffect(() => {
    apiFetch<PurchaseItem[]>('/api/purchases').then(setPurchases).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      if (!matchesDatePreset(p.date, preset)) return false;
      if (fSupplier && p.supplier !== fSupplier) return false;
      if (fMaterial && p.raw_material !== fMaterial) return false;
      if (fStatus && p.payment_status !== fStatus) return false;
      if (!q) return true;
      return `${p.purchase_code} ${p.supplier} ${p.lorry_no} ${p.raw_material}`.toLowerCase().includes(q);
    });
  }, [purchases, preset, search, fSupplier, fMaterial, fStatus]);

  const stats = useMemo(() => {
    const totalPurchases = filtered.reduce((a, b) => a + b.total, 0);
    const qty = filtered.reduce((a, b) => a + b.quantity, 0);
    const gross = filtered.reduce((a, b) => a + b.gross, 0);
    const transport = filtered.reduce((a, b) => a + b.transport, 0);
    const other = filtered.reduce((a, b) => a + b.royalty + b.other, 0);
    const paid = filtered.reduce((a, b) => a + b.paid, 0);
    const payables = totalPurchases - paid;
    const lorries = new Set(filtered.map((p) => p.lorry_no).filter(Boolean)).size;
    const suppliers = new Set(filtered.map((p) => p.supplier).filter(Boolean)).size;
    const avg = filtered.length ? totalPurchases / filtered.length : 0;
    const rate = totalPurchases > 0 ? Math.round((paid / totalPurchases) * 100) : 0;
    return { totalPurchases, qty, gross, transport, other, paid, payables, lorries, suppliers, avg, rate };
  }, [filtered]);

  const materialSummary = useMemo(() => {
    const map = new Map<string, { qty: number; value: number }>();
    filtered.forEach((p) => {
      const cur = map.get(p.raw_material) || { qty: 0, value: 0 };
      cur.qty += p.quantity;
      cur.value += p.total;
      map.set(p.raw_material, cur);
    });
    return Array.from(map.entries()).map(([material, v]) => ({ material, ...v }));
  }, [filtered]);

  const supplierSummary = useMemo(() => {
    const map = new Map<string, { qty: number; value: number; paid: number; balance: number }>();
    filtered.forEach((p) => {
      const cur = map.get(p.supplier) || { qty: 0, value: 0, paid: 0, balance: 0 };
      cur.qty += p.quantity;
      cur.value += p.total;
      cur.paid += p.paid;
      cur.balance += p.total - p.paid;
      map.set(p.supplier, cur);
    });
    return Array.from(map.entries()).map(([supplier, v]) => ({ supplier, ...v }));
  }, [filtered]);

  return (
    <AppShell moduleLabel="Purchases" areaLabel="Purchases" areaPath="/purchases">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Purchase Dashboard</h1>
            <p className="text-xs text-slate-500">
              {preset === 'All' ? 'All Time' : preset} · {filtered.length} purchase entries
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/purchases/register"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Purchase Register
            </Link>
            <Link
              to="/purchases/entry"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Purchase
            </Link>
          </div>
        </div>

        <DateFilterBar
          preset={preset}
          onPresetChange={setPreset}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search supplier, lorry, material…"
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((v) => !v)}
        />

        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
            <select value={fSupplier} onChange={(e) => setFSupplier(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Suppliers</option>
              {Array.from(new Set(purchases.map((p) => p.supplier))).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={fMaterial} onChange={(e) => setFMaterial(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Raw Materials</option>
              {Array.from(new Set(purchases.map((p) => p.raw_material))).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Payment Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
            </select>
          </div>
        )}

        {/* 12 KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Total Purchases" value={formatINR(stats.totalPurchases)} icon={<IndianRupee className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Quantity" value={stats.qty.toLocaleString('en-IN', { maximumFractionDigits: 2 })} icon={<Box className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="No. of Entries" value={filtered.length} icon={<Receipt className="h-3.5 w-3.5" />} iconBg="bg-slate-100 text-slate-600" />
          <KpiCard label="Lorries" value={stats.lorries} icon={<Truck className="h-3.5 w-3.5" />} iconBg="bg-indigo-50 text-indigo-600" />
          <KpiCard label="Suppliers" value={stats.suppliers} icon={<Users className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Gross Value" value={formatINR(stats.gross)} icon={<Layers className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Avg Purchase" value={formatINR(stats.avg)} icon={<ShoppingBag className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Transport Charges" value={formatINR(stats.transport)} icon={<Truck className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Other Charges" value={formatINR(stats.other)} icon={<Layers className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Amount Paid" value={formatINR(stats.paid)} icon={<Wallet className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Supplier Payables" value={formatINR(stats.payables)} icon={<AlertCircle className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Collection Rate" value={`${stats.rate}%`} subtext={`${formatINR(stats.paid)} of ${formatINR(stats.totalPurchases)}`} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Raw Material-wise Purchase</h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Material</th>
                  <th className="py-2 text-right">Quantity</th>
                  <th className="py-2 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materialSummary.map((m) => (
                  <tr key={m.material}>
                    <td className="py-2 font-medium text-slate-800">{m.material}</td>
                    <td className="py-2 text-right">{m.qty.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                    <td className="py-2 text-right font-semibold">{formatINR(m.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Supplier-wise Purchase</h3>
            <table className="mt-3 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Supplier</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Value</th>
                  <th className="py-2 text-right">Paid</th>
                  <th className="py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {supplierSummary.map((s) => (
                  <tr key={s.supplier}>
                    <td className="py-2 font-medium text-slate-800">{s.supplier}</td>
                    <td className="py-2 text-right">{s.qty.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                    <td className="py-2 text-right font-semibold">{formatINR(s.value)}</td>
                    <td className="py-2 text-right text-emerald-600">{formatINR(s.paid)}</td>
                    <td className="py-2 text-right text-rose-600">{formatINR(s.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Recent Purchases ({filtered.length})</h3>
            <div className="flex items-center gap-3">
              <ExportButtons filename="purchases" rows={filtered as unknown as Record<string, unknown>[]} />
              <Link to="/purchases/register" className="text-xs font-semibold text-blue-600 hover:underline">
                View Full Register →
              </Link>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Time</th>
                  <th className="py-2">Supplier</th>
                  <th className="py-2">Lorry</th>
                  <th className="py-2">Material</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} onClick={() => navigate(`/raw-materials/receipts/${p.id}`)} className="cursor-pointer hover:bg-slate-50">
                    <td className="py-2.5 text-slate-500">{p.date} {p.time}</td>
                    <td className="py-2.5 font-medium text-slate-800">{p.supplier}</td>
                    <td className="py-2.5 text-slate-600">{p.lorry_no}</td>
                    <td className="py-2.5 text-slate-700">{p.raw_material}</td>
                    <td className="py-2.5 text-right">{p.quantity}</td>
                    <td className="py-2.5 text-right">{formatINR(p.rate)}</td>
                    <td className="py-2.5 text-right font-semibold">{formatINR(p.total)}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-amber-700">
                        {p.payment_status}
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
