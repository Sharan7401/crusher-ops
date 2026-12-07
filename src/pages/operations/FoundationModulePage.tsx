import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database } from 'lucide-react';
import AppShell from '../../components/AppShell';
import { apiFetch } from '../../api/client';

interface FoundationProps {
  title: string;
  subtitle: string;
  moduleLabel?: string;
  backTo?: string;
  showApprovals?: boolean;
  showProduction?: boolean;
}

interface ApprovalItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  amount_label: string;
  requested_by: string;
  date: string;
  status: string;
}

interface ProductionItem {
  id: string;
  shift_code: string;
  date: string;
  shift: string;
  raw_material: string;
  raw_consumed: number;
  output_product: string;
  output_qty: number;
  wastage_qty: number;
  machine_hours: number;
  supervisor: string;
  status: string;
}

export default function FoundationModulePage({
  title,
  subtitle,
  moduleLabel = 'Operations',
  backTo = '/operations',
  showApprovals = false,
  showProduction = false,
}: FoundationProps) {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [production, setProduction] = useState<ProductionItem[]>([]);

  useEffect(() => {
    if (showApprovals) {
      apiFetch<ApprovalItem[]>('/api/approvals').then(setApprovals).catch(() => {});
    }
    if (showProduction) {
      apiFetch<ProductionItem[]>('/api/production').then(setProduction).catch(() => {});
    }
  }, [showApprovals, showProduction]);

  const handleApproval = async (id: string, status: 'approved' | 'rejected') => {
    await apiFetch(`/api/approvals/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  return (
    <AppShell moduleLabel={moduleLabel} backTo={backTo} areaLabel={moduleLabel} areaPath={backTo}>
      <div className="mx-auto max-w-5xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Foundation Ready · Database Connected</div>
              <div className="text-xs text-slate-500">
                This module is part of the system foundation. Live records and approvals are connected to the API.
              </div>
            </div>
          </div>
        </div>

        {showApprovals && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Approval Queue ({approvals.length})</h3>
            <div className="space-y-2.5">
              {approvals.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500">
                      {a.subtitle} · {a.requested_by} · {a.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                      {a.status}
                    </span>
                    {a.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApproval(a.id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(a.id, 'rejected')}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showProduction && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Production Shifts ({production.length})</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400">
                    <th className="py-2">Shift Code</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Shift</th>
                    <th className="py-2">Raw Material</th>
                    <th className="py-2 text-right">Consumed</th>
                    <th className="py-2">Output Product</th>
                    <th className="py-2 text-right">Output</th>
                    <th className="py-2 text-right">Hours</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {production.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 font-semibold text-slate-900">{p.shift_code}</td>
                      <td className="py-2.5">{p.date}</td>
                      <td className="py-2.5">{p.shift}</td>
                      <td className="py-2.5">{p.raw_material}</td>
                      <td className="py-2.5 text-right">{p.raw_consumed}t</td>
                      <td className="py-2.5 font-medium">{p.output_product}</td>
                      <td className="py-2.5 text-right font-semibold text-emerald-700">{p.output_qty}t</td>
                      <td className="py-2.5 text-right">{p.machine_hours}h</td>
                      <td className="py-2.5 capitalize">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
