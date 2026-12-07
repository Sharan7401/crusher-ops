import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Wallet,
} from 'lucide-react';
import AppShell from '../../components/AppShell';
import ExportButtons from '../../components/ExportButtons';
import NewSaleModal from '../../components/NewSaleModal';
import { apiFetch } from '../../api/client';

type SheetKey = 'Sales' | 'Customers' | 'Lorries' | 'Sales Orders' | 'Invoices' | 'Payments' | 'Receivables';

const SHEETS: SheetKey[] = ['Sales', 'Customers', 'Lorries', 'Sales Orders', 'Invoices', 'Payments', 'Receivables'];

const ENDPOINT_MAP: Record<SheetKey, string> = {
  Sales: '/api/sales',
  Customers: '/api/customers',
  Lorries: '/api/lorries',
  'Sales Orders': '/api/sales-orders',
  Invoices: '/api/invoices',
  Payments: '/api/payments',
  Receivables: '/api/invoices',
};

const COLUMNS_MAP: Record<SheetKey, Array<{ key: string; label: string; editable?: boolean }>> = {
  Sales: [
    { key: 'sale_no', label: 'SALE NO' },
    { key: 'date', label: 'DATE', editable: true },
    { key: 'time', label: 'TIME', editable: true },
    { key: 'customer_name', label: 'CUSTOMER', editable: true },
    { key: 'lorry_no', label: 'LORRY NO', editable: true },
    { key: 'lorry_name', label: 'LORRY NAME', editable: true },
    { key: 'material', label: 'MATERIAL', editable: true },
    { key: 'unit', label: 'UNIT', editable: true },
    { key: 'rate', label: 'RATE', editable: true },
    { key: 'gross', label: 'GROSS' },
    { key: 'discount', label: 'DISCOUNT', editable: true },
    { key: 'net_amount', label: 'NET AMOUNT' },
    { key: 'cash', label: 'CASH', editable: true },
    { key: 'gpay_upi', label: 'GPAY/UPI', editable: true },
    { key: 'bank', label: 'BANK', editable: true },
    { key: 'balance', label: 'BALANCE' },
    { key: 'payment_mode', label: 'PAY MODE', editable: true },
    { key: 'payment_status', label: 'PMT STATUS', editable: true },
    { key: 'created_by', label: 'CREATED BY' },
    { key: 'status', label: 'STATUS', editable: true },
  ],
  Customers: [
    { key: 'name', label: 'NAME', editable: true },
    { key: 'code', label: 'CODE' },
    { key: 'type', label: 'TYPE', editable: true },
    { key: 'contact', label: 'CONTACT', editable: true },
    { key: 'phone', label: 'PHONE', editable: true },
    { key: 'city', label: 'CITY', editable: true },
    { key: 'gst', label: 'GST', editable: true },
    { key: 'credit_limit', label: 'CREDIT LIMIT', editable: true },
    { key: 'credit_days', label: 'CREDIT DAYS', editable: true },
    { key: 'outstanding', label: 'OUTSTANDING' },
    { key: 'total_sales', label: 'TOTAL SALES' },
    { key: 'total_paid', label: 'TOTAL PAID' },
    { key: 'active', label: 'ACTIVE' },
  ],
  Lorries: [
    { key: 'lorry_no', label: 'LORRY NO', editable: true },
    { key: 'lorry_name', label: 'LORRY NAME', editable: true },
    { key: 'customer_name', label: 'CUSTOMER/OWNER', editable: true },
    { key: 'driver', label: 'DRIVER', editable: true },
    { key: 'phone', label: 'PHONE', editable: true },
    { key: 'type', label: 'TYPE', editable: true },
    { key: 'length', label: 'L', editable: true },
    { key: 'breadth', label: 'B', editable: true },
    { key: 'height', label: 'H', editable: true },
    { key: 'cft', label: 'CFT' },
    { key: 'formula', label: 'FORMULA' },
    { key: 'ownership', label: 'OWNERSHIP', editable: true },
    { key: 'status', label: 'STATUS', editable: true },
    { key: 'visits', label: 'VISITS' },
    { key: 'total_qty', label: 'TOTAL QTY' },
    { key: 'total_sales', label: 'TOTAL SALES' },
    { key: 'last_seen', label: 'LAST SEEN' },
    { key: 'first_seen', label: 'FIRST SEEN' },
  ],
  'Sales Orders': [
    { key: 'order_no', label: 'ORDER NO' },
    { key: 'customer', label: 'CUSTOMER', editable: true },
    { key: 'order_date', label: 'ORDER DATE', editable: true },
    { key: 'delivery', label: 'DELIVERY', editable: true },
    { key: 'product', label: 'PRODUCT', editable: true },
    { key: 'qty', label: 'QTY', editable: true },
    { key: 'unit', label: 'UNIT', editable: true },
    { key: 'rate', label: 'RATE', editable: true },
    { key: 'total', label: 'TOTAL' },
    { key: 'grand_total', label: 'GRAND TOTAL' },
    { key: 'status', label: 'STATUS', editable: true },
  ],
  Invoices: [
    { key: 'invoice_no', label: 'INVOICE NO' },
    { key: 'customer', label: 'CUSTOMER', editable: true },
    { key: 'product', label: 'PRODUCT', editable: true },
    { key: 'qty', label: 'QTY', editable: true },
    { key: 'rate', label: 'RATE', editable: true },
    { key: 'grand_total', label: 'GRAND TOTAL' },
    { key: 'paid', label: 'PAID', editable: true },
    { key: 'balance', label: 'BALANCE' },
    { key: 'date', label: 'DATE', editable: true },
    { key: 'due', label: 'DUE', editable: true },
    { key: 'payment_status', label: 'PMT STATUS', editable: true },
    { key: 'status', label: 'STATUS', editable: true },
  ],
  Payments: [
    { key: 'payment_no', label: 'PAYMENT NO' },
    { key: 'type', label: 'TYPE', editable: true },
    { key: 'party_type', label: 'PARTY TYPE', editable: true },
    { key: 'party', label: 'PARTY', editable: true },
    { key: 'reference', label: 'REFERENCE', editable: true },
    { key: 'amount', label: 'AMOUNT', editable: true },
    { key: 'mode', label: 'MODE', editable: true },
    { key: 'date', label: 'DATE', editable: true },
    { key: 'bank_account', label: 'BANK A/C', editable: true },
    { key: 'status', label: 'STATUS', editable: true },
  ],
  Receivables: [
    { key: 'invoice_no', label: 'INVOICE NO' },
    { key: 'customer', label: 'CUSTOMER' },
    { key: 'product', label: 'PRODUCT' },
    { key: 'qty', label: 'QTY' },
    { key: 'rate', label: 'RATE' },
    { key: 'grand_total', label: 'GRAND TOTAL' },
    { key: 'paid', label: 'PAID', editable: true },
    { key: 'balance', label: 'BALANCE' },
    { key: 'date', label: 'DATE' },
    { key: 'due', label: 'DUE' },
    { key: 'payment_status', label: 'PMT STATUS' },
    { key: 'status', label: 'STATUS' },
  ],
};

