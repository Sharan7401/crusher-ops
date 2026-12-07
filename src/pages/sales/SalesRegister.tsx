import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Plus } from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import ExportButtons from '../../components/ExportButtons';
import NewSaleModal from '../../components/NewSaleModal';
import { apiFetch, formatINR } from '../../api/client';
import type { SaleItem } from './SalesDashboard';

export default function SalesRegister() {
  const navigate = useNavigate();
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');
  const [newSaleOpen, setNewSaleOpen] = useState(false);

  const load = () => {
    apiFetch<SaleItem[]>('/api/sales').then(setSales).catch(() => {});
    apiFetch<Array<{ id: string; name: string }>>('/api/customers').then(setCustomers).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (!matchesDatePreset(s.date, preset)) return false;
      if (!q) return true;
      return `${s.sale_no} ${s.customer_name} ${s.lorry_no} ${s.lorry_name} ${s.material}`.toLowerCase().includes(q);
    });
  }, [sales, preset, search]);

  return (
    <AppShell moduleLabel="Sales Register" backTo="/sales/dashboard" areaLabel="Sales" areaPath="/sales/dashboard">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Sales Register</h1>
            <p className="text-xs text-slate-500">{filtered.length} entries</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/sales/dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <ExportButtons
              filename="sales-register"
              sheetName="Sales"
              rows={filtered.map((s, i) => ({
                'S.No': i + 1,
                Date: s.date,
                Time: s.time,
                Customer: s.customer_name,
                'Lorry No': s.lorry_no,
                'Lorry Name': s.lorry_name,
                Material: s.material,
                Unit: s.unit,
                Rate: s.rate,
                Gross: s.gross,
                Discount: s.discount,
                'Net Amount': s.net_amount,
                Cash: s.cash,
                'GPay/UPI': s.gpay_upi,
                Bank: s.bank,
                'Total Paid': s.total_paid,
                Balance: s.balance,
                'Payment Status': s.payment_status,
                'Created By': s.created_by,
              }))}
            />
            <button
              onClick={() => setNewSaleOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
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
          searchPlaceholder="Search customer, lorry, material…"
        />

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-3">S.No</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Time</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Lorry No</th>
                  <th className="px-3 py-3">Lorry Name</th>
                  <th className="px-3 py-3">Material</th>
                  <th className="px-3 py-3 text-right">Unit</th>
                  <th className="px-3 py-3 text-right">Rate</th>
                  <th className="px-3 py-3 text-right">Gross</th>
                  <th className="px-3 py-3 text-right">Discount</th>
                  <th className="px-3 py-3 text-right">Net Amount</th>
                  <th className="px-3 py-3 text-right">Cash</th>
                  <th className="px-3 py-3 text-right">GPay/UPI</th>
                  <th className="px-3 py-3 text-right">Bank</th>
                  <th className="px-3 py-3 text-right">Total Paid</th>
                  <th className="px-3 py-3 text-right">Balance</th>
                  <th className="px-3 py-3">Payment Status</th>
                  <th className="px-3 py-3">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s, idx) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/sales/sale/${s.id}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5 text-slate-700">{s.date}</td>
                    <td className="px-3 py-2.5 text-slate-500">{s.time}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{s.customer_name}</td>
                    <td className="px-3 py-2.5 text-slate-700">{s.lorry_no}</td>
                    <td className="px-3 py-2.5 text-slate-600">{s.lorry_name}</td>
                    <td className="px-3 py-2.5 text-slate-800">{s.material}</td>
                    <td className="px-3 py-2.5 text-right">{s.unit}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(s.rate)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(s.gross)}</td>
                    <td className="px-3 py-2.5 text-right text-amber-600">{formatINR(s.discount)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">{formatINR(s.net_amount)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(s.cash)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(s.gpay_upi)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(s.bank)}</td>
                    <td className="px-3 py-2.5 text-right text-emerald-700">{formatINR(s.total_paid)}</td>
                    <td className="px-3 py-2.5 text-right text-rose-600">{formatINR(s.balance)}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          s.payment_status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.payment_status === 'partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {s.payment_status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{s.created_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <NewSaleModal open={newSaleOpen} onClose={() => setNewSaleOpen(false)} onCreated={load} customers={customers} />
    </AppShell>
  );
}
