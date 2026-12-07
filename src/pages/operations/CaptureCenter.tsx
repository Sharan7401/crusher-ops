import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, ScanLine } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

interface GateItem {
  id: string;
  entry_no: string;
  vehicle_no: string;
  purpose: string;
  material: string;
  entry_time: string;
  status: string;
}

export default function CaptureCenter() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<GateItem[]>([]);
  const [detectedPlate, setDetectedPlate] = useState('TS09 GH 1122');

  const load = () => {
    apiFetch<GateItem[]>('/api/gate-entries').then(setEntries).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleScan = () => {
    const plates = ['TS09 GH 1122', 'MH14 CD 9982', 'AP29 KL 5566', 'TS08 CD 2200'];
    setDetectedPlate(plates[Math.floor(Math.random() * plates.length)]);
  };

  const handleQuickCreate = async () => {
    await apiFetch('/api/gate-entries', {
      method: 'POST',
      body: JSON.stringify({ vehicle_no: detectedPlate, purpose: 'Raw Material Inward', material: 'Boulders' }),
    });
    load();
  };

  return (
    <AppShell moduleLabel="Capture Center" backTo="/operations" areaLabel="Operations" areaPath="/operations">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Capture Center</h1>
            <p className="text-xs text-slate-500">ANPR number plate scanner, truck &amp; material photo capture</p>
          </div>
          <Link to="/gate/vehicle-entry" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Full Entry Form
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Number Plate Scanner</h3>
            <div className="rounded-xl bg-slate-900 p-4 text-center text-white">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Detected Plate</div>
              <div className="mt-1 font-mono text-lg font-bold tracking-widest">{detectedPlate}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleScan} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <ScanLine className="h-3.5 w-3.5" />
                Scan Plate
              </button>
              <button onClick={handleQuickCreate} className="flex-1 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                Create Gate Entry
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Vehicle Photo</h3>
            <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
              Gate Camera 01 Ready
            </div>
            <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Camera className="h-3.5 w-3.5" />
              Capture Truck
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Material Photo</h3>
            <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
              Top-Down Hopper Cam Ready
            </div>
            <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Camera className="h-3.5 w-3.5" />
              Capture Material
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Recent Gate Entries ({entries.length})</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                  <th className="py-2">Entry No</th>
                  <th className="py-2">Vehicle</th>
                  <th className="py-2">Purpose</th>
                  <th className="py-2">Material</th>
                  <th className="py-2">Time</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((e) => (
                  <tr key={e.id} onClick={() => navigate('/weighbridge/pending-first')} className="cursor-pointer hover:bg-slate-50">
                    <td className="py-2.5 font-semibold text-slate-900">{e.entry_no}</td>
                    <td className="py-2.5 font-medium">{e.vehicle_no}</td>
                    <td className="py-2.5 text-slate-600">{e.purpose}</td>
                    <td className="py-2.5 text-slate-600">{e.material}</td>
                    <td className="py-2.5 text-slate-500">{e.entry_time}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-blue-700">
                        {e.status.replace(/_/g, ' ')}
                      </span>
                    </td>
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
