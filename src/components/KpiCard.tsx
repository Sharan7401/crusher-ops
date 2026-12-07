import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  iconBg?: string;
}

export default function KpiCard({ label, value, subtext, icon, iconBg = 'bg-slate-100 text-slate-600' }: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:shadow-sm">
      <div className="flex items-center gap-2">
        {icon && (
          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
            {icon}
          </div>
        )}
        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>
      <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">{value}</div>
      {subtext && <div className="mt-0.5 text-[11px] text-slate-400">{subtext}</div>}
    </div>
  );
}
