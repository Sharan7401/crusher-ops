import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { apiFetch, formatINR } from '../../api/client';
import type { SaleItem } from './SalesDashboard';

export default function SaleDetail() {
  const { id } = useParams();
  const [sale, setSale] = useState<SaleItem | null>(null);

  useEffect(() => {
    if (id) apiFetch<SaleItem>(`/api/sales/${id}`).then(setSale).catch(() => {});
  }, [id]);

  return (
    <AppShell moduleLabel="Sale Detail" backTo="/sales/register" areaLabel="Sales" areaPath="/sales/dashboard">
      {!sale ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading sale details…</div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900">{sale.sale_no}</h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    sale.balance > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {sale.balance > 0 ? 'Outstanding' : 'Settled'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {sale.date} · {sale.time} · Created by {sale.created_by} · Status: {sale.status}
              </p>
            </div>
            <Link to="/sales/register" className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Back to Register
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Customer</div>
              <div className="mt-2 text-base font-bold text-slate-900">{sale.customer_name}</div>
              <div className="mt-1 text-xs text-slate-500">Phone: {sale.phone || '9848011223'}</div>
              <Link to="/sales/customers" className="mt-3 inline-block text-xs font-semibold text-emerald-600 hover:underline">
                View Customer Sheet →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Lorry</div>
              <div className="mt-2 text-base font-bold text-slate-900">
                {sale.lorry_no} {sale.lorry_name ? `(${sale.lorry_name})` : ''}
              </div>
              <div className="mt-1 text-xs text-slate-500">L: 2 · B: 2 · H: 2 · CFT: 8</div>
              <Link to="/sales/lorries" className="mt-3 inline-block text-xs font-semibold text-emerald-600 hover:underline">
                Lorry Directory →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Product &amp; Sale Calculation</div>
            <div className="mt-2 text-sm font-bold text-slate-900">{sale.material} · ton</div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-5">
              <div><div className="text-slate-500">Quantity</div><div className="mt-1 font-bold text-slate-900">{sale.unit}</div></div>
              <div><div className="text-slate-500">Rate</div><div className="mt-1 font-bold text-slate-900">{formatINR(sale.rate)}</div></div>
              <div><div className="text-slate-500">Gross Amount</div><div className="mt-1 font-bold text-slate-900">{formatINR(sale.gross)}</div></div>
              <div><div className="text-slate-500">Discount</div><div className="mt-1 font-bold text-amber-600">{formatINR(sale.discount)}</div></div>
              <div><div className="text-slate-500">Net Amount</div><div className="mt-1 font-bold text-emerald-700">{formatINR(sale.net_amount)}</div></div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Payment</div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-5">
              <div><div className="text-slate-500">Mode</div><div className="mt-1 font-bold capitalize text-slate-900">{sale.payment_mode}</div></div>
              <div><div className="text-slate-500">Cash</div><div className="mt-1 font-bold text-slate-900">{formatINR(sale.cash)}</div></div>
              <div><div className="text-slate-500">GPay / UPI</div><div className="mt-1 font-bold text-slate-900">{formatINR(sale.gpay_upi)}</div></div>
              <div><div className="text-slate-500">Total Paid</div><div className="mt-1 font-bold text-emerald-700">{formatINR(sale.total_paid)}</div></div>
              <div><div className="text-slate-500">Balance Due</div><div className="mt-1 font-bold text-rose-600">{formatINR(sale.balance)}</div></div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
