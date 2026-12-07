import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';
import type { WeighmentEntry } from './WeighbridgeDashboard';

export default function FirstWeightForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<WeighmentEntry | null>(null);
  const [weight, setWeight] = useState('36.5');
  const [weightType, setWeightType] = useState<'Loaded' | 'Tare'>('Loaded');
  const [weighbridgeNo, setWeighbridgeNo] = useState('WB-01');
  const [slipNo, setSlipNo] = useState('WB1-1001');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) apiFetch<WeighmentEntry>(`/api/gate-entries/${id}`).then((e) => {
      setEntry(e);
      setWeighbridgeNo(e.weighbridge_no || 'WB-01');
    }).catch(() => {});
  }, [id]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entry) return;
    setSaving(true);
    try {
      await apiFetch(`/api/gate-entries/${entry.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          first_weight: Number(weight),
          first_weight_type: weightType,
          weighbridge_no: weighbridgeNo,
          first_slip_no: slipNo,
          first_time: new Date().toTimeString().slice(0, 5),
          status: 'pending_second',
        }),
      });
      navigate('/weighbridge/pending-second');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="First Weighment" backTo="/weighbridge/pending-first" areaLabel="Operations" areaPath="/operations">
      {!entry ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading weighment…</div>
      ) : (
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">
            First Weighment · {entry.vehicle_no} ({entry.entry_no})
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {entry.purpose} · {entry.material} · {entry.supplier_or_customer}
          </p>

          <form onSubmit={handleConfirm} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Weight (tonnes) *</label>
                <input type="number" step="0.01" required value={weight} onChange={(e) => setWeight(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Weight Type</label>
                <select value={weightType} onChange={(e) => setWeightType(e.target.value as 'Loaded' | 'Tare')} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Loaded">Loaded Weight (Gross)</option>
                  <option value="Tare">Empty Weight (Tare)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Weighbridge #</label>
                <select value={weighbridgeNo} onChange={(e) => setWeighbridgeNo(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="WB-01">WB-01 · Plant Gate (100t)</option>
                  <option value="WB-02">WB-02 · Yard (80t)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Slip Number *</label>
                <input type="text" required value={slipNo} onChange={(e) => setSlipNo(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Camera className="h-4 w-4" />
                Capture Vehicle Photo
                <input type="file" accept="image/*" className="hidden" />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Camera className="h-4 w-4" />
                Capture Slip Photo
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => navigate('/weighbridge/pending-first')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                {saving ? 'Confirming…' : 'Confirm First Weight'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
