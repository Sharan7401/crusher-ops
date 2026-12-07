import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Boxes, CreditCard, Factory, ShoppingBag, ShoppingCart, Wallet } from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import KpiCard from '../../components/KpiCard';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch, formatINR } from '../../api/client';

type ReportTab = 'Sales' | 'Purchases' | 'Expenses' | 'Stock Movements' | 'Production' | 'Collections';

const TABS: Array<{ key: ReportTab; icon: React.ReactNode }> = [
  { key: 'Sales', icon: <ShoppingCart className="h-3.5 w-3.5" /> },
  { key: 'Purchases', icon: <ShoppingBag className="h-3.5 w-3.5" /> },
  { key: 'Expenses', icon: <Wallet className="h-3.5 w-3.5" /> },
  { key: 'Stock Movements', icon: <Boxes className="h-3.5 w-3.5" /> },
  { key: 'Production', icon: <Factory className="h-3.5 w-3.5" /> },
  { key: 'Collections', icon: <CreditCard className="h-3.5 w-3.5" /> },
];

export default function ReportsDashboard() {
  const [tab, setTab] = useState<ReportTab>('Sales');
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');

  const [sales, setSales] = useState<Array<Record<string, unknown>>>([]);
  const [purchases, setPurchases] = useState<Array<Record<string, unknown>>>([]);
  const [expenses, setExpenses] = useState<Array<Record<string, unknown>>>([]);
  const [movements, setMovements] = useState<Array<Record<string, unknown>>>([]);
  const [production, setProduction] = useState<Array<Record<string, unknown>>>([]);
  const [payments, setPayments] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    apiFetch<Array<Record<string, unknown>>>('/api/sales').then(setSales).catch(() => {});
    apiFetch<Array<Record<string, unknown>>>('/api/purchases').then(setPurchases).catch(() => {});
    apiFetch<Array<Record<string, unknown>>>('/api/expenses').then(setExpenses).catch(() => {});
    apiFetch<{ movements: Array<Record<string, unknown>> }>('/api/stocks').then((r) => setMovements(r.movements)).catch(() => {});
    apiFetch<Array<Record<string, unknown>>>('/api/production').then(setProduction).catch(() => {});
    apiFetch<Array<Record<string, unknown>>>('/api/payments').then(setPayments).catch(() => {});
  }, []);

  const currentRows = useMemo(() => {
    const map: Record<ReportTab, Array<Record<string, unknown>>> = {
      Sales: sales,
      Purchases: purchases,
      Expenses: expenses,
      'Stock Movements': movements,
      Production: production,
      Collections: payments,
    };
    const q = search.trim().toLowerCase();
    return map[tab].filter((row) => {
      if (!matchesDatePreset(String(row.date || ''), preset)) return false;
      if (!q) return true;
      return JSON.stringify(row).toLowerCase().includes(q);
    });
  }, [tab, sales, purchases, expenses, movements, production, payments, preset, search]);

  const kpis = useMemo(() => {
    if (tab === 'Sales') {
      const tot = currentRows.reduce((a, b) => a + Number(b.net_amount || 0), 0);
      const col = currentRows.reduce((a, b) => a + Number(b.total_paid || 0), 0);
      const out = currentRows.reduce((a, b) => a + Number(b.balance || 0), 0);
      return [
        { label: 'Total Sales', value: formatINR(tot) },
        { label: 'Collected', value: formatINR(col) },
        { label: 'Outstanding', value: formatINR(out) },
        { label: 'Transactions', value: currentRows.length },
      ];
    }
    if (tab === 'Purchases') {
      const tot = currentRows.reduce((a, b) => a + Number(b.total || 0), 0);
      return [
        { label: 'Total Purchases', value: formatINR(tot) },
        { label: 'Entries', value: currentRows.length },
      ];
    }
    if (tab === 'Expenses') {
      const tot = currentRows.reduce((a, b) => a + Number(b.amount || 0), 0);
      return [
        { label: 'Total Expenses', value: formatINR(tot) },
        { label: 'Income', value: formatINR(0) },
        { label: 'Net', value: formatINR(-tot) },
        { label: 'Entries', value: currentRows.length },
      ];
    }
    if (tab === 'Stock Movements') {
      const sin = currentRows.reduce((a, b) => a + Number(b.stock_in || 0), 0);
      const sout = currentRows.reduce((a, b) => a + Number(b.stock_out || 0), 0);
      return [
        { label: 'Stock In', value: sin.toLocaleString('en-IN', { maximumFractionDigits: 2 }) },
        { label: 'Stock Out', value: sout.toLocaleString('en-IN', { maximumFractionDigits: 2 }) },
        { label: 'Movements', value: currentRows.length },
      ];
    }
    if (tab === 'Production') {
      const out = currentRows.reduce((a, b) => a + Number(b.output_qty || 0), 0);
      const raw = currentRows.reduce((a, b) => a + Number(b.raw_consumed || 0), 0);
      return [
        { label: 'Output', value: out },
        { label: 'Raw Consumed', value: raw },
        { label: 'Records', value: currentRows.length },
      ];
    }
    const tot = currentRows.reduce((a, b) => a + Number(b.amount || 0), 0);
    return [
      { label: 'Total Collected', value: formatINR(tot) },
      { label: 'Payments', value: currentRows.length },
    ];
  }, [tab, currentRows]);

  const cols = currentRows.length > 0 ? Object.keys(currentRows[0]).filter((k) => k !== 'id').slice(0, 8) : [];

  return (
    <AppShell moduleLabel="Report" areaLabel="Report" areaPath="/report">
      <div className="mx-auto max-w-6xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reports Dashboard</h1>
          <p className="text-xs text-slate-500">
            Cross-functional business reports · {preset === 'All' ? 'All Time' : preset}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === t.key ? 'bg-slate-900 text-white shadow-xs' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.icon}
              {t.key}
            </button>
          ))}
        </div>

        <DateFilterBar preset={preset} onPresetChange={setPreset} search={search} onSearchChange={setSearch} searchPlaceholder="Search records..." />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kpis.map((k) => (
            <KpiCard key={k.label} label={k.label} value={k.value} icon={<BarChart3 className="h-3.5 w-3.5" />} iconBg="bg-indigo-50 text-indigo-600" />
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              {tab} Detail ({currentRows.length})
            </h3>
            <ExportButtons filename={`report-${tab.toLowerCase().replace(/\s+/g, '-')}`} rows={currentRows} sheetName={tab} />
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  {cols.map((c) => (
                    <th key={c} className="px-2.5 py-2">{c.replace(/_/g, ' ')}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentRows.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    {cols.map((c) => (
                      <td key={c} className="px-2.5 py-2 text-slate-700">{String(row[c] ?? '')}</td>
                    ))}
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
