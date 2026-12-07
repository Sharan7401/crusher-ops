import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ScanLine } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

export default function GateEntryNew() {
  const navigate = useNavigate();
  const [vehicleNo, setVehicleNo] = useState('');
  const [driverName, setDriverName] = useState('');
  const [purpose, setPurpose] = useState('Raw Material Inward');
  const [material, setMaterial] = useState('Boulders');
  const [supplier, setSupplier] = useState('Annapurna Quarries');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const simulateScan = () => {
    const plates = ['TS09 GH 1122', 'MH12 AB 4521', 'AP29 KL 5566', 'TS07 EF 7788'];
    setVehicleNo(plates[Math.floor(Math.random() * plates.length)]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/gate-entries', {
        method: 'POST',
        body: JSON.stringify({
          vehicle_no: vehicleNo,
          driver_name: driverName,
          purpose,
          material,
          supplier_or_customer: supplier,
          remarks,
        }),
      });
      navigate('/weighbridge/pending-first');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell moduleLabel="New Gate Entry" backTo="/operations" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-4xl grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">New Gate Entry</h1>
          <p className="mt-0.5 text-xs text-slate-500">Register vehicle arrival at plant gate</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vehicle Number (Scan or Type) *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  placeholder="e.g. MH12 AB 4521"
                  className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={simulateScan}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <ScanLine className="h-4 w-4" />
                  Scan Plate
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Driver Name</label>
                <input type="text" value={driverName} onChange={(e) => setDriverName(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Purpose</label>
                <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {['Raw Material Inward', 'Finished Goods Dispatch', 'Spare / Part Inward', 'Fuel Delivery', 'Empty Vehicle In', 'Other'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Material</label>
                <input type="text" value={material} onChange={(e) => setMaterial(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Supplier / Party</label>
                <input type="text" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vehicle Photo</label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Camera className="h-4 w-4" />
                Capture Photo
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Remarks</label>
              <textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full rounded-xl border border-slate-200 p-2.5 text-sm" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => navigate('/operations')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                {saving ? 'Creating…' : 'Create Gate Entry'}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs h-fit">
          <h3 className="text-sm font-bold text-slate-900">How it works</h3>
          <ol className="mt-3 space-y-2.5 text-xs text-slate-600 list-decimal pl-4">
            <li>Scan or enter the vehicle number plate at the main gate.</li>
            <li>Capture vehicle and material photo for audit trail.</li>
            <li>Select inward or dispatch purpose and party details.</li>
            <li>Vehicle is queued automatically for First Weighment.</li>
            <li>Complete Second Weighment on exit to calculate net weight.</li>
          </ol>
        </div>
      </div>
    </AppShell>
  );
}
