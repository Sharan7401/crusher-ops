import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch, formatINR } from '../../api/client';

interface ReceiptData {
  id: string;
  purchase_code: string;
  raw_material: string;
  lorry_no: string;
  quantity: number;
  unit: string;
  rate_type: string;
  rate: number;
  slip_no: string;
  challan_no?: string;
  royalty_pass?: string;
  quarry_source?: string;
  transport: number;
  royalty: number;
  loading: number;
  unloading: number;
  weighbridge: number;
  labour: number;
  tax: number;
  other: number;
  discount: number;
  quality_deduction: number;
  waiting_charge_type: string;
  waiting_charge: number;
  approval_status: string;
}

const RATE_TYPES = [
  'Rate per Tonne',
  'Rate per Kilogram',
  'Rate per Cubic Metre',
  'Rate per Load',
  'Fixed Contract Rate',
  'Variable Quality-Based Rate',
];

const WAITING_TYPES = [
  'No Waiting Charge',
  'Manual Fixed Amount',
  'Hourly Rate',
  'Slab-Based Rate',
];

export default function ReceiptDetail() {
  const { id } = useParams();
  const [data, setData] = useState<ReceiptData | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (id) apiFetch<ReceiptData>(`/api/purchases/${id}`).then(setData).catch(() => {});
  }, [id]);

  if (!data) {
    return (
      <AppShell moduleLabel="Receipt Detail" backTo="/purchases/register" areaLabel="Purchases" areaPath="/purchases">
        <div className="py-12 text-center text-sm text-slate-500">Loading receipt…</div>
      </AppShell>
    );
  }

  const materialVal = data.quantity * data.rate;
  const charges =
    (Number(data.transport) || 0) +
    (Number(data.royalty) || 0) +
    (Number(data.loading) || 0) +
    (Number(data.unloading) || 0) +
    (Number(data.weighbridge) || 0) +
    (Number(data.labour) || 0) +
    (Number(data.tax) || 0) +
    (Number(data.other) || 0) +
    (Number(data.waiting_charge) || 0);
  const deductions = (Number(data.discount) || 0) + (Number(data.quality_deduction) || 0);
  const landedTotal = Math.max(0, materialVal + charges - deductions);

  const handleSave = async () => {
    const updated = await apiFetch<ReceiptData>(`/api/purchases/${data.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ ...data, gross: materialVal, total: landedTotal }),
    });
    setData(updated);
    setSavedMsg('Receipt cost details saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <AppShell moduleLabel="Receipt Detail" backTo="/purchases/register" areaLabel="Purchases" areaPath="/purchases">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {data.purchase_code} · {data.raw_material} · {data.lorry_no} · {data.quantity}t {data.approval_status}
            </h1>
            {savedMsg && <p className="mt-1 text-xs font-semibold text-emerald-600">{savedMsg}</p>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleSave} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Save Cost Details
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
          <h2 className="text-sm font-bold text-slate-900">Cost Details</h2>
          <div>
            <div className="mb-2 text-xs font-semibold text-slate-600">Rate Type</div>
            <div className="flex flex-wrap gap-2">
              {RATE_TYPES.map((rt) => (
                <label key={rt} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${data.rate_type === rt ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}>
                  <input type="radio" name="rateType" className="hidden" checked={data.rate_type === rt} onChange={() => setData({ ...data, rate_type: rt })} />
                  {rt}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Purchase Rate (₹)</label>
              <input type="number" value={data.rate} onChange={(e) => setData({ ...data, rate: Number(e.target.value) })} className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Bill / Slip #</label>
              <input value={data.slip_no} onChange={(e) => setData({ ...data, slip_no: e.target.value })} className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Challan #</label>
              <input value={data.challan_no || ''} onChange={(e) => setData({ ...data, challan_no: e.target.value })} className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Royalty Pass #</label>
              <input value={data.royalty_pass || ''} onChange={(e) => setData({ ...data, royalty_pass: e.target.value })} className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Quarry / Source</label>
              <input value={data.quarry_source || ''} onChange={(e) => setData({ ...data, quarry_source: e.target.value })} className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ['transport', 'Transport'],
                ['royalty', 'Royalty'],
                ['loading', 'Loading'],
                ['unloading', 'Unloading'],
                ['weighbridge', 'Weighbridge'],
                ['labour', 'Labour'],
                ['tax', 'Tax'],
                ['other', 'Other'],
                ['discount', 'Discount (-)'],
                ['quality_deduction', 'Quality Deduction (-)'],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">{label}</label>
                <input
                  type="number"
                  value={data[field]}
                  onChange={(e) => setData({ ...data, [field]: Number(e.target.value) })}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-slate-600">Waiting Charge Type</div>
            <div className="flex flex-wrap items-center gap-2">
              {WAITING_TYPES.map((wt) => (
                <label key={wt} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${data.waiting_charge_type === wt ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}>
                  <input type="radio" name="waitingType" className="hidden" checked={data.waiting_charge_type === wt} onChange={() => setData({ ...data, waiting_charge_type: wt })} />
                  {wt}
                </label>
              ))}
              <input
                type="number"
                value={data.waiting_charge}
                onChange={(e) => setData({ ...data, waiting_charge: Number(e.target.value) })}
                placeholder="₹ Waiting Charge"
                className="h-8 w-36 rounded-lg border border-slate-200 px-2.5 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-xs space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Landed Cost Summary</h3>
            <div className="flex justify-between"><span>Material Value</span><strong>{formatINR(materialVal)}</strong></div>
            <div className="flex justify-between"><span>Total Additional Charges</span><strong>{formatINR(charges)}</strong></div>
            <div className="flex justify-between text-amber-700"><span>Total Deductions</span><strong>-{formatINR(deductions)}</strong></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-blue-700"><span>Net Landed Cost</span><span>{formatINR(landedTotal)}</span></div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-xs space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Approval &amp; Linked Records</h3>
            <div className="flex justify-between"><span>Status</span><strong className="capitalize">{data.approval_status}</strong></div>
            <div className="flex justify-between"><span>Approval Level</span><strong>Plant Manager → Accounts → Owner</strong></div>
            <div className="flex justify-between"><span>Stock Update</span><strong className="text-emerald-600">Synced to Primary Yard</strong></div>
            <div className="pt-2">
              <Link to="/weighbridge" className="font-semibold text-blue-600 hover:underline">Weighment →</Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
