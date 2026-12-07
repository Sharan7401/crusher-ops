import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';
import type { StockItem } from './StockDashboard';

export default function NewStockEntry() {
  const navigate = useNavigate();
  const [items, setItems] = useState<StockItem[]>([]);
  const [itemType, setItemType] = useState<'Raw Material' | 'Finished Product'>('Finished Product');
  const [product, setProduct] = useState('20mm Aggregate');
  const [entryType, setEntryType] = useState<'Stock In' | 'Stock Out' | 'Adjustment'>('Stock In');
  const [quantity, setQuantity] = useState('50');
  const [unit, setUnit] = useState('ton');
  const [location, setLocation] = useState('Stockpile A');
  const [source, setSource] = useState('Manual Stock Entry');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ items: StockItem[] }>('/api/stocks').then((r) => setItems(r.items)).catch(() => {});
  }, []);

  const matching = items.filter((i) => i.item_type === itemType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/stocks/entry', {
        method: 'POST',
        body: JSON.stringify({
          item_type: itemType,
          product,
          entry_type: entryType,
          quantity: Number(quantity),
          unit,
          location,
          source,
        }),
      });
      navigate('/stocks');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="New Stock Entry" backTo="/stocks" areaLabel="Stocks" areaPath="/stocks">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">New Stock Entry</h1>
        <p className="mt-0.5 text-xs text-slate-500">Auto-numbered STK-2026-000011</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Item Type</label>
              <select
                value={itemType}
                onChange={(e) => {
                  const t = e.target.value as typeof itemType;
                  setItemType(t);
                  const first = items.find((i) => i.item_type === t);
                  if (first) setProduct(first.name);
                }}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="Raw Material">Raw Material</option>
                <option value="Finished Product">Finished Product</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product *</label>
              <select value={product} onChange={(e) => setProduct(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {matching.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Entry Type</label>
              <select value={entryType} onChange={(e) => setEntryType(e.target.value as typeof entryType)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="Stock In">Stock In</option>
                <option value="Stock Out">Stock Out</option>
                <option value="Adjustment">Adjustment</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity *</label>
              <input type="number" step="0.01" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Unit</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="ton">ton</option>
                <option value="cubic_meter">cubic_meter</option>
                <option value="brass">brass</option>
                <option value="kg">kg</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Reason / Source</label>
            <input type="text" value={source} onChange={(e) => setSource(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => navigate('/stocks')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-700">
              {saving ? 'Submitting…' : 'Submit Stock Entry'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
