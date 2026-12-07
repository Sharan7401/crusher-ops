import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  Box,
  Building2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  IndianRupee,
  Plus,
  Receipt,
  Search,
  Smartphone,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import KpiCard from '../../components/KpiCard';
import NewSaleModal from '../../components/NewSaleModal';
import { apiFetch, formatINR } from '../../api/client';

export interface SaleItem {
  id: string;
  sale_no: string;
  date: string;
  time: string;
  customer_name: string;
  lorry_no: string;
  lorry_name: string;
  driver_name?: string;
  phone?: string;
  material: string;
  unit: number;
  rate: number;
  gross: number;
  discount: number;
  net_amount: number;
  cash: number;
  gpay_upi: number;
  bank: number;
  total_paid: number;
  balance: number;
  payment_mode: string;
  payment_status: string;
  created_by: string;
  status: string;
}

export default function SalesDashboard() {
  const navigate = useNavigate();
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [search, setSearch] = useState('');
  const [quickSearch, setQuickSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [newSaleOpen, setNewSaleOpen] = useState(false);

  // 12 filter fields
  const [fCustomer, setFCustomer] = useState('');
  const [fLorryNo, setFLorryNo] = useState('');
  const [fLorryName, setFLorryName] = useState('');
  const [fMaterial, setFMaterial] = useState('');
  const [fPayMode, setFPayMode] = useState('');
  const [fPayStatus, setFPayStatus] = useState('');
  const [fFromTime, setFFromTime] = useState('');
  const [fToTime, setFToTime] = useState('');
  const [fMinAmt, setFMinAmt] = useState('');
  const [fMaxAmt, setFMaxAmt] = useState('');
  const [fCreatedBy, setFCreatedBy] = useState('');
  const [fOutstandingOnly, setFOutstandingOnly] = useState(false);

  const loadData = () => {
    apiFetch<SaleItem[]>('/api/sales').then(setSales).catch(() => {});
    apiFetch<Array<{ id: string; name: string }>>('/api/customers').then(setCustomers).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = (search || quickSearch).trim().toLowerCase();
    return sales.filter((s) => {
      if (!matchesDatePreset(s.date, preset, customFrom, customTo)) return false;
      if (q) {
        const hay = `${s.sale_no} ${s.customer_name} ${s.lorry_no} ${s.lorry_name} ${s.material} ${s.driver_name || ''} ${s.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (fCustomer && s.customer_name !== fCustomer) return false;
      if (fLorryNo && !s.lorry_no.toLowerCase().includes(fLorryNo.toLowerCase())) return false;
      if (fLorryName && !s.lorry_name.toLowerCase().includes(fLorryName.toLowerCase())) return false;
      if (fMaterial && s.material !== fMaterial) return false;
      if (fPayMode && s.payment_mode !== fPayMode) return false;
      if (fPayStatus && s.payment_status !== fPayStatus) return false;
      if (fFromTime && s.time < fFromTime) return false;
      if (fToTime && s.time > fToTime) return false;
      if (fMinAmt && s.net_amount < Number(fMinAmt)) return false;
      if (fMaxAmt && s.net_amount > Number(fMaxAmt)) return false;
      if (fCreatedBy && s.created_by !== fCreatedBy) return false;
      if (fOutstandingOnly && s.balance <= 0) return false;
      return true;
    });
  }, [sales, preset, customFrom, customTo, search, quickSearch, fCustomer, fLorryNo, fLorryName, fMaterial, fPayMode, fPayStatus, fFromTime, fToTime, fMinAmt, fMaxAmt, fCreatedBy, fOutstandingOnly]);

  const stats = useMemo(() => {
    const totalSales = filtered.reduce((a, b) => a + b.net_amount, 0);
    const totalQty = filtered.reduce((a, b) => a + b.unit, 0);
    const grossSales = filtered.reduce((a, b) => a + b.gross, 0);
    const discount = filtered.reduce((a, b) => a + b.discount, 0);
    const cash = filtered.reduce((a, b) => a + b.cash, 0);
    const upi = filtered.reduce((a, b) => a + b.gpay_upi, 0);
    const bank = filtered.reduce((a, b) => a + b.bank, 0);
    const collection = filtered.reduce((a, b) => a + b.total_paid, 0);
    const outstanding = filtered.reduce((a, b) => a + b.balance, 0);
    const lorries = new Set(filtered.map((s) => s.lorry_no).filter(Boolean)).size;
    const custCount = new Set(filtered.map((s) => s.customer_name).filter(Boolean)).size;
    const collectionRate = totalSales > 0 ? Math.round((collection / totalSales) * 100) : 0;
    const creditPct = totalSales > 0 ? Math.round((outstanding / totalSales) * 100) : 0;
    const avg = filtered.length > 0 ? Math.round(totalSales / filtered.length) : 0;

    return { totalSales, totalQty, grossSales, discount, cash, upi, bank, collection, outstanding, lorries, custCount, collectionRate, creditPct, avg };
  }, [filtered]);

  const productSummary = useMemo(() => {
    const map = new Map<string, { qty: number; sales: number; disc: number; net: number }>();
    filtered.forEach((s) => {
      const cur = map.get(s.material) || { qty: 0, sales: 0, disc: 0, net: 0 };
      cur.qty += s.unit;
      cur.sales += s.gross;
      cur.disc += s.discount;
      cur.net += s.net_amount;
      map.set(s.material, cur);
    });
    return Array.from(map.entries())
      .map(([product, v]) => ({ product, ...v }))
      .sort((a, b) => b.net - a.net);
  }, [filtered]);

  const customerSummary = useMemo(() => {
    const map = new Map<string, { sales: number; qty: number; paid: number; outstanding: number }>();
    filtered.forEach((s) => {
      const cur = map.get(s.customer_name) || { sales: 0, qty: 0, paid: 0, outstanding: 0 };
      cur.sales += s.net_amount;
      cur.qty += s.unit;
      cur.paid += s.total_paid;
      cur.outstanding += s.balance;
      map.set(s.customer_name, cur);
    });
    return Array.from(map.entries())
      .map(([customer, v]) => ({ customer, ...v }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 6);
  }, [filtered]);

  const lorrySummary = useMemo(() => {
    const map = new Map<string, { lorry: string; customer: string; visits: number; qty: number; sales: number }>();
    filtered.forEach((s) => {
      if (!s.lorry_no) return;
      const cur = map.get(s.lorry_no) || { lorry: s.lorry_no, customer: s.lorry_name || s.customer_name, visits: 0, qty: 0, sales: 0 };
      cur.visits += 1;
      cur.qty += s.unit;
      cur.sales += s.net_amount;
      map.set(s.lorry_no, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.sales - a.sales).slice(0, 6);
  }, [filtered]);

  const pct = (part: number) => (stats.totalSales > 0 ? ((part / stats.totalSales) * 100).toFixed(1) : '0.0');

  return (
    <AppShell moduleLabel="Sales" showCompanySelectors areaLabel="Sales" areaPath="/sales/dashboard">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales Dashboard</h1>
            <p className="text-xs text-slate-500">
              {preset === 'All' ? 'All Time' : preset} · {filtered.length} transactions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/sales/register"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Sales Register
            </Link>
            <Link
              to="/sales/lorries"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Truck className="h-3.5 w-3.5" />
              Lorry Directory
            </Link>
            <Link
              to="/sales/customers"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Users className="h-3.5 w-3.5" />
              Customers
            </Link>
            <button
              onClick={() => setNewSaleOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Sale
            </button>
          </div>
        </div>

        <DateFilterBar
          preset={preset}
          onPresetChange={setPreset}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search lorry, customer, sale no…"
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((v) => !v)}
          customFrom={customFrom}
          customTo={customTo}
          onCustomFromChange={setCustomFrom}
          onCustomToChange={setCustomTo}
        />

        {/* 12-field Filters Panel */}
        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3 lg:grid-cols-4">
            <select value={fCustomer} onChange={(e) => setFCustomer(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Customers</option>
              {customers.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <input value={fLorryNo} onChange={(e) => setFLorryNo(e.target.value)} placeholder="Lorry Number" className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <input value={fLorryName} onChange={(e) => setFLorryName(e.target.value)} placeholder="Lorry Name" className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <select value={fMaterial} onChange={(e) => setFMaterial(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Products / Materials</option>
              {Array.from(new Set(sales.map((s) => s.material))).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={fPayMode} onChange={(e) => setFPayMode(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Payment Modes</option>
              <option value="cash">Cash</option>
              <option value="upi">GPay / UPI</option>
              <option value="bank">Bank</option>
              <option value="mixed">Mixed</option>
              <option value="credit">Credit</option>
            </select>
            <select value={fPayStatus} onChange={(e) => setFPayStatus(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Payment Status</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="unpaid">Unpaid</option>
            </select>
            <input type="time" value={fFromTime} onChange={(e) => setFFromTime(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <input type="time" value={fToTime} onChange={(e) => setFToTime(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <input type="number" value={fMinAmt} onChange={(e) => setFMinAmt(e.target.value)} placeholder="Min Amount (₹)" className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <input type="number" value={fMaxAmt} onChange={(e) => setFMaxAmt(e.target.value)} placeholder="Max Amount (₹)" className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs" />
            <select value={fCreatedBy} onChange={(e) => setFCreatedBy(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">Created By (All)</option>
              <option value="Sharan">Sharan</option>
              <option value="Suresh Nair">Suresh Nair</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input type="checkbox" checked={fOutstandingOnly} onChange={(e) => setFOutstandingOnly(e.target.checked)} className="rounded border-slate-300" />
              Outstanding only
            </label>
          </div>
        )}

        {/* Quick Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Quick search lorry number, name, customer, driver, phone, sale no, material..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 text-xs text-slate-800 shadow-xs outline-none focus:border-slate-400"
          />
        </div>

        {/* 15 KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <KpiCard label="Total Sales" value={formatINR(stats.totalSales)} icon={<IndianRupee className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Quantity" value={stats.totalQty.toLocaleString('en-IN', { maximumFractionDigits: 1 })} icon={<Box className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="No. of Sales" value={filtered.length} icon={<Receipt className="h-3.5 w-3.5" />} iconBg="bg-slate-100 text-slate-600" />
          <KpiCard label="Lorries" value={stats.lorries} icon={<Truck className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="Customers" value={stats.custCount} icon={<Users className="h-3.5 w-3.5" />} iconBg="bg-indigo-50 text-indigo-600" />
          <KpiCard label="Gross Sales" value={formatINR(stats.grossSales)} icon={<TrendingUp className="h-3.5 w-3.5" />} iconBg="bg-amber-50 text-amber-600" />
          <KpiCard label="Discount" value={formatINR(stats.discount)} icon={<AlertCircle className="h-3.5 w-3.5" />} iconBg="bg-orange-50 text-orange-600" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <KpiCard label="Total Collection" value={formatINR(stats.collection)} icon={<Wallet className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="Cash" value={formatINR(stats.cash)} icon={<Banknote className="h-3.5 w-3.5" />} iconBg="bg-emerald-50 text-emerald-600" />
          <KpiCard label="GPay / UPI" value={formatINR(stats.upi)} icon={<Smartphone className="h-3.5 w-3.5" />} iconBg="bg-blue-50 text-blue-600" />
          <KpiCard label="Bank" value={formatINR(stats.bank)} icon={<Building2 className="h-3.5 w-3.5" />} iconBg="bg-violet-50 text-violet-600" />
          <KpiCard label="Outstanding" value={formatINR(stats.outstanding)} icon={<Clock className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Credit Sales" value={formatINR(stats.outstanding)} subtext={`${stats.creditPct}% of total`} icon={<CreditCard className="h-3.5 w-3.5" />} iconBg="bg-rose-50 text-rose-600" />
          <KpiCard label="Collection Rate" value={`${stats.collectionRate}%`} subtext={`${formatINR(stats.collection)} of ${formatINR(stats.totalSales)}`} />
          <KpiCard label="Avg Sale Value" value={formatINR(stats.avg)} subtext={`${filtered.length} transactions`} />
        </div>

        {/* 4 Summary Panels */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Product-wise Sales */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Product-wise Sales</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2">Product</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Sales</th>
                    <th className="py-2 text-right">Disc</th>
                    <th className="py-2 text-right">Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productSummary.map((row) => (
                    <tr key={row.product}>
                      <td className="py-2 font-medium text-slate-800">{row.product}</td>
                      <td className="py-2 text-right text-slate-600">{row.qty.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</td>
                      <td className="py-2 text-right text-slate-600">{formatINR(row.sales)}</td>
                      <td className="py-2 text-right text-amber-600">{formatINR(row.disc)}</td>
                      <td className="py-2 text-right font-semibold text-slate-900">{formatINR(row.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Payment Breakdown</h3>
            <div className="mt-4 space-y-4 text-xs">
              {[
                { label: 'Cash', val: stats.cash, color: 'bg-emerald-500' },
                { label: 'GPay / UPI', val: stats.upi, color: 'bg-blue-500' },
                { label: 'Bank', val: stats.bank, color: 'bg-violet-500' },
                { label: 'Credit / Outstanding', val: stats.outstanding, color: 'bg-rose-500' },
              ].map((b) => (
                <div key={b.label}>
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-slate-700">{b.label}</span>
                    <span className="font-semibold text-slate-900">
                      {formatINR(b.val)} <span className="text-slate-400">({pct(b.val)}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${b.color}`} style={{ width: `${Math.min(100, Number(pct(b.val)))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Customers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Top Customers</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2">Customer</th>
                    <th className="py-2 text-right">Sales</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Paid</th>
                    <th className="py-2 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customerSummary.map((c) => (
                    <tr key={c.customer}>
                      <td className="py-2 font-medium text-slate-800">{c.customer}</td>
                      <td className="py-2 text-right font-semibold text-slate-900">{formatINR(c.sales)}</td>
                      <td className="py-2 text-right text-slate-600">{c.qty.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</td>
                      <td className="py-2 text-right text-emerald-600">{formatINR(c.paid)}</td>
                      <td className="py-2 text-right text-rose-600">{formatINR(c.outstanding)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top / Active Lorries */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Top / Active Lorries</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2">Lorry</th>
                    <th className="py-2">Customer</th>
                    <th className="py-2 text-right">Visits</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lorrySummary.map((l) => (
                    <tr key={l.lorry}>
                      <td className="py-2 font-semibold text-slate-900">{l.lorry}</td>
                      <td className="py-2 text-slate-600">{l.customer}</td>
                      <td className="py-2 text-right text-slate-600">{l.visits}</td>
                      <td className="py-2 text-right text-slate-600">{l.qty.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</td>
                      <td className="py-2 text-right font-semibold text-slate-900">{formatINR(l.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Sales */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Sales ({filtered.length})</h3>
            <Link to="/sales/register" className="text-xs font-semibold text-emerald-600 hover:underline">
              View Full Sales Register →
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2">Time</th>
                  <th className="py-2">Lorry</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Material</th>
                  <th className="py-2 text-right">Unit</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Disc</th>
                  <th className="py-2 text-right">Net</th>
                  <th className="py-2 text-right">Paid</th>
                  <th className="py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/sales/sale/${s.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="py-2.5 text-slate-500">{s.date} {s.time}</td>
                    <td className="py-2.5 font-medium text-slate-800">{s.lorry_no}</td>
                    <td className="py-2.5 text-slate-700">{s.customer_name}</td>
                    <td className="py-2.5 text-slate-700">{s.material}</td>
                    <td className="py-2.5 text-right text-slate-600">{s.unit}</td>
                    <td className="py-2.5 text-right text-slate-600">{formatINR(s.rate)}</td>
                    <td className="py-2.5 text-right text-amber-600">{formatINR(s.discount)}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900">{formatINR(s.net_amount)}</td>
                    <td className="py-2.5 text-right text-emerald-600">{formatINR(s.total_paid)}</td>
                    <td className="py-2.5 text-right text-rose-600">{formatINR(s.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <NewSaleModal
        open={newSaleOpen}
        onClose={() => setNewSaleOpen(false)}
        onCreated={loadData}
        customers={customers}
      />
    </AppShell>
  );
}
