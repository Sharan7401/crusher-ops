import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Plus } from 'lucide-react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch, formatINR } from '../../api/client';
import type { PurchaseItem } from './PurchaseDashboard';

export default function PurchaseRegister() {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch<PurchaseItem[]>('/api/purchases').then(setPurchases).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      if (!matchesDatePreset(p.date, preset)) return false;
      if (!q) return true;
      return `${p.purchase_code} ${p.supplier} ${p.lorry_no} ${p.raw_material}`.toLowerCase().includes(q);
    });
  }, [purchases, preset, search]);

  return (
    <AppShell moduleLabel="Purchase Register" backTo="/purchases" areaLabel="Purchases" areaPath="/purchases">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Purchase Register</h1>
            <p className="text-xs text-slate-500">{filtered.length} entries</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/purchases" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <ExportButtons filename="purchase-register" rows={filtered as unknown as Record<string, unknown>[]} />
            <Link to="/purchases/entry" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" />
              New Purchase
            </Link>
          </div>
        </div>

        <DateFilterBar preset={preset} onPresetChange={setPreset} search={search} onSearchChange={setSearch} searchPlaceholder="Search purchase code, supplier, lorry…" />

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3">S.No</th>
                  <th className="px-3 py-3">Purchase Code</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Time</th>
                  <th className="px-3 py-3">Supplier</th>
                  <th className="px-3 py-3">Lorry No</th>
                  <th className="px-3 py-3">Driver</th>
                  <th className="px-3 py-3">Slip/Bill No</th>
                  <th className="px-3 py-3">Raw Material</th>
                  <th className="px-3 py-3 text-right">Quantity</th>
                  <th className="px-3 py-3 text-right">Rate</th>
                  <th className="px-3 py-3 text-right">Gross</th>
                  <th className="px-3 py-3 text-right">Transport</th>
                  <th className="px-3 py-3 text-right">Total</th>
                  <th className="px-3 py-3">Payment Status</th>
                  <th className="px-3 py-3">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p, idx) => (
                  <tr key={p.id} onClick={() => navigate(`/raw-materials/receipts/${p.id}`)} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-semibold text-blue-600">{p.purchase_code}</td>
                    <td className="px-3 py-2.5">{p.date}</td>
                    <td className="px-3 py-2.5 text-slate-500">{p.time}</td>
                    <td className="px-3 py-2.5 font-medium">{p.supplier}</td>
                    <td className="px-3 py-2.5">{p.lorry_no}</td>
                    <td className="px-3 py-2.5">{p.driver}</td>
                    <td className="px-3 py-2.5">{p.slip_no}</td>
                    <td className="px-3 py-2.5">{p.raw_material}</td>
                    <td className="px-3 py-2.5 text-right">{p.quantity}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(p.rate)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(p.gross)}</td>
                    <td className="px-3 py-2.5 text-right">{formatINR(p.transport)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(p.total)}</td>
                    <td className="px-3 py-2.5 capitalize">{p.payment_status}</td>
                    <td className="px-3 py-2.5 text-slate-500">{p.created_by}</td>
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
