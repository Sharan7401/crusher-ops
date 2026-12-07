import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Plus,
  Settings,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Users,
  Wallet,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';

interface SummaryData {
  sales: { todaySales: number; pendingOrders: number; outstandingReceivables: number; dispatchesToday: number };
  purchases: { materialReceived: number; supplierPayables: number; pendingApprovals: number; activeSuppliers: number };
  expenses: { expensesToday: number; pendingApprovals: number; thisMonth: number; fuelExpenses: number };
  stocks: { rawMaterials: number; finishedProducts: number; lowStock: number; ledgerEntries: number };
  report: { invoices: number; receipts: number; expenses: number; production: number };
  operations: { vehiclesInside: number; productionToday: number; stockItems: number; activeAlerts: number };
}

export default function HomePage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<SummaryData | null>(null);

  useEffect(() => {
    apiFetch<SummaryData>('/api/summary').then(setSummary).catch(() => {});
  }, []);

  const cards = [
    {
      title: 'Sales',
      subtitle: 'Customers, orders, dispatch, invoices & collections',
      to: '/sales/dashboard',
      gradient: 'from-emerald-500 to-emerald-600',
      icon: <ShoppingCart className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Today Sales', value: summary?.sales.todaySales ?? 2 },
        { label: 'Pending Orders', value: summary?.sales.pendingOrders ?? 2, pill: 'bg-amber-50 text-amber-700' },
        { label: 'Outstanding Receivables', value: summary?.sales.outstandingReceivables ?? 0 },
        { label: 'Dispatches Today', value: summary?.sales.dispatchesToday ?? 1, pill: 'bg-blue-50 text-blue-700' },
      ],
    },
    {
      title: 'Purchases',
      subtitle: 'Suppliers, raw-material receipts, quality & payables',
      to: '/purchases',
      gradient: 'from-blue-500 to-blue-600',
      icon: <ShoppingBag className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Material Received', value: summary?.purchases.materialReceived ?? 14, pill: 'bg-blue-50 text-blue-700' },
        { label: 'Supplier Payables', value: summary?.purchases.supplierPayables ?? 0 },
        { label: 'Pending Approvals', value: summary?.purchases.pendingApprovals ?? 2, pill: 'bg-amber-50 text-amber-700' },
        { label: 'Active Suppliers', value: summary?.purchases.activeSuppliers ?? 8 },
      ],
    },
    {
      title: 'Expenses',
      subtitle: 'All operating costs, bills & approvals',
      to: '/expenses',
      gradient: 'from-amber-500 to-amber-600',
      icon: <Wallet className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Expenses Today', value: summary?.expenses.expensesToday ?? 17 },
        { label: 'Pending Approvals', value: summary?.expenses.pendingApprovals ?? 5, pill: 'bg-amber-50 text-amber-700' },
        { label: 'This Month', value: summary?.expenses.thisMonth ?? 17, pill: 'bg-blue-50 text-blue-700' },
        { label: 'Fuel Expenses', value: summary?.expenses.fuelExpenses ?? 5 },
      ],
    },
    {
      title: 'Stocks',
      subtitle: 'Raw material & finished product inventory, ledger and movements',
      to: '/stocks',
      gradient: 'from-violet-500 to-violet-600',
      icon: <Boxes className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Raw Materials', value: summary?.stocks.rawMaterials ?? 6, pill: 'bg-blue-50 text-blue-700' },
        { label: 'Finished Products', value: summary?.stocks.finishedProducts ?? 12 },
        { label: 'Low Stock', value: summary?.stocks.lowStock ?? 0, pill: 'bg-amber-50 text-amber-700' },
        { label: 'Ledger Entries', value: summary?.stocks.ledgerEntries ?? 11, pill: 'bg-violet-50 text-violet-700' },
      ],
    },
    {
      title: 'Report',
      subtitle: 'Cross-functional read-only views across the business',
      to: '/report',
      gradient: 'from-indigo-500 to-indigo-600',
      icon: <BarChart3 className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Invoices', value: summary?.report.invoices ?? 8 },
        { label: 'Receipts', value: summary?.report.receipts ?? 14, pill: 'bg-blue-50 text-blue-700' },
        { label: 'Expenses', value: summary?.report.expenses ?? 0 },
        { label: 'Production', value: summary?.report.production ?? 8 },
      ],
    },
    {
      title: 'Operations',
      subtitle: 'Gate, weighbridge, production, stock, fleet & people',
      to: '/operations',
      gradient: 'from-slate-700 to-slate-800',
      icon: <Settings className="h-5 w-5 text-white" />,
      kpis: [
        { label: 'Vehicles Inside', value: summary?.operations.vehiclesInside ?? 9, pill: 'bg-blue-50 text-blue-700' },
        { label: 'Production Today', value: summary?.operations.productionToday ?? 8 },
        { label: 'Stock Items', value: summary?.operations.stockItems ?? 12 },
        { label: 'Active Alerts', value: summary?.operations.activeAlerts ?? 3, pill: 'bg-rose-50 text-rose-700' },
      ],
    },
  ];

  return (
    <AppShell showCompanySelectors>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero Greeting */}
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Shield className="h-3.5 w-3.5 text-slate-400" />
            <span>{user?.role?.toUpperCase() || 'SUPER ADMIN'}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name || 'Sharan'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pick a category to open its workbook — data lives in Excel-style sheets you can edit inline.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              to="/sales/orders/new"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              New Sales Order
            </Link>
            <Link
              to="/approvals"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              Approvals
            </Link>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
            >
              <Users className="h-3.5 w-3.5" />
              User Management
            </Link>
          </div>
        </div>

        {/* 6 Category Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`flex items-center justify-between bg-gradient-to-r ${card.gradient} px-5 py-4 text-white`}>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                    {card.icon}
                  </div>
                  <div>
                    <div className="text-base font-bold">{card.title}</div>
                    <div className="text-xs text-white/85">{card.subtitle}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-white/80 transition group-hover:translate-x-0.5" />
              </div>

              <div className="grid grid-cols-2 divide-x divide-y divide-slate-100">
                {card.kpis.map((kpi) => (
                  <div key={kpi.label} className="px-5 py-3.5">
                    <div className="text-[11px] font-medium text-slate-500">{kpi.label}</div>
                    <div className="mt-1">
                      {kpi.pill ? (
                        <span className={`inline-block rounded-md px-2 py-0.5 text-base font-bold ${kpi.pill}`}>
                          {kpi.value}
                        </span>
                      ) : (
                        <span className="text-base font-bold text-slate-900">{kpi.value}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
