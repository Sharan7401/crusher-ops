import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

const CATEGORIES = ['fuel', 'maintenance', 'salary', 'utility', 'transport', 'office', 'misc', 'spare', 'raw material'];

export default function NewExpenseEntry() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('fuel');
  const [amount, setAmount] = useState('');
  const [particulars, setParticulars] = useState('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI / GPay' | 'Bank Transfer' | 'Cheque'>('Cash');
  const [vendor, setVendor] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/expenses', {
        method: 'POST',
        body: JSON.stringify({
          category,
          amount: Number(amount),
          particulars,
          payment_mode: paymentMode,
          vendor,
          vehicle_no: vehicleNo,
          notes,
        }),
      });
      navigate('/expenses');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="New Expense Entry" backTo="/expenses" areaLabel="Expenses" areaPath="/expenses">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">New Expense Entry</h1>
        <p className="mt-0.5 text-xs text-slate-500">Auto-generated code EXP-2026-000044</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">Category *</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    category === c ? 'bg-amber-600 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Amount (₹) *</label>
              <input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Method</label>
              <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as typeof paymentMode)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="Cash">Cash</option>
                <option value="UPI / GPay">UPI / GPay</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Particulars / Description *</label>
            <input type="text" required value={particulars} onChange={(e) => setParticulars(e.target.value)} placeholder="e.g. Diesel refill for tipper" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Paid To</label>
              <input type="text" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Vendor / Payee" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vehicle Number (if applicable)</label>
              <input type="text" value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} placeholder="e.g. TS07 EF 7788" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Bill / Receipt Image (optional)</label>
            <input type="file" accept="image/*,.pdf" className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-slate-200 p-2.5 text-sm" />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => navigate('/expenses')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700">
              {saving ? 'Submitting…' : 'Submit Expense'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
