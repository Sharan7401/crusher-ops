import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';
import type { WeighmentEntry } from './WeighbridgeDashboard';

export default function SecondWeightForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<WeighmentEntry | null>(null);
  const [secondWeight, setSecondWeight] = useState('12.0');
  const [slipNo, setSlipNo] = useState('WB1-1002');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) apiFetch<WeighmentEntry>(`/api/gate-entries/${id}`).then((e) => {
      setEntry(e);
      setSecondWeight(e.first_weight_type === 'Loaded' ? '12.0' : '34.5');
    }).catch(() => {});
  }, [id]);

  if (!entry) {
    return (
      <AppShell moduleLabel="Second Weighment" backTo="/weighbridge/pending-second" areaLabel="Operations" areaPath="/operations">
        <div className="py-12 text-center text-sm text-slate-500">Loading weighment…</div>
      </AppShell>
    );
  }

  const w1 = Number(entry.first_weight || 0);
  const w2 = Number(secondWeight || 0);
  const gross = Math.max(w1, w2);
  const tare = Math.min(w1, w2);
  const net = Number((gross - tare).toFixed(2));
  const expected = entry.expected_weight || net;
  const diffPct = expected > 0 ? Number((Math.abs(net - expected) / expected * 100).toFixed(2)) : 0;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/gate-entries/${entry.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          second_weight: w2,
          second_slip_no: slipNo,
          second_time: new Date().toTimeString().slice(0, 5),
          net_weight: net,
          diff_pct: diffPct,
          status: 'completed',
        }),
      });
      navigate('/weighbridge/completed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="Second Weighment" backTo="/weighbridge/pending-second" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Second Weighment · {entry.vehicle_no} ({entry.entry_no})
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            First Weight: <strong>{w1}t</strong> ({entry.first_weight_type || 'Loaded'}) · {entry.material}
          </p>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Second Weight (tonnes) *</label>
              <input type="number" step="0.01" required value={secondWeight} onChange={(e) => setSecondWeight(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Slip Number *</label>
              <input type="text" required value={slipNo} onChange={(e) => setSlipNo(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
            <div><div className="text-slate-500">Gross Weight</div><div className="mt-1 text-base font-bold text-slate-900">{gross.toFixed(2)} t</div></div>
            <div><div className="text-slate-500">Tare Weight</div><div className="mt-1 text-base font-bold text-slate-900">{tare.toFixed(2)} t</div></div>
            <div><div className="text-slate-500">Net Weight</div><div className="mt-1 text-base font-bold text-emerald-700">{net.toFixed(2)} t</div></div>
            <div><div className="text-slate-500">Difference %</div><div className="mt-1 text-base font-bold text-blue-700">{diffPct}%</div></div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => navigate('/weighbridge/pending-second')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
              {saving ? 'Confirming…' : 'Confirm Second Weight'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
