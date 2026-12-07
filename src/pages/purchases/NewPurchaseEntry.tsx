import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch, formatINR } from '../../api/client';

export default function NewPurchaseEntry() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState<Array<{ id: string; name: string }>>([]);
  const [supplier, setSupplier] = useState('Annapurna Quarries');
  const [lorryNo, setLorryNo] = useState('');
  const [driver, setDriver] = useState('');
  const [rawMaterial, setRawMaterial] = useState('Boulders');
  const [quantity, setQuantity] = useState('25');
  const [rate, setRate] = useState('380');
  const [transport, setTransport] = useState('3500');
  const [royalty, setRoyalty] = useState('1100');
  const [other, setOther] = useState('0');
  const [slipNo, setSlipNo] = useState('');
  const [challanNo, setChallanNo] = useState('');
  const [royaltyPass, setRoyaltyPass] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<Array<{ id: string; name: string }>>('/api/suppliers').then(setSuppliers).catch(() => {});
  }, []);

  const matVal = (Number(quantity) || 0) * (Number(rate) || 0);
  const landed = matVal + (Number(transport) || 0) + (Number(royalty) || 0) + (Number(other) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/purchases', {
        method: 'POST',
        body: JSON.stringify({
          supplier,
          lorry_no: lorryNo,
          driver,
          raw_material: rawMaterial,
          quantity: Number(quantity),
          rate: Number(rate),
          transport: Number(transport),
          royalty: Number(royalty),
          other: Number(other),
          slip_no: slipNo,
          challan_no: challanNo,
          royalty_pass: royaltyPass,
          notes,
        }),
      });
      navigate('/purchases');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="New Purchase Entry" backTo="/purchases" areaLabel="Purchases" areaPath="/purchases">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">New Purchase Entry</h1>
        <p className="mt-0.5 text-xs text-slate-500">Auto-numbered raw material inward receipt</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">1. Supplier</h3>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {suppliers.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">2. Lorry / Vehicle</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input value={lorryNo} onChange={(e) => setLorryNo(e.target.value)} placeholder="Lorry Number" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input value={driver} onChange={(e) => setDriver(e.target.value)} placeholder="Driver Name" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">3. Material &amp; Pricing</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select value={rawMaterial} onChange={(e) => setRawMaterial(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {['Boulders', 'Gravel', 'WMM Mix Material', 'River Sand', 'Quarry Dust', 'sakka'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input type="number" step="0.01" required value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Quantity *" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="number" step="0.01" required value={rate} onChange={(e) => setRate(e.target.value)} placeholder="Rate (₹) *" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="number" value={transport} onChange={(e) => setTransport(e.target.value)} placeholder="Transport (₹)" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="number" value={royalty} onChange={(e) => setRoyalty(e.target.value)} placeholder="Royalty (₹)" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="number" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Other (₹)" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <div className="mt-3 flex flex-wrap gap-6 rounded-xl bg-slate-50 p-3 text-xs">
              <div>Material Value: <strong className="text-slate-900">{formatINR(matVal)}</strong></div>
              <div>Total Landed Cost: <strong className="text-blue-700">{formatINR(landed)}</strong></div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Bill Details (optional)</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input value={slipNo} onChange={(e) => setSlipNo(e.target.value)} placeholder="Bill Number" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input value={challanNo} onChange={(e) => setChallanNo(e.target.value)} placeholder="Challan Number" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
              <input value={royaltyPass} onChange={(e) => setRoyaltyPass(e.target.value)} placeholder="Royalty Pass" className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes" className="mt-3 w-full rounded-xl border border-slate-200 p-2.5 text-sm" />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => navigate('/purchases')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              {saving ? 'Submitting…' : 'Submit Purchase'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
