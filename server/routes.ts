import type { Express, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb, saveDb, nextId } from './store.js';
import { requireAuth, type AuthedRequest } from './auth.js';

export function registerApiRoutes(app: Express): void {
  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Global dashboard summary & search
  app.get('/api/summary', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    const lowStockCount = db.stock_items.filter((s) => s.available <= s.reorder_level).length;
    const pendingApprovals = db.approvals.filter((a) => a.status === 'pending');

    res.json({
      sales: {
        todaySales: 2,
        pendingOrders: db.sales_orders.filter((o) => o.status === 'pending').length,
        outstandingReceivables: db.invoices.filter((i) => i.balance > 0).length,
        dispatchesToday: 1,
      },
      purchases: {
        materialReceived: db.purchases.length,
        supplierPayables: db.purchases.filter((p) => p.payment_status === 'paid').length,
        pendingApprovals: db.purchases.filter((p) => p.approval_status === 'pending').length,
        activeSuppliers: db.suppliers.filter((s) => s.active).length,
      },
      expenses: {
        expensesToday: db.expenses.length,
        pendingApprovals: pendingApprovals.length,
        thisMonth: db.expenses.length,
        fuelExpenses: db.expenses.filter((e) => e.category.toLowerCase() === 'fuel').length,
      },
      stocks: {
        rawMaterials: db.stock_items.filter((s) => s.item_type === 'Raw Material').length,
        finishedProducts: db.stock_items.filter((s) => s.item_type === 'Finished Product').length,
        lowStock: lowStockCount,
        ledgerEntries: db.stock_movements.length + 1,
      },
      report: {
        invoices: db.invoices.length,
        receipts: db.purchases.length,
        expenses: db.expenses.length,
        production: db.production.length,
      },
      operations: {
        vehiclesInside: db.gate_entries.filter((g) => g.status !== 'completed').length,
        productionToday: db.production.length,
        stockItems: db.stock_items.filter((s) => s.item_type === 'Finished Product').length,
        activeAlerts: lowStockCount > 0 ? 3 : 0,
      },
      approvals: pendingApprovals,
    });
  });

  app.get('/api/search', requireAuth, (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const db = getDb();
    if (!q) {
      res.json({ results: [] });
      return;
    }

    const results: Array<{ type: string; title: string; subtitle: string; path: string }> = [];

    db.sales.forEach((s) => {
      if (s.sale_no.toLowerCase().includes(q) || s.customer_name.toLowerCase().includes(q) || s.lorry_no.toLowerCase().includes(q) || s.material.toLowerCase().includes(q)) {
        results.push({ type: 'Sale', title: `${s.sale_no} · ${s.customer_name}`, subtitle: `${s.material} · ₹${s.net_amount.toLocaleString('en-IN')}`, path: `/sales/sale/${s.id}` });
      }
    });
    db.customers.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q)) {
        results.push({ type: 'Customer', title: c.name, subtitle: `${c.type} · ${c.city}`, path: '/sales/customers' });
      }
    });
    db.lorries.forEach((l) => {
      if (l.lorry_no.toLowerCase().includes(q) || l.lorry_name.toLowerCase().includes(q) || l.driver.toLowerCase().includes(q)) {
        results.push({ type: 'Lorry', title: `${l.lorry_no} (${l.lorry_name})`, subtitle: `${l.customer_name} · Driver: ${l.driver}`, path: '/sales/lorries' });
      }
    });
    db.purchases.forEach((p) => {
      if (p.purchase_code.toLowerCase().includes(q) || p.supplier.toLowerCase().includes(q) || p.raw_material.toLowerCase().includes(q)) {
        results.push({ type: 'Purchase', title: `${p.purchase_code} · ${p.supplier}`, subtitle: `${p.raw_material} · ${p.quantity} ${p.unit}`, path: `/raw-materials/receipts/${p.id}` });
      }
    });
    db.gate_entries.forEach((g) => {
      if (g.vehicle_no.toLowerCase().includes(q) || g.entry_no.toLowerCase().includes(q)) {
        results.push({ type: 'Gate Entry', title: `${g.vehicle_no} · ${g.entry_no}`, subtitle: `${g.purpose} · ${g.status}`, path: '/weighbridge' });
      }
    });

    res.json({ results: results.slice(0, 20) });
  });

  // Sales CRUD
  app.get('/api/sales', requireAuth, (_req: Request, res: Response) => {
    res.json(getDb().sales);
  });

  app.get('/api/sales/:id', requireAuth, (req: Request, res: Response) => {
    const sale = getDb().sales.find((s) => s.id === req.params.id);
    if (!sale) {
      res.status(404).json({ error: 'Sale not found' });
      return;
    }
    res.json(sale);
  });

  app.post('/api/sales', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const b = req.body;
    const unit = Number(b.unit || 0);
    const rate = Number(b.rate || 0);
    const discount = Number(b.discount || 0);
    const gross = unit * rate;
    const net_amount = Math.max(0, gross - discount);
    const cash = Number(b.cash || 0);
    const gpay_upi = Number(b.gpay_upi || 0);
    const bank = Number(b.bank || 0);
    const total_paid = cash + gpay_upi + bank;
    const balance = Math.max(0, net_amount - total_paid);
    const payment_status: 'paid' | 'partial' | 'unpaid' =
      balance === 0 ? 'paid' : total_paid > 0 ? 'partial' : 'unpaid';

    const now = new Date();
    const dateStr = b.date || now.toISOString().slice(0, 10);
    const timeStr = b.time || now.toTimeString().slice(0, 5);

    const record = {
      id: nextId('s'),
      sale_no: b.sale_no || `S${now.toISOString().replace(/\D/g, '').slice(0, 14)}`,
      date: dateStr,
      time: timeStr,
      customer_id: b.customer_id || 'c-1',
      customer_name: b.customer_name || 'Walk-in Customer',
      lorry_no: b.lorry_no || '',
      lorry_name: b.lorry_name || '',
      driver_name: b.driver_name || '',
      phone: b.phone || '',
      material: b.material || '20mm Aggregate',
      unit,
      unit_label: b.unit_label || 'ton',
      rate,
      gross,
      discount,
      net_amount,
      cash,
      gpay_upi,
      bank,
      total_paid,
      balance,
      payment_mode: b.payment_mode || 'cash',
      payment_status,
      payment_ref: b.payment_ref || '',
      created_by: req.user?.name || 'Sharan',
      status: b.status || 'delivered',
      notes: b.notes || '',
    };

    db.sales.unshift(record);
    saveDb(db);
    res.status(201).json(record);
  });

  app.patch('/api/sales/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.sales.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Sale not found' });
      return;
    }
    db.sales[idx] = { ...db.sales[idx], ...req.body };
    saveDb(db);
    res.json(db.sales[idx]);
  });

  app.delete('/api/sales/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.sales = db.sales.filter((s) => s.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Customers CRUD
  app.get('/api/customers', requireAuth, (_req: Request, res: Response) => {
    res.json(getDb().customers);
  });
  app.post('/api/customers', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const rec = {
      id: nextId('c'),
      code: `CUS-${String(db.customers.length + 1).padStart(3, '0')}`,
      type: 'Contractor' as const,
      contact: '',
      phone: '',
      city: '',
      gst: '',
      credit_limit: 250000,
      credit_days: 30,
      outstanding: 0,
      total_sales: 0,
      total_paid: 0,
      active: true,
      ...req.body,
    };
    db.customers.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/customers/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.customers.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.customers[idx] = { ...db.customers[idx], ...req.body };
    saveDb(db);
    res.json(db.customers[idx]);
  });
  app.delete('/api/customers/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.customers = db.customers.filter((c) => c.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Lorries CRUD
  app.get('/api/lorries', requireAuth, (_req: Request, res: Response) => {
    res.json(getDb().lorries);
  });
  app.post('/api/lorries', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const l = Number(req.body.length || 0);
    const b = Number(req.body.breadth || 0);
    const h = Number(req.body.height || 0);
    const rec = {
      id: nextId('l'),
      lorry_no: '',
      lorry_name: '',
      customer_name: '',
      driver: '',
      phone: '',
      type: '10-Wheeler Tipper',
      length: l,
      breadth: b,
      height: h,
      cft: Number((l * b * h).toFixed(2)),
      formula: 'L*B*H',
      ownership: 'Customer' as const,
      status: 'active' as const,
      visits: 1,
      total_qty: 0,
      total_sales: 0,
      last_seen: new Date().toISOString().slice(0, 10),
      first_seen: new Date().toISOString().slice(0, 10),
      ...req.body,
    };
    db.lorries.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/lorries/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.lorries.findIndex((l) => l.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.lorries[idx] = { ...db.lorries[idx], ...req.body };
    saveDb(db);
    res.json(db.lorries[idx]);
  });
  app.delete('/api/lorries/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.lorries = db.lorries.filter((l) => l.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Sales Orders, Invoices, Payments
  app.get('/api/sales-orders', requireAuth, (_req: Request, res: Response) => res.json(getDb().sales_orders));
  app.post('/api/sales-orders', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const qty = Number(req.body.qty || 0);
    const rate = Number(req.body.rate || 0);
    const total = qty * rate;
    const rec = {
      id: nextId('so'),
      order_no: `SO-2026-${String(db.sales_orders.length + 1).padStart(4, '0')}`,
      order_date: new Date().toISOString().slice(0, 10),
      delivery: new Date().toISOString().slice(0, 10),
      unit: 'ton',
      total,
      grand_total: Math.round(total * 1.05),
      status: 'pending' as const,
      ...req.body,
    };
    db.sales_orders.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/sales-orders/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.sales_orders.findIndex((x) => x.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.sales_orders[idx] = { ...db.sales_orders[idx], ...req.body };
    saveDb(db);
    res.json(db.sales_orders[idx]);
  });
  app.delete('/api/sales-orders/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.sales_orders = db.sales_orders.filter((x) => x.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.get('/api/invoices', requireAuth, (_req: Request, res: Response) => res.json(getDb().invoices));
  app.post('/api/invoices', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const rec = {
      id: nextId('inv'),
      invoice_no: `INV-2026-${String(db.invoices.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      due: new Date().toISOString().slice(0, 10),
      payment_status: 'unpaid' as const,
      status: 'issued' as const,
      paid: 0,
      balance: Number(req.body.grand_total || 0),
      ...req.body,
    };
    db.invoices.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/invoices/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.invoices.findIndex((x) => x.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.invoices[idx] = { ...db.invoices[idx], ...req.body };
    saveDb(db);
    res.json(db.invoices[idx]);
  });
  app.delete('/api/invoices/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.invoices = db.invoices.filter((x) => x.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.get('/api/payments', requireAuth, (_req: Request, res: Response) => res.json(getDb().payments));
  app.post('/api/payments', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const rec = {
      id: nextId('pay'),
      payment_no: `PAY-2026-${String(db.payments.length + 1).padStart(4, '0')}`,
      type: 'receipt' as const,
      party_type: 'customer' as const,
      mode: 'cash' as const,
      date: new Date().toISOString().slice(0, 10),
      bank_account: 'Cash Drawer',
      status: 'cleared' as const,
      ...req.body,
    };
    db.payments.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/payments/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.payments.findIndex((x) => x.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.payments[idx] = { ...db.payments[idx], ...req.body };
    saveDb(db);
    res.json(db.payments[idx]);
  });
  app.delete('/api/payments/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.payments = db.payments.filter((x) => x.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Purchases & Suppliers
  app.get('/api/suppliers', requireAuth, (_req: Request, res: Response) => res.json(getDb().suppliers));
  app.get('/api/purchases', requireAuth, (_req: Request, res: Response) => res.json(getDb().purchases));
  app.get('/api/purchases/:id', requireAuth, (req: Request, res: Response) => {
    const p = getDb().purchases.find((x) => x.id === req.params.id);
    if (!p) return void res.status(404).json({ error: 'Purchase not found' });
    res.json(p);
  });
  app.post('/api/purchases', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const b = req.body;
    const quantity = Number(b.quantity || 0);
    const rate = Number(b.rate || 0);
    const gross = quantity * rate;
    const transport = Number(b.transport || 0);
    const royalty = Number(b.royalty || 0);
    const other = Number(b.other || 0);
    const total = gross + transport + royalty + other;
    const now = new Date();
    const rec = {
      id: nextId('pur'),
      purchase_code: b.purchase_code || `PUR-2026-${String(db.purchases.length + 1).padStart(6, '0')}`,
      date: b.date || now.toISOString().slice(0, 10),
      time: b.time || now.toTimeString().slice(0, 5),
      supplier: b.supplier || 'Annapurna Quarries',
      lorry_no: b.lorry_no || '',
      driver: b.driver || '',
      slip_no: b.slip_no || '',
      challan_no: b.challan_no || '',
      royalty_pass: b.royalty_pass || '',
      quarry_source: b.quarry_source || '',
      raw_material: b.raw_material || 'Boulders',
      quantity,
      unit: b.unit || 'ton',
      rate_type: b.rate_type || 'Rate per Tonne',
      rate,
      gross,
      transport,
      royalty,
      loading: Number(b.loading || 0),
      unloading: Number(b.unloading || 0),
      weighbridge: Number(b.weighbridge || 0),
      labour: Number(b.labour || 0),
      tax: Number(b.tax || 0),
      other,
      discount: Number(b.discount || 0),
      quality_deduction: Number(b.quality_deduction || 0),
      waiting_charge_type: b.waiting_charge_type || 'No Waiting Charge',
      waiting_charge: Number(b.waiting_charge || 0),
      total,
      paid: 0,
      payment_status: 'pending' as const,
      approval_status: 'pending' as const,
      created_by: req.user?.name || 'Sharan',
      notes: b.notes || '',
    };
    db.purchases.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/purchases/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.purchases.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.purchases[idx] = { ...db.purchases[idx], ...req.body };
    saveDb(db);
    res.json(db.purchases[idx]);
  });

  // Expenses
  app.get('/api/expenses', requireAuth, (_req: Request, res: Response) => res.json(getDb().expenses));
  app.post('/api/expenses', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const b = req.body;
    const now = new Date();
    const rec = {
      id: nextId('exp'),
      expense_code: b.expense_code || `EXP-2026-${String(db.expenses.length + 27).padStart(6, '0')}`,
      date: b.date || now.toISOString().slice(0, 10),
      time: b.time || now.toTimeString().slice(0, 5),
      category: b.category || 'misc',
      particulars: b.particulars || '',
      vendor: b.vendor || '',
      vehicle_no: b.vehicle_no || '',
      amount: Number(b.amount || 0),
      payment_mode: b.payment_mode || 'Cash',
      created_by: req.user?.name || 'Sharan',
      notes: b.notes || '',
    };
    db.expenses.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });

  // Stocks
  app.get('/api/stocks', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({ items: db.stock_items, movements: db.stock_movements });
  });
  app.post('/api/stocks/entry', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const b = req.body;
    const qty = Number(b.quantity || 0);
    const item = db.stock_items.find((s) => s.name === b.product && s.item_type === b.item_type);
    let running = qty;
    if (item) {
      if (b.entry_type === 'Stock In') item.available += qty;
      else if (b.entry_type === 'Stock Out') item.available = Math.max(0, item.available - qty);
      else item.available = qty;
      running = item.available;
    }
    const mov = {
      id: nextId('sm'),
      reference: b.reference || `STK-2026-${String(db.stock_movements.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      material: b.product,
      item_type: b.item_type,
      movement_type: b.entry_type,
      stock_in: b.entry_type === 'Stock In' ? qty : 0,
      stock_out: b.entry_type === 'Stock Out' ? qty : 0,
      running_qty: running,
      unit: b.unit || 'ton',
      from_location: b.entry_type === 'Stock Out' ? (b.location || 'Yard') : (b.source || 'External'),
      to_location: b.entry_type === 'Stock In' ? (b.location || 'Yard') : (b.source || 'Dispatch'),
      source: b.source || 'Manual Entry',
      created_by: req.user?.name || 'Sharan',
    };
    db.stock_movements.unshift(mov);
    saveDb(db);
    res.status(201).json(mov);
  });

  // Production
  app.get('/api/production', requireAuth, (_req: Request, res: Response) => res.json(getDb().production));
  app.post('/api/production', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const rec = {
      id: nextId('prd'),
      shift_code: `PRD-2026-${String(db.production.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      shift: req.body.shift || 'Day',
      raw_material: req.body.raw_material || 'Boulders',
      raw_consumed: Number(req.body.raw_consumed || 0),
      output_product: req.body.output_product || '20mm Aggregate',
      output_qty: Number(req.body.output_qty || 0),
      wastage_qty: Number(req.body.wastage_qty || 0),
      machine_hours: Number(req.body.machine_hours || 8),
      downtime_hours: Number(req.body.downtime_hours || 0),
      supervisor: req.user?.name || 'Suresh Nair',
      status: 'pending' as const,
    };
    db.production.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });

  // Gate & Weighbridge
  app.get('/api/gate-entries', requireAuth, (_req: Request, res: Response) => res.json(getDb().gate_entries));
  app.get('/api/gate-entries/:id', requireAuth, (req: Request, res: Response) => {
    const entry = getDb().gate_entries.find((g) => g.id === req.params.id);
    if (!entry) return void res.status(404).json({ error: 'Not found' });
    res.json(entry);
  });
  app.post('/api/gate-entries', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const b = req.body;
    const now = new Date();
    const rec = {
      id: nextId('ge'),
      entry_no: `GE-${String(db.gate_entries.length + 1).padStart(3, '0')}`,
      vehicle_no: b.vehicle_no || '',
      driver_name: b.driver_name || '',
      purpose: b.purpose || 'Raw Material Inward',
      material: b.material || 'Boulders',
      supplier_or_customer: b.supplier_or_customer || '',
      entry_time: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
      status: 'pending_first' as const,
      weighbridge_no: b.weighbridge_no || 'WB-01',
      operator: req.user?.name || 'Vikram Singh',
      remarks: b.remarks || '',
    };
    db.gate_entries.unshift(rec);
    saveDb(db);
    res.status(201).json(rec);
  });
  app.patch('/api/gate-entries/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.gate_entries.findIndex((g) => g.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.gate_entries[idx] = { ...db.gate_entries[idx], ...req.body };
    saveDb(db);
    res.json(db.gate_entries[idx]);
  });

  // Weighbridge settings
  app.get('/api/weighbridge/settings', requireAuth, (_req: Request, res: Response) => {
    res.json(getDb().weighbridge_config);
  });
  app.put('/api/weighbridge/settings', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.weighbridge_config = { ...db.weighbridge_config, ...req.body };
    saveDb(db);
    res.json(db.weighbridge_config);
  });

  // Approvals
  app.get('/api/approvals', requireAuth, (_req: Request, res: Response) => {
    res.json(getDb().approvals);
  });
  app.patch('/api/approvals/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.approvals.findIndex((a) => a.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.approvals[idx] = { ...db.approvals[idx], status: req.body.status };
    saveDb(db);
    res.json(db.approvals[idx]);
  });

  // Admin & Users
  app.get('/api/admin/users', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({
      users: db.users.map(({ passwordHash: _ph, ...rest }) => rest),
      settings: db.admin_settings,
    });
  });
  app.post('/api/admin/users', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const { name, email, category } = req.body as { name?: string; email?: string; category?: 'Admin' | 'Manager' | 'Employee' };
    if (!email) return void res.status(400).json({ error: 'Email is required' });
    const cat = category || 'Employee';
    const roleMap = { Admin: 'Admin', Manager: 'Plant Manager', Employee: 'Operator' };
    const newUser = {
      id: nextId('u'),
      name: name || email.split('@')[0],
      email: email.trim().toLowerCase(),
      passwordHash: bcrypt.hashSync('admin123', 10),
      role: roleMap[cat],
      category: cat,
      active: true,
    };
    db.users.push(newUser);
    saveDb(db);
    const { passwordHash: _ph, ...safe } = newUser;
    res.status(201).json(safe);
  });
  app.patch('/api/admin/users/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return void res.status(404).json({ error: 'Not found' });
    db.users[idx] = { ...db.users[idx], ...req.body };
    saveDb(db);
    const { passwordHash: _ph, ...safe } = db.users[idx];
    res.json(safe);
  });
  app.put('/api/admin/settings', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.admin_settings = { ...db.admin_settings, ...req.body };
    saveDb(db);
    res.json(db.admin_settings);
  });
}
