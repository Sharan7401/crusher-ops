import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/AppShell';
import DateFilterBar, { DatePreset, matchesDatePreset } from '../../components/DateFilterBar';
import ExportButtons from '../../components/ExportButtons';
import { apiFetch } from '../../api/client';
import type { StockMovement } from './StockDashboard';

export default function StockLedger() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [preset, setPreset] = useState<DatePreset>('All');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [itemType, setItemType] = useState('');
  const [movType, setMovType] = useState('');

  useEffect(() => {
    apiFetch<{ movements: StockMovement[] }>('/api/stocks').then((r) => setMovements(r.movements)).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (!matchesDatePreset(m.date, preset)) return false;
      if (itemType && m.item_type !== itemType) return false;
      if (movType && m.movement_type !== movType) return false;
      if (!q) return true;
      return `${m.reference} ${m.material} ${m.from_location} ${m.to_location} ${m.source}`.toLowerCase().includes(q);
    });
  }, [movements, preset, search, itemType, movType]);

  return (
    <AppShell moduleLabel="Stock Ledger" backTo="/stocks" areaLabel="Stocks" areaPath="/stocks">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Stock Ledger</h1>
            <p className="text-xs text-slate-500">{filtered.length} ledger movements</p>
          </div>
          <ExportButtons filename="stock-ledger" rows={filtered as unknown as Record<string, unknown>[]} />
        </div>

        <DateFilterBar
          preset={preset}
          onPresetChange={setPreset}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search item, reference, location…"
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((v) => !v)}
        />

        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
            <select value={itemType} onChange={(e) => setItemType(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Item Types</option>
              <option value="Raw Material">Raw Material</option>
              <option value="Finished Product">Finished Product</option>
              <option value="Spare">Spare</option>
              <option value="Fuel">Fuel</option>
            </select>
            <select value={movType} onChange={(e) => setMovType(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs">
              <option value="">All Movement Types</option>
              <option value="Stock In">Stock In</option>
              <option value="Stock Out">Stock Out</option>
              <option value="Adjustment">Adjustment</option>
              <option value="Transfer">Transfer</option>
            </select>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3">S.No</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Reference</th>
                  <th className="px-3 py-3">Material/Product</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Movement</th>
                  <th className="px-3 py-3 text-right">Stock In</th>
                  <th className="px-3 py-3 text-right">Stock Out</th>
                  <th className="px-3 py-3 text-right">Running Qty</th>
                  <th className="px-3 py-3">Unit</th>
                  <th className="px-3 py-3">From</th>
                  <th className="px-3 py-3">To</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3">Created By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5">{m.date}</td>
                    <td className="px-3 py-2.5 font-semibold text-violet-700">{m.reference}</td>
                    <td className="px-3 py-2.5 font-medium">{m.material}</td>
                    <td className="px-3 py-2.5">{m.item_type}</td>
                    <td className="px-3 py-2.5">{m.movement_type}</td>
                    <td className="px-3 py-2.5 text-right text-emerald-700">{m.stock_in}</td>
                    <td className="px-3 py-2.5 text-right text-rose-600">{m.stock_out}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{m.running_qty}</td>
                    <td className="px-3 py-2.5 text-slate-500">{m.unit}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.from_location}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.to_location}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.source}</td>
                    <td className="px-3 py-2.5 text-slate-500">{m.created_by}</td>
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
