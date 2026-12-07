import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

interface WeighbridgeConfig {
  tolerance_normal: number;
  tolerance_review: number;
  tolerance_critical: number;
  weighbridges: Array<{ id: string; code: string; capacity: string; location: string }>;
}

export default function WeighbridgeSettings() {
  const [cfg, setCfg] = useState<WeighbridgeConfig>({
    tolerance_normal: 1,
    tolerance_review: 3,
    tolerance_critical: 5,
    weighbridges: [],
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<WeighbridgeConfig>('/api/weighbridge/settings').then(setCfg).catch(() => {});
  }, []);

  const handleSave = async () => {
    await apiFetch('/api/weighbridge/settings', { method: 'PUT', body: JSON.stringify(cfg) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const addWb = () => {
    setCfg({
      ...cfg,
      weighbridges: [
        ...cfg.weighbridges,
        { id: `wb-${Date.now()}`, code: `WB-0${cfg.weighbridges.length + 1}`, capacity: '100t', location: 'Secondary Gate' },
      ],
    });
  };

  return (
    <AppShell moduleLabel="Weighbridge Settings" backTo="/weighbridge" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Weighbridge Settings</h1>
            <p className="text-xs text-slate-500">Tolerance bands and weighbridge hardware configuration</p>
          </div>
          <button onClick={handleSave} className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            Save Settings
          </button>
        </div>

        {saved && <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">Settings saved successfully.</div>}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Quantity Tolerance Bands (%)</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-700">Normal (%)</label>
              <input type="number" step="0.1" value={cfg.tolerance_normal} onChange={(e) => setCfg({ ...cfg, tolerance_normal: Number(e.target.value) })} className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-amber-700">Review (%)</label>
              <input type="number" step="0.1" value={cfg.tolerance_review} onChange={(e) => setCfg({ ...cfg, tolerance_review: Number(e.target.value) })} className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-rose-700">Critical (%)</label>
              <input type="number" step="0.1" value={cfg.tolerance_critical} onChange={(e) => setCfg({ ...cfg, tolerance_critical: Number(e.target.value) })} className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Weighbridges</h3>
            <button onClick={addWb} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Plus className="h-3.5 w-3.5" />
              Add Weighbridge
            </button>
          </div>
          <div className="space-y-2">
            {cfg.weighbridges.map((wb) => (
              <div key={wb.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs">
                <div>
                  <span className="font-bold text-slate-900">{wb.code}</span>
                  <span className="mx-2 text-slate-300">·</span>
                  <span>{wb.capacity}</span>
                  <span className="mx-2 text-slate-300">·</span>
                  <span className="text-slate-600">{wb.location}</span>
                </div>
                <button
                  onClick={() => setCfg({ ...cfg, weighbridges: cfg.weighbridges.filter((x) => x.id !== wb.id) })}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
