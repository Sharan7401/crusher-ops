import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch, formatINR } from '../../api/client';

export default function NewSalesOrderPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [customer, setCustomer] = useState('Sharan');
  const [product, setProduct] = useState('20mm Aggregate');
  const [qty, setQty] = useState('100');
  const [rate, setRate] = useState('820');
  const [delivery, setDelivery] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<Array<{ id: string; name: string }>>('/api/customers').then(setCustomers).catch(() => {});
  }, []);

  const total = (Number(qty) || 0) * (Number(rate) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/sales-orders', {
        method: 'POST',
        body: JSON.stringify({ customer, product, qty: Number(qty), rate: Number(rate), delivery }),
      });
      navigate('/sales/customers');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="New Sales Order" backTo="/" areaLabel="Sales" areaPath="/sales/dashboard">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">New Sales Order</h1>
        <p className="mt-1 text-xs text-slate-500">Create a customer sales order for dispatch scheduling</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Customer *</label>
              <select
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {customers.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product *</label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {['20mm Aggregate', '40mm Aggregate', '10mm Aggregate', '6mm Aggregate', 'Manufactured Sand', 'GSB Mix', 'Stone Dust', 'WMM'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity (ton) *</label>
              <input type="number" required value={qty} onChange={(e) => setQty(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Rate (₹/ton) *</label>
              <input type="number" required value={rate} onChange={(e) => setRate(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Expected Delivery</label>
              <input type="date" value={delivery} onChange={(e) => setDelivery(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs">
            Estimated Order Value: <strong className="text-slate-900">{formatINR(total)}</strong> (Incl. 5% GST: <strong>{formatINR(Math.round(total * 1.05))}</strong>)
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => navigate('/')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
              {saving ? 'Creating…' : 'Create Sales Order'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