export default function SalesWorkbook() {
  const [sheet, setSheet] = useState<SheetKey>('Sales');
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<{ id: string; key: string; val: string } | null>(null);
  const [newSaleOpen, setNewSaleOpen] = useState(false);

  const loadSheet = () => {
    apiFetch<Array<Record<string, unknown>>>(ENDPOINT_MAP[sheet]).then(setRows).catch(() => {});
    apiFetch<Array<{ id: string; name: string }>>('/api/customers').then(setCustomers).catch(() => {});
  };

  useEffect(() => { loadSheet(); }, [sheet]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, filter]);

  const commitEdit = async () => {
    if (!editing) return;
    const { id, key, val } = editing;
    setEditing(null);
    const numKeys = new Set(['unit', 'rate', 'discount', 'cash', 'gpay_upi', 'bank', 'credit_limit', 'credit_days', 'length', 'breadth', 'height', 'qty', 'paid', 'amount']);
    const parsed = numKeys.has(key) ? Number(val) : val;
    try {
      const updated = await apiFetch<Record<string, unknown>>(`${ENDPOINT_MAP[sheet]}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [key]: parsed }),
      });
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`${ENDPOINT_MAP[sheet]}/${id}`, { method: 'DELETE' });
      setRows((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // ignore
    }
  };

  const handleAddRow = async () => {
    if (sheet === 'Sales') {
      setNewSaleOpen(true);
      return;
    }
    const defaults: Record<SheetKey, Record<string, unknown>> = {
      Sales: {},
      Customers: { name: 'New Customer', type: 'Contractor', city: 'Hyderabad', phone: '9800000000' },
      Lorries: { lorry_no: 'TS09 NEW 001', lorry_name: 'New Tipper', customer_name: 'Sharan', driver: 'Driver', length: 16, breadth: 7, height: 4 },
      'Sales Orders': { customer: 'Sharan', product: '20mm Aggregate', qty: 50, rate: 820 },
      Invoices: { customer: 'Sharan', product: '20mm Aggregate', qty: 20, rate: 820, grand_total: 16400 },
      Payments: { party: 'Sharan', reference: 'MANUAL', amount: 5000, mode: 'cash' },
      Receivables: { customer: 'Sharan', product: '20mm Aggregate', qty: 20, rate: 820, grand_total: 16400 },
    };
    const created = await apiFetch<Record<string, unknown>>(ENDPOINT_MAP[sheet], {
      method: 'POST',
      body: JSON.stringify(defaults[sheet]),
    });
    setRows((prev) => [created, ...prev]);
  };

  const cols = COLUMNS_MAP[sheet];

  return (
    <AppShell moduleLabel="Sales" backTo="/sales/dashboard" showCompanySelectors areaLabel="Sales" areaPath="/sales/dashboard">
      <div className="mx-auto max-w-7xl space-y-3">
        {/* Top Module Tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
          {[
            { label: 'Sales', to: '/sales/customers', icon: <ShoppingCart className="h-3.5 w-3.5" />, active: true },
            { label: 'Purchases', to: '/purchases', icon: <ShoppingBag className="h-3.5 w-3.5" /> },
            { label: 'Expenses', to: '/expenses', icon: <Wallet className="h-3.5 w-3.5" /> },
            { label: 'Stocks', to: '/stocks', icon: <Boxes className="h-3.5 w-3.5" /> },
            { label: 'Report', to: '/report', icon: <BarChart3 className="h-3.5 w-3.5" /> },
            { label: 'Operations', to: '/operations', icon: <Settings className="h-3.5 w-3.5" /> },
          ].map((tab) => (
            <Link
              key={tab.label}
              to={tab.to}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab.active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.icon}
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="text-xs font-medium text-slate-500">
          Sales / <span className="font-semibold text-slate-800">{sheet}</span>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter rows…"
                className="h-8 w-52 rounded-lg border border-slate-200 pl-8 pr-3 text-xs outline-none focus:border-slate-400"
              />
            </div>
            <span className="text-xs text-slate-500">{filtered.length} rows</span>
            <button onClick={loadSheet} className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900">
              <RefreshCw className="h-3 w-3" />
              refresh
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ExportButtons filename={`sales-${sheet.toLowerCase().replace(/\s+/g, '-')}`} rows={filtered} sheetName={sheet} />
            <button
              onClick={handleAddRow}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {sheet === 'Sales' ? 'New Sale' : 'Add Row'}
            </button>
          </div>
        </div>

        {/* Excel-style Grid */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="max-h-[calc(100vh-340px)] min-h-[260px] overflow-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-xs">
              <thead className="sticky top-0 z-10 bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="border-b border-r border-slate-200 px-2.5 py-2 text-center">#</th>
                  {cols.map((c) => (
                    <th key={c.key} className="border-b border-r border-slate-200 px-3 py-2">
                      {c.label}
                    </th>
                  ))}
                  <th className="border-b border-slate-200 px-2.5 py-2 text-center">DEL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((row, idx) => {
                  const id = String(row.id);
                  return (
                    <tr key={id} className="hover:bg-blue-50/40">
                      <td className="border-r border-slate-200 bg-slate-50 px-2.5 py-1.5 text-center text-slate-400">
                        {idx + 1}
                      </td>
                      {cols.map((col) => {
                        const isEdit = editing?.id === id && editing?.key === col.key;
                        const val = row[col.key];
                        return (
                          <td
                            key={col.key}
                            onDoubleClick={() => {
                              if (col.editable) setEditing({ id, key: col.key, val: String(val ?? '') });
                            }}
                            title={col.editable ? 'Double-click to edit inline' : undefined}
                            className={`border-r border-slate-200 px-3 py-1.5 ${
                              col.editable ? 'cursor-text' : 'text-slate-600'
                            }`}
                          >
                            {isEdit ? (
                              <input
                                autoFocus
                                value={editing.val}
                                onChange={(e) => setEditing({ ...editing, val: e.target.value })}
                                onBlur={commitEdit}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitEdit();
                                  if (e.key === 'Escape') setEditing(null);
                                }}
                                className="w-full min-w-[80px] rounded border border-blue-500 bg-white px-1.5 py-0.5 text-xs outline-none"
                              />
                            ) : (
                              <span>{String(val ?? '')}</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-2.5 py-1.5 text-center">
                        <button
                          onClick={() => handleDelete(id)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom Sheet Tabs */}
          <div className="flex flex-wrap items-center gap-1 border-t border-slate-200 bg-slate-50 px-3 py-2">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">SHEETS</span>
            {SHEETS.map((s) => (
              <button
                key={s}
                onClick={() => setSheet(s)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  sheet === s ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <NewSaleModal open={newSaleOpen} onClose={() => setNewSaleOpen(false)} onCreated={loadSheet} customers={customers} />
    </AppShell>
  );
}
