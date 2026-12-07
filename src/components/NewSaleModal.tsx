import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch, formatINR } from '../api/client';

interface NewSaleModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  customers: Array<{ id: string; name: string }>;
}

const PRODUCTS = [
  'Manufactured Sand',
  '40mm Aggregate',
  '20mm Aggregate',
  '10mm Aggregate',
  '6mm Aggregate',
  'GSB Mix',
  'Stone Dust',
  'WMM',
  'brick',
];

export default function NewSaleModal({ open, onClose, onCreated, customers }: NewSaleModalProps) {
  const nowCode = useMemo(() => {
    const d = new Date();
    return `S${d.toISOString().replace(/\D/g, '').slice(0, 14)}`;
  }, [open]);

  const [lorryNo, setLorryNo] = useState('');
  const [lorryName, setLorryName] = useState('');
  const [customerName, setCustomerName] = useState('Sharan');
  const [material, setMaterial] = useState('20mm Aggregate');
  const [unit, setUnit] = useState('10');
  const [rate, setRate] = useState('820');
  const [discount, setDiscount] = useState('0');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'bank' | 'mixed' | 'credit'>('cash');
  const [cash, setCash] = useState('8200');
  const [gpayUpi, setGpayUpi] = useState('0');
  const [bank, setBank] = useState('0');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const qtyNum = Number(unit) || 0;
  const rateNum = Number(rate) || 0;
  const discNum = Number(discount) || 0;
  const gross = qtyNum * rateNum;
  const net = Math.max(0, gross - discNum);
  const totalPaid = (Number(cash) || 0) + (Number(gpayUpi) || 0) + (Number(bank) || 0);
  const balanceDue = Math.max(0, net - totalPaid);

  const handleModeSelect = (mode: 'cash' | 'upi' | 'bank' | 'mixed' | 'credit') => {
    setPaymentMode(mode);
    if (mode === 'cash') {
      setCash(String(net));
      setGpayUpi('0');
      setBank('0');
    } else if (mode === 'upi') {
      setCash('0');
      setGpayUpi(String(net));
      setBank('0');
    } else if (mode === 'bank') {
      setCash('0');
      setGpayUpi('0');
      setBank(String(net));
    } else if (mode === 'credit') {
      setCash('0');
      setGpayUpi('0');
      setBank('0');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch('/api/sales', {
        method: 'POST',
        body: JSON.stringify({
          sale_no: nowCode,
          lorry_no: lorryNo || 'TS09 GH 1122',
          lorry_name: lorryName || 'Tipper',
          customer_name: customerName,
          material,
          unit: qtyNum,
          rate: rateNum,
          discount: discNum,
          payment_mode: paymentMode,
          cash: Number(cash) || 0,
          gpay_upi: Number(gpayUpi) || 0,
          bank: Number(bank) || 0,
          notes,
        }),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">New Sale</h3>
            <p className="text-xs text-slate-500">
              {nowCode} · {new Date().toLocaleString('en-IN')}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</div>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Lorry Number</label>
              <input
                type="text"
                value={lorryNo}
                onChange={(e) => setLorryNo(e.target.value)}
                placeholder="Search or type lorry no (e.g. TS09 GH 1122)"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Customer *</label>
              <select
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product *</label>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
              >
                {PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Lorry Name</label>
              <input
                type="text"
                value={lorryName}
                onChange={(e) => setLorryName(e.target.value)}
                placeholder="Optional lorry / fleet name"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Unit / Quantity *</label>
              <input
                type="number"
                step="0.01"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Rate *</label>
              <input
                type="number"
                step="0.01"
                required
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Discount (₹)</label>
              <input
                type="number"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
            <div>
              <div className="text-slate-500">Gross Amount</div>
              <div className="text-sm font-bold text-slate-900">{formatINR(gross)}</div>
            </div>
            <div>
              <div className="text-slate-500">Discount</div>
              <div className="text-sm font-bold text-amber-600">{formatINR(discNum)}</div>
            </div>
            <div>
              <div className="text-slate-500">Net Amount</div>
              <div className="text-sm font-bold text-emerald-700">{formatINR(net)}</div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Payment Mode</label>
            <div className="flex flex-wrap gap-2">
              {(['cash', 'upi', 'bank', 'mixed', 'credit'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeSelect(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                    paymentMode === m
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {m === 'upi' ? 'GPay/UPI' : m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Cash (₹)</label>
              <input
                type="number"
                value={cash}
                onChange={(e) => setCash(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">GPay / UPI (₹)</label>
              <input
                type="number"
                value={gpayUpi}
                onChange={(e) => setGpayUpi(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Bank (₹)</label>
              <input
                type="number"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs">
            <span>
              Total Paid: <strong className="text-emerald-700">{formatINR(totalPaid)}</strong>
            </span>
            <span>
              Balance Due: <strong className="text-rose-600">{formatINR(balanceDue)}</strong>
            </span>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional delivery or payment notes..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
