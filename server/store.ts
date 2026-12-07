import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  category: 'Admin' | 'Manager' | 'Employee';
  active: boolean;
}

export interface SaleRecord {
  id: string;
  sale_no: string;
  date: string;
  time: string;
  customer_id: string;
  customer_name: string;
  lorry_no: string;
  lorry_name: string;
  driver_name?: string;
  phone?: string;
  material: string;
  unit: number;
  unit_label: string;
  rate: number;
  gross: number;
  discount: number;
  net_amount: number;
  cash: number;
  gpay_upi: number;
  bank: number;
  total_paid: number;
  balance: number;
  payment_mode: 'cash' | 'upi' | 'bank' | 'mixed' | 'credit';
  payment_status: 'paid' | 'partial' | 'unpaid';
  payment_ref?: string;
  created_by: string;
  status: 'delivered' | 'pending' | 'cancelled';
  notes?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  code: string;
  type: 'Contractor' | 'Dealer' | 'Retail' | 'Government';
  contact: string;
  phone: string;
  city: string;
  gst: string;
  credit_limit: number;
  credit_days: number;
  outstanding: number;
  total_sales: number;
  total_paid: number;
  active: boolean;
}

export interface LorryRecord {
  id: string;
  lorry_no: string;
  lorry_name: string;
  customer_name: string;
  driver: string;
  phone: string;
  type: string;
  length: number;
  breadth: number;
  height: number;
  cft: number;
  formula: string;
  ownership: 'Customer' | 'Company' | 'Hired';
  status: 'active' | 'inactive';
  visits: number;
  total_qty: number;
  total_sales: number;
  last_seen: string;
  first_seen: string;
}

export interface SalesOrderRecord {
  id: string;
  order_no: string;
  customer: string;
  order_date: string;
  delivery: string;
  product: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
  grand_total: number;
  status: 'pending' | 'approved' | 'dispatched' | 'completed';
}

export interface InvoiceRecord {
  id: string;
  invoice_no: string;
  customer: string;
  product: string;
  qty: number;
  rate: number;
  grand_total: number;
  paid: number;
  balance: number;
  date: string;
  due: string;
  payment_status: 'paid' | 'partial' | 'unpaid';
  status: 'issued' | 'overdue' | 'settled';
}

export interface PaymentRecord {
  id: string;
  payment_no: string;
  type: 'receipt' | 'payment';
  party_type: 'customer' | 'supplier' | 'employee' | 'other';
  party: string;
  reference: string;
  amount: number;
  mode: 'cash' | 'upi' | 'bank transfer' | 'cheque' | 'rtgs' | 'neft' | 'card';
  date: string;
  bank_account: string;
  status: 'cleared' | 'pending';
}

export interface PurchaseRecord {
  id: string;
  purchase_code: string;
  date: string;
  time: string;
  supplier: string;
  lorry_no: string;
  driver: string;
  slip_no: string;
  challan_no?: string;
  royalty_pass?: string;
  quarry_source?: string;
  raw_material: string;
  quantity: number;
  unit: string;
  rate_type: string;
  rate: number;
  gross: number;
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
  total: number;
  paid: number;
  payment_status: 'paid' | 'pending' | 'partial';
  approval_status: 'accepted' | 'pending' | 'rejected';
  created_by: string;
  notes?: string;
}

export interface ExpenseRecord {
  id: string;
  expense_code: string;
  date: string;
  time: string;
  category: string;
  particulars: string;
  vendor: string;
  vehicle_no?: string;
  amount: number;
  payment_mode: 'Cash' | 'UPI / GPay' | 'Bank Transfer' | 'Cheque';
  created_by: string;
  notes?: string;
}

export interface StockItemRecord {
  id: string;
  name: string;
  item_type: 'Raw Material' | 'Finished Product';
  available: number;
  unit: string;
  reorder_level: number;
  unit_value: number;
  location: string;
}

export interface StockMovementRecord {
  id: string;
  reference: string;
  date: string;
  material: string;
  item_type: 'Raw Material' | 'Finished Product' | 'Spare' | 'Fuel';
  movement_type: 'Stock In' | 'Stock Out' | 'Adjustment' | 'Transfer';
  stock_in: number;
  stock_out: number;
  running_qty: number;
  unit: string;
  from_location: string;
  to_location: string;
  source: string;
  created_by: string;
}

export interface ProductionRecord {
  id: string;
  shift_code: string;
  date: string;
  shift: 'Day' | 'Night';
  raw_material: string;
  raw_consumed: number;
  output_product: string;
  output_qty: number;
  wastage_qty: number;
  machine_hours: number;
  downtime_hours: number;
  supervisor: string;
  status: 'approved' | 'pending';
}

export interface GateEntryRecord {
  id: string;
  entry_no: string;
  vehicle_no: string;
  driver_name: string;
  purpose: string;
  material: string;
  supplier_or_customer: string;
  entry_time: string;
  status: 'inside' | 'pending_first' | 'pending_second' | 'completed' | 'on_hold';
  weighbridge_no: string;
  first_weight?: number;
  first_weight_type?: 'Loaded' | 'Tare';
  first_slip_no?: string;
  first_time?: string;
  second_weight?: number;
  second_slip_no?: string;
  second_time?: string;
  net_weight?: number;
  expected_weight?: number;
  diff_pct?: number;
  operator?: string;
  remarks?: string;
}

export interface ApprovalRecord {
  id: string;
  title: string;
  subtitle: string;
  category: 'purchase' | 'financial' | 'operational';
  amount_label: string;
  requested_by: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface WeighbridgeConfig {
  tolerance_normal: number;
  tolerance_review: number;
  tolerance_critical: number;
  weighbridges: Array<{ id: string; code: string; capacity: string; location: string }>;
}

export interface AdminSettings {
  seat_limits: { Admin: number; Manager: number; Employee: number };
  module_access: Record<'Admin' | 'Manager' | 'Employee', Record<string, boolean>>;
}

export interface AppDatabase {
  users: UserRecord[];
  sales: SaleRecord[];
  customers: CustomerRecord[];
  lorries: LorryRecord[];
  sales_orders: SalesOrderRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  purchases: PurchaseRecord[];
  suppliers: Array<{ id: string; name: string; quarry: string; phone: string; active: boolean }>;
  expenses: ExpenseRecord[];
  stock_items: StockItemRecord[];
  stock_movements: StockMovementRecord[];
  production: ProductionRecord[];
  gate_entries: GateEntryRecord[];
  approvals: ApprovalRecord[];
  weighbridge_config: WeighbridgeConfig;
  admin_settings: AdminSettings;
}

const isVercel = Boolean(process.env.VERCEL);
const DB_PATH = isVercel
  ? path.join('/tmp', 'crusher-ops-db.json')
  : path.join(process.cwd(), 'data', 'db.json');

function createSeedDatabase(): AppDatabase {
  const defaultPassHash = bcrypt.hashSync('admin123', 10);

  const users: UserRecord[] = [
    { id: 'u-1', name: 'Sharan', email: 'gobidhan.sharan@gmail.com', passwordHash: defaultPassHash, role: 'Super Admin', category: 'Admin', active: true },
    { id: 'u-2', name: 'Ramesh Rao', email: 'ramesh@crusherops.in', passwordHash: defaultPassHash, role: 'Admin', category: 'Admin', active: true },
    { id: 'u-3', name: 'Suresh Nair', email: 'suresh@crusherops.in', passwordHash: defaultPassHash, role: 'Plant Manager', category: 'Manager', active: true },
    { id: 'u-4', name: 'Karthik Reddy', email: 'karthik@crusherops.in', passwordHash: defaultPassHash, role: 'Weighbridge Operator', category: 'Employee', active: true },
    { id: 'u-5', name: 'Mahesh Kumar', email: 'mahesh@crusherops.in', passwordHash: defaultPassHash, role: 'Accounts Executive', category: 'Employee', active: true },
    { id: 'u-6', name: 'Vikram Singh', email: 'vikram@crusherops.in', passwordHash: defaultPassHash, role: 'Gate Supervisor', category: 'Employee', active: true },
  ];

  const customers: CustomerRecord[] = [
    { id: 'c-1', name: 'Sharan', code: 'CUS-001', type: 'Contractor', contact: 'Sharan', phone: '9848011223', city: 'Hyderabad', gst: '36AABCS1429B1Z5', credit_limit: 250000, credit_days: 30, outstanding: 2550, total_sales: 11152, total_paid: 8602, active: true },
    { id: 'c-2', name: 's', code: 'CUS-002', type: 'Dealer', contact: 'Srinivas', phone: '9849022334', city: 'Warangal', gst: '36AACCS2211C1Z8', credit_limit: 500000, credit_days: 45, outstanding: 0, total_sales: 23780, total_paid: 23780, active: true },
    { id: 'c-3', name: 'Nagarjuna Roadways', code: 'CUS-003', type: 'Contractor', contact: 'Prakash', phone: '9701122334', city: 'Hyderabad', gst: '36AABCN8899D1Z2', credit_limit: 1000000, credit_days: 30, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-4', name: 'raja', code: 'CUS-004', type: 'Retail', contact: 'Raja', phone: '9988776655', city: 'Karimnagar', gst: '', credit_limit: 100000, credit_days: 15, outstanding: 3400, total_sales: 3400, total_paid: 0, active: true },
    { id: 'c-5', name: 'Shree Balaji Infra', code: 'CUS-005', type: 'Contractor', contact: 'Anand', phone: '9885012345', city: 'Nizamabad', gst: '36AABCB5544E1Z9', credit_limit: 750000, credit_days: 30, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-6', name: 'Krishna Infra', code: 'CUS-006', type: 'Contractor', contact: 'Krishna', phone: '9848199887', city: 'Vijayawada', gst: '37AABCK1122F1Z4', credit_limit: 800000, credit_days: 45, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-7', name: 'BuildWell Constructions', code: 'CUS-007', type: 'Contractor', contact: 'Harish', phone: '9908123456', city: 'Hyderabad', gst: '36AABCB9988G1Z1', credit_limit: 600000, credit_days: 30, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-8', name: 'Telangana Stone Works', code: 'CUS-008', type: 'Dealer', contact: 'Mohan', phone: '9866554433', city: 'Secunderabad', gst: '36AABCT3322H1Z6', credit_limit: 400000, credit_days: 30, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-9', name: 'Highway Roads Corp', code: 'CUS-009', type: 'Government', contact: 'Venkat', phone: '9440112233', city: 'Hyderabad', gst: '36AABCH4455J1Z3', credit_limit: 2000000, credit_days: 60, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
    { id: 'c-10', name: 'Apex Builders', code: 'CUS-010', type: 'Contractor', contact: 'Deepak', phone: '9849556677', city: 'Guntur', gst: '37AABCA7766K1Z8', credit_limit: 500000, credit_days: 30, outstanding: 0, total_sales: 0, total_paid: 0, active: true },
  ];

  const sales: SaleRecord[] = [
    { id: '6ac216cdd1fe0e69b644a8f7', sale_no: 'SAL-2026-000002', date: '2026-10-04', time: '14:34', customer_id: 'c-1', customer_name: 'Sharan', lorry_no: '3424', lorry_name: 'sharan', driver_name: 'Raju', phone: '9848011223', material: '40mm Aggregate', unit: 3, unit_label: 'ton', rate: 850, gross: 2550, discount: 0, net_amount: 2550, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 2550, payment_mode: 'credit', payment_status: 'unpaid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-2', sale_no: 'S20261004143001', date: '2026-10-04', time: '14:30', customer_id: 'c-1', customer_name: 'Sharan', lorry_no: '3424', lorry_name: 'sharan', driver_name: 'Raju', phone: '9848011223', material: 'Manufactured Sand', unit: 8, unit_label: 'ton', rate: 1100, gross: 8800, discount: 200, net_amount: 8600, cash: 8000, gpay_upi: 300, bank: 300, total_paid: 8600, balance: 0, payment_mode: 'mixed', payment_status: 'paid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-3', sale_no: 'S20261004142702', date: '2026-10-04', time: '14:27', customer_id: 'c-1', customer_name: 'Sharan', lorry_no: '3424', lorry_name: 'sharan', driver_name: 'Raju', phone: '9848011223', material: 'brick', unit: 2, unit_label: 'ton', rate: 1, gross: 2, discount: 0, net_amount: 2, cash: 1, gpay_upi: 1, bank: 0, total_paid: 2, balance: 0, payment_mode: 'mixed', payment_status: 'paid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-4', sale_no: 'SAL-TEST-001', date: '2026-09-20', time: '16:50', customer_id: 'c-2', customer_name: 's', lorry_no: 'TS09 GH 1122', lorry_name: 'Nagarjuna Roadways', driver_name: 'Srinu', phone: '9849022334', material: 'Manufactured Sand', unit: 5.6, unit_label: 'ton', rate: 4300, gross: 24080, discount: 300, net_amount: 23780, cash: 23780, gpay_upi: 0, bank: 0, total_paid: 23780, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-5', sale_no: 'SAL-2026-000001', date: '2026-09-20', time: '22:04', customer_id: 'c-3', customer_name: 'Nagarjuna Roadways', lorry_no: 'TS09 GH 1122', lorry_name: 'Nagarjuna Roadways', material: '6mm Aggregate', unit: 1, unit_label: 'ton', rate: 1, gross: 1, discount: 1, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-6', sale_no: 'S20260915181300', date: '2026-09-15', time: '18:13', customer_id: 'c-4', customer_name: 'raja', lorry_no: '1234', lorry_name: 'ab', material: 'ab', unit: 3, unit_label: 'ton', rate: 1200, gross: 3600, discount: 200, net_amount: 3400, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 3400, payment_mode: 'credit', payment_status: 'unpaid', created_by: 'Sharan', status: 'delivered' },
    { id: 's-7', sale_no: 'DSP-2026-0008', date: '2026-09-13', time: '11:20', customer_id: 'c-5', customer_name: 'Shree Balaji Infra', lorry_no: 'MH14 CD 9982', lorry_name: 'Balaji Tipper', material: 'Stone Dust', unit: 90, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-8', sale_no: 'DSP-2026-0007', date: '2026-09-12', time: '15:10', customer_id: 'c-3', customer_name: 'Nagarjuna Roadways', lorry_no: 'TS09 IJ 3344', lorry_name: 'Nagarjuna Fleet', material: '40mm Aggregate', unit: 180, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-9', sale_no: 'DSP-2026-0006', date: '2026-09-12', time: '12:05', customer_id: 'c-6', customer_name: 'Krishna Infra', lorry_no: 'MH12 PQ 9012', lorry_name: 'Krishna Carrier', material: 'Manufactured Sand', unit: 120, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-10', sale_no: 'DSP-2026-0005', date: '2026-09-11', time: '09:45', customer_id: 'c-6', customer_name: 'Krishna Infra', lorry_no: 'MH12 PQ 9012', lorry_name: 'Krishna Carrier', material: '6mm Aggregate', unit: 75, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-11', sale_no: 'DSP-2026-0004', date: '2026-09-12', time: '16:30', customer_id: 'c-7', customer_name: 'BuildWell Constructions', lorry_no: 'AP29 KL 5566', lorry_name: 'BuildWell Dumper', material: '20mm Aggregate', unit: 150, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-12', sale_no: 'DSP-2026-0003', date: '2026-09-13', time: '10:15', customer_id: 'c-8', customer_name: 'Telangana Stone Works', lorry_no: 'MH12 AB 4521', lorry_name: 'TSW Hauler', material: 'GSB Mix', unit: 100, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-13', sale_no: 'DSP-2026-0002', date: '2026-09-13', time: '14:00', customer_id: 'c-9', customer_name: 'Highway Roads Corp', lorry_no: 'MH14 CD 9982', lorry_name: 'Balaji Tipper', material: '10mm Aggregate', unit: 200, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
    { id: 's-14', sale_no: 'DSP-2026-0001', date: '2026-09-10', time: '08:30', customer_id: 'c-7', customer_name: 'BuildWell Constructions', lorry_no: 'TS09 GH 1122', lorry_name: 'Nagarjuna Roadways', material: '20mm Aggregate', unit: 70, unit_label: 'ton', rate: 0, gross: 0, discount: 0, net_amount: 0, cash: 0, gpay_upi: 0, bank: 0, total_paid: 0, balance: 0, payment_mode: 'cash', payment_status: 'paid', created_by: 'Suresh Nair', status: 'delivered' },
  ];

  const lorries: LorryRecord[] = [
    { id: 'l-1', lorry_no: '3424', lorry_name: 'sharan', customer_name: 'Sharan', driver: 'Raju', phone: '9848011223', type: '10-Wheeler Tipper', length: 2, breadth: 2, height: 2, cft: 8, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 3, total_qty: 13, total_sales: 11152, last_seen: '2026-10-04', first_seen: '2026-09-18' },
    { id: 'l-2', lorry_no: 'TS09 GH 1122', lorry_name: 'Nagarjuna Roadways', customer_name: 'Nagarjuna Roadways', driver: 'Srinu', phone: '9849022334', type: '12-Wheeler Dumper', length: 18, breadth: 7.5, height: 4.5, cft: 607.5, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 3, total_qty: 76.6, total_sales: 23780, last_seen: '2026-09-20', first_seen: '2026-09-10' },
    { id: 'l-3', lorry_no: '1234', lorry_name: 'ab', customer_name: 'raja', driver: 'Kiran', phone: '9988776655', type: '6-Wheeler Tipper', length: 12, breadth: 6.5, height: 3.5, cft: 273, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 1, total_qty: 3, total_sales: 3400, last_seen: '2026-09-15', first_seen: '2026-09-15' },
    { id: 'l-4', lorry_no: 'MH14 CD 9982', lorry_name: 'Balaji Tipper', customer_name: 'Shree Balaji Infra', driver: 'Pradeep', phone: '9885012345', type: '12-Wheeler Dumper', length: 18, breadth: 7.5, height: 5, cft: 675, formula: 'L*B*H', ownership: 'Hired', status: 'active', visits: 2, total_qty: 290, total_sales: 0, last_seen: '2026-09-13', first_seen: '2026-09-11' },
    { id: 'l-5', lorry_no: 'TS09 IJ 3344', lorry_name: 'Nagarjuna Fleet', customer_name: 'Nagarjuna Roadways', driver: 'Ramesh', phone: '9701122334', type: '14-Wheeler Taurus', length: 20, breadth: 8, height: 5, cft: 800, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 1, total_qty: 180, total_sales: 0, last_seen: '2026-09-12', first_seen: '2026-09-12' },
    { id: 'l-6', lorry_no: 'MH12 PQ 9012', lorry_name: 'Krishna Carrier', customer_name: 'Krishna Infra', driver: 'Ganesh', phone: '9848199887', type: '10-Wheeler Tipper', length: 16, breadth: 7, height: 4.5, cft: 504, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 2, total_qty: 195, total_sales: 0, last_seen: '2026-09-12', first_seen: '2026-09-11' },
    { id: 'l-7', lorry_no: 'AP29 KL 5566', lorry_name: 'BuildWell Dumper', customer_name: 'BuildWell Constructions', driver: 'Venkatesh', phone: '9908123456', type: '12-Wheeler Dumper', length: 18, breadth: 7.5, height: 4.5, cft: 607.5, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 1, total_qty: 150, total_sales: 0, last_seen: '2026-09-12', first_seen: '2026-09-12' },
    { id: 'l-8', lorry_no: 'MH12 AB 4521', lorry_name: 'TSW Hauler', customer_name: 'Telangana Stone Works', driver: 'Santosh', phone: '9866554433', type: '10-Wheeler Tipper', length: 16, breadth: 7, height: 4, cft: 448, formula: 'L*B*H', ownership: 'Company', status: 'active', visits: 1, total_qty: 100, total_sales: 0, last_seen: '2026-09-13', first_seen: '2026-09-13' },
    { id: 'l-9', lorry_no: 'TS07 EF 7788', lorry_name: 'Hillcrest Tipper 1', customer_name: 'Internal Fleet', driver: 'Anil', phone: '9000112233', type: '10-Wheeler Tipper', length: 16, breadth: 7, height: 4, cft: 448, formula: 'L*B*H', ownership: 'Company', status: 'active', visits: 4, total_qty: 80, total_sales: 0, last_seen: '2026-10-02', first_seen: '2026-09-01' },
    { id: 'l-10', lorry_no: 'TS07 EF 7789', lorry_name: 'Hillcrest Tipper 2', customer_name: 'Internal Fleet', driver: 'Babu', phone: '9000112244', type: '10-Wheeler Tipper', length: 16, breadth: 7, height: 4, cft: 448, formula: 'L*B*H', ownership: 'Company', status: 'active', visits: 3, total_qty: 65, total_sales: 0, last_seen: '2026-10-01', first_seen: '2026-09-02' },
    { id: 'l-11', lorry_no: 'AP16 XY 4411', lorry_name: 'Apex Carrier', customer_name: 'Apex Builders', driver: 'Naresh', phone: '9849556677', type: '12-Wheeler Dumper', length: 18, breadth: 7.5, height: 4.5, cft: 607.5, formula: 'L*B*H', ownership: 'Customer', status: 'active', visits: 2, total_qty: 40, total_sales: 0, last_seen: '2026-09-28', first_seen: '2026-09-15' },
    { id: 'l-12', lorry_no: 'TS08 CD 2200', lorry_name: 'Deccan Hauler', customer_name: 'Highway Roads Corp', driver: 'Suresh', phone: '9440112233', type: '14-Wheeler Taurus', length: 20, breadth: 8, height: 5, cft: 800, formula: 'L*B*H', ownership: 'Hired', status: 'active', visits: 2, total_qty: 110, total_sales: 0, last_seen: '2026-09-25', first_seen: '2026-09-10' },
  ];

  const sales_orders: SalesOrderRecord[] = [
    { id: 'so-1', order_no: 'SO-2026-0010', customer: 'Highway Roads Corp', order_date: '2026-10-04', delivery: '2026-10-06', product: '20mm Aggregate', qty: 250, unit: 'ton', rate: 820, total: 205000, grand_total: 215250, status: 'pending' },
    { id: 'so-2', order_no: 'SO-2026-0009', customer: 'BuildWell Constructions', order_date: '2026-10-03', delivery: '2026-10-05', product: 'Manufactured Sand', qty: 120, unit: 'ton', rate: 1100, total: 132000, grand_total: 138600, status: 'pending' },
    { id: 'so-3', order_no: 'SO-2026-0008', customer: 'Shree Balaji Infra', order_date: '2026-10-01', delivery: '2026-10-02', product: '40mm Aggregate', qty: 180, unit: 'ton', rate: 850, total: 153000, grand_total: 160650, status: 'approved' },
    { id: 'so-4', order_no: 'SO-2026-0007', customer: 'Krishna Infra', order_date: '2026-09-28', delivery: '2026-09-30', product: '10mm Aggregate', qty: 100, unit: 'ton', rate: 880, total: 88000, grand_total: 92400, status: 'dispatched' },
    { id: 'so-5', order_no: 'SO-2026-0006', customer: 'Nagarjuna Roadways', order_date: '2026-09-25', delivery: '2026-09-27', product: 'GSB Mix', qty: 300, unit: 'ton', rate: 650, total: 195000, grand_total: 204750, status: 'completed' },
    { id: 'so-6', order_no: 'SO-2026-0005', customer: 'Telangana Stone Works', order_date: '2026-09-22', delivery: '2026-09-24', product: '6mm Aggregate', qty: 80, unit: 'ton', rate: 900, total: 72000, grand_total: 75600, status: 'completed' },
    { id: 'so-7', order_no: 'SO-2026-0004', customer: 'Apex Builders', order_date: '2026-09-20', delivery: '2026-09-22', product: 'Manufactured Sand', qty: 150, unit: 'ton', rate: 1100, total: 165000, grand_total: 173250, status: 'completed' },
    { id: 'so-8', order_no: 'SO-2026-0003', customer: 'Sharan', order_date: '2026-09-18', delivery: '2026-09-19', product: '40mm Aggregate', qty: 50, unit: 'ton', rate: 850, total: 42500, grand_total: 44625, status: 'completed' },
    { id: 'so-9', order_no: 'SO-2026-0002', customer: 'raja', order_date: '2026-09-15', delivery: '2026-09-16', product: 'Stone Dust', qty: 60, unit: 'ton', rate: 550, total: 33000, grand_total: 34650, status: 'completed' },
    { id: 'so-10', order_no: 'SO-2026-0001', customer: 'Highway Roads Corp', order_date: '2026-09-10', delivery: '2026-09-12', product: 'WMM', qty: 200, unit: 'ton', rate: 720, total: 144000, grand_total: 151200, status: 'completed' },
  ];

  const invoices: InvoiceRecord[] = [
    { id: 'inv-1', invoice_no: 'INV-2026-0008', customer: 'Sharan', product: '40mm Aggregate', qty: 3, rate: 850, grand_total: 2550, paid: 0, balance: 2550, date: '2026-10-04', due: '2026-11-03', payment_status: 'unpaid', status: 'issued' },
    { id: 'inv-2', invoice_no: 'INV-2026-0007', customer: 'raja', product: 'ab', qty: 3, rate: 1200, grand_total: 3400, paid: 0, balance: 3400, date: '2026-09-15', due: '2026-09-30', payment_status: 'unpaid', status: 'overdue' },
    { id: 'inv-3', invoice_no: 'INV-2026-0006', customer: 'Sharan', product: 'Manufactured Sand', qty: 8, rate: 1100, grand_total: 8600, paid: 8600, balance: 0, date: '2026-10-04', due: '2026-11-03', payment_status: 'paid', status: 'settled' },
    { id: 'inv-4', invoice_no: 'INV-2026-0005', customer: 's', product: 'Manufactured Sand', qty: 5.6, rate: 4300, grand_total: 23780, paid: 23780, balance: 0, date: '2026-09-20', due: '2026-10-20', payment_status: 'paid', status: 'settled' },
    { id: 'inv-5', invoice_no: 'INV-2026-0004', customer: 'Highway Roads Corp', product: '20mm Aggregate', qty: 200, rate: 820, grand_total: 164000, paid: 164000, balance: 0, date: '2026-09-13', due: '2026-10-13', payment_status: 'paid', status: 'settled' },
    { id: 'inv-6', invoice_no: 'INV-2026-0003', customer: 'BuildWell Constructions', product: '20mm Aggregate', qty: 150, rate: 820, grand_total: 123000, paid: 123000, balance: 0, date: '2026-09-12', due: '2026-10-12', payment_status: 'paid', status: 'settled' },
    { id: 'inv-7', invoice_no: 'INV-2026-0002', customer: 'Krishna Infra', product: 'Manufactured Sand', qty: 120, rate: 1100, grand_total: 132000, paid: 132000, balance: 0, date: '2026-09-12', due: '2026-10-12', payment_status: 'paid', status: 'settled' },
    { id: 'inv-8', invoice_no: 'INV-2026-0001', customer: 'Nagarjuna Roadways', product: '40mm Aggregate', qty: 180, rate: 850, grand_total: 153000, paid: 153000, balance: 0, date: '2026-09-12', due: '2026-10-12', payment_status: 'paid', status: 'settled' },
  ];

  const payments: PaymentRecord[] = Array.from({ length: 21 }, (_, idx) => {
    const samples: Array<Partial<PaymentRecord>> = [
      { payment_no: 'PAY-2026-0021', type: 'receipt', party_type: 'customer', party: 'Sharan', reference: 'S20261004143001', amount: 8600, mode: 'cash', date: '2026-10-04', bank_account: 'Cash Drawer' },
      { payment_no: 'PAY-2026-0020', type: 'receipt', party_type: 'customer', party: 's', reference: 'SAL-TEST-001', amount: 23780, mode: 'cash', date: '2026-09-20', bank_account: 'Cash Drawer' },
      { payment_no: 'PAY-2026-0019', type: 'receipt', party_type: 'customer', party: 'Highway Roads Corp', reference: 'INV-2026-0004', amount: 164000, mode: 'rtgs', date: '2026-09-18', bank_account: 'HDFC Current' },
      { payment_no: 'PAY-2026-0018', type: 'receipt', party_type: 'customer', party: 'BuildWell Constructions', reference: 'INV-2026-0003', amount: 123000, mode: 'neft', date: '2026-09-17', bank_account: 'HDFC Current' },
      { payment_no: 'PAY-2026-0017', type: 'receipt', party_type: 'customer', party: 'Krishna Infra', reference: 'INV-2026-0002', amount: 132000, mode: 'bank transfer', date: '2026-09-16', bank_account: 'ICICI Business' },
      { payment_no: 'PAY-2026-0016', type: 'receipt', party_type: 'customer', party: 'Nagarjuna Roadways', reference: 'INV-2026-0001', amount: 153000, mode: 'rtgs', date: '2026-09-15', bank_account: 'HDFC Current' },
    ];
    const base = samples[idx % samples.length];
    const amount = idx < 6 ? (base.amount ?? 15000) : Math.round((842089 - 604380) / 15);
    return {
      id: `pay-${idx + 1}`,
      payment_no: `PAY-2026-${String(21 - idx).padStart(4, '0')}`,
      type: idx % 5 === 4 ? 'payment' : 'receipt',
      party_type: idx % 5 === 4 ? 'supplier' : 'customer',
      party: base.party ?? 'Apex Builders',
      reference: base.reference ?? `REF-${100 + idx}`,
      amount: idx === 20 ? 842089 - 604380 - 14 * Math.round((842089 - 604380) / 15) : amount,
      mode: base.mode ?? 'upi',
      date: base.date ?? '2026-09-14',
      bank_account: base.bank_account ?? 'HDFC Current',
      status: 'cleared',
    };
  });

  const suppliers = [
    { id: 'sup-1', name: 'Annapurna Quarries', quarry: 'Choutuppal Quarry', phone: '9848112233', active: true },
    { id: 'sup-2', name: 'Sri Venkateshwara Mines', quarry: 'Bibinagar Site 2', phone: '9849223344', active: true },
    { id: 'sup-3', name: 'Deccan Boulders', quarry: 'Shamshabad Ridge', phone: '9701334455', active: true },
    { id: 'sup-4', name: 'Kaveri Aggregates', quarry: 'Nalgonda Belt', phone: '9988445566', active: true },
    { id: 'sup-5', name: 'Balaji Quarry', quarry: 'Ghatkesar', phone: '9885556677', active: true },
    { id: 'sup-6', name: 'Nizamabad Stone Co', quarry: 'Dichpally', phone: '9848667788', active: true },
    { id: 'sup-7', name: 'Surya Minerals', quarry: 'Tandur', phone: '9908778899', active: true },
    { id: 'sup-8', name: 'Vijaya Crushers', quarry: 'Keesara', phone: '9866889900', active: true },
  ];

  const purchases: PurchaseRecord[] = [
    { id: '6ac218a48ed268fcb907b079', purchase_code: 'PUR-2026-000001', date: '2026-10-04', time: '14:40', supplier: 'Annapurna Quarries', lorry_no: '3424', driver: 'Raju', slip_no: 'SL-101', challan_no: 'CH-101', royalty_pass: 'RP-4401', quarry_source: 'Choutuppal Quarry', raw_material: 'sakka', quantity: 3, unit: 'ton', rate_type: 'Rate per Tonne', rate: 450, gross: 1350, transport: 500, royalty: 150, loading: 0, unloading: 0, weighbridge: 100, labour: 0, tax: 0, other: 0, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 2100, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-2', purchase_code: 'PUR-2026-000002', date: '2026-10-03', time: '11:20', supplier: 'Annapurna Quarries', lorry_no: 'TS07 EF 7788', driver: 'Anil', slip_no: 'SL-102', raw_material: 'Boulders', quantity: 26.3, unit: 'ton', rate_type: 'Rate per Tonne', rate: 380, gross: 9994, transport: 3500, royalty: 1200, loading: 400, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 500, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 15894, paid: 0, payment_status: 'pending', approval_status: 'pending', created_by: 'Suresh Nair' },
    { id: 'pur-3', purchase_code: 'PUR-2026-000003', date: '2026-10-02', time: '09:15', supplier: 'Sri Venkateshwara Mines', lorry_no: 'TS07 EF 7789', driver: 'Babu', slip_no: 'SL-103', raw_material: 'Boulders', quantity: 28.5, unit: 'ton', rate_type: 'Rate per Tonne', rate: 375, gross: 10687.5, transport: 4000, royalty: 1300, loading: 400, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 600, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 17287.5, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Suresh Nair' },
    { id: 'pur-4', purchase_code: 'PUR-2026-000004', date: '2026-10-01', time: '16:10', supplier: 'Deccan Boulders', lorry_no: 'MH14 CD 9982', driver: 'Pradeep', slip_no: 'SL-104', raw_material: 'Boulders', quantity: 31.2, unit: 'ton', rate_type: 'Rate per Tonne', rate: 390, gross: 12168, transport: 4500, royalty: 1400, loading: 500, unloading: 250, weighbridge: 100, labour: 0, tax: 0, other: 1200, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 20118, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-5', purchase_code: 'PUR-2026-000005', date: '2026-09-29', time: '13:45', supplier: 'Kaveri Aggregates', lorry_no: 'TS09 GH 1122', driver: 'Srinu', slip_no: 'SL-105', raw_material: 'Gravel', quantity: 24.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 410, gross: 9840, transport: 3800, royalty: 1100, loading: 400, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 900, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 16340, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Suresh Nair' },
    { id: 'pur-6', purchase_code: 'PUR-2026-000006', date: '2026-09-27', time: '10:30', supplier: 'Balaji Quarry', lorry_no: 'MH12 PQ 9012', driver: 'Ganesh', slip_no: 'SL-106', raw_material: 'Boulders', quantity: 25.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 380, gross: 9500, transport: 4200, royalty: 1150, loading: 350, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 1000, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 16500, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-7', purchase_code: 'PUR-2026-000007', date: '2026-09-25', time: '15:00', supplier: 'Nizamabad Stone Co', lorry_no: 'TS09 IJ 3344', driver: 'Ramesh', slip_no: 'SL-107', raw_material: 'WMM Mix Material', quantity: 22.5, unit: 'ton', rate_type: 'Rate per Tonne', rate: 420, gross: 9450, transport: 3600, royalty: 1000, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 800, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 15400, paid: 0, payment_status: 'pending', approval_status: 'pending', created_by: 'Suresh Nair' },
    { id: 'pur-8', purchase_code: 'PUR-2026-000008', date: '2026-09-23', time: '12:10', supplier: 'Annapurna Quarries', lorry_no: 'AP29 KL 5566', driver: 'Venkatesh', slip_no: 'SL-108', raw_material: 'Boulders', quantity: 27.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 380, gross: 10260, transport: 4000, royalty: 1200, loading: 400, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 950, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 17110, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-9', purchase_code: 'PUR-2026-000009', date: '2026-09-21', time: '09:50', supplier: 'Sri Venkateshwara Mines', lorry_no: 'MH12 AB 4521', driver: 'Santosh', slip_no: 'SL-109', raw_material: 'Quarry Dust', quantity: 20.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 320, gross: 6400, transport: 3200, royalty: 800, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 700, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 11650, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Suresh Nair' },
    { id: 'pur-10', purchase_code: 'PUR-2026-000010', date: '2026-09-19', time: '17:20', supplier: 'Deccan Boulders', lorry_no: 'TS08 CD 2200', driver: 'Suresh', slip_no: 'SL-110', raw_material: 'Boulders', quantity: 26.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 385, gross: 10010, transport: 4100, royalty: 1200, loading: 400, unloading: 200, weighbridge: 100, labour: 0, tax: 0, other: 900, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 16910, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-11', purchase_code: 'PUR-2026-000011', date: '2026-09-17', time: '14:05', supplier: 'Kaveri Aggregates', lorry_no: 'AP16 XY 4411', driver: 'Naresh', slip_no: 'SL-111', raw_material: 'Gravel', quantity: 21.5, unit: 'ton', rate_type: 'Rate per Tonne', rate: 370, gross: 7955, transport: 3400, royalty: 900, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 800, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 13605, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Suresh Nair' },
    { id: 'pur-12', purchase_code: 'PUR-2026-000012', date: '2026-09-15', time: '11:35', supplier: 'Balaji Quarry', lorry_no: '3424', driver: 'Raju', slip_no: 'SL-112', raw_material: 'Boulders', quantity: 19.65, unit: 'ton', rate_type: 'Rate per Tonne', rate: 380, gross: 7467, transport: 3200, royalty: 850, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 750, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 12817, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
    { id: 'pur-13', purchase_code: 'PUR-2026-000013', date: '2026-09-13', time: '10:00', supplier: 'Annapurna Quarries', lorry_no: 'TS07 EF 7788', driver: 'Anil', slip_no: 'SL-113', raw_material: 'River Sand', quantity: 18.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 350, gross: 6300, transport: 3500, royalty: 800, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 700, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 11850, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Suresh Nair' },
    { id: 'pur-14', purchase_code: 'PUR-2026-000014', date: '2026-09-11', time: '08:45', supplier: 'Nizamabad Stone Co', lorry_no: 'TS07 EF 7789', driver: 'Babu', slip_no: 'SL-114', raw_material: 'Boulders', quantity: 20.0, unit: 'ton', rate_type: 'Rate per Tonne', rate: 334.675, gross: 6693.5, transport: 3500, royalty: 900, loading: 300, unloading: 150, weighbridge: 100, labour: 0, tax: 0, other: 60, discount: 0, quality_deduction: 0, waiting_charge_type: 'No Waiting Charge', waiting_charge: 0, total: 11703.5, paid: 0, payment_status: 'pending', approval_status: 'accepted', created_by: 'Sharan' },
  ];

  const expenses: ExpenseRecord[] = [
    { id: 'exp-1', expense_code: 'EXP-2026-000043', date: '2026-10-04', time: '15:10', category: 'fuel', particulars: 'Diesel fill - Excavator & Tippers', vendor: 'HPCL Highway Bunk', vehicle_no: 'TS07 EF 7788', amount: 52000, payment_mode: 'Bank Transfer', created_by: 'Sharan' },
    { id: 'exp-2', expense_code: 'EXP-2026-000042', date: '2026-10-03', time: '12:30', category: 'maintenance', particulars: 'Cone crusher mantle replacement', vendor: 'Metso Spares India', amount: 84000, payment_mode: 'Bank Transfer', created_by: 'Suresh Nair' },
    { id: 'exp-3', expense_code: 'EXP-2026-000041', date: '2026-10-02', time: '10:00', category: 'utility', particulars: 'Electricity bill September - 33kV feeder', vendor: 'TSSPDCL', amount: 145000, payment_mode: 'Bank Transfer', created_by: 'Mahesh Kumar' },
    { id: 'exp-4', expense_code: 'EXP-2026-000040', date: '2026-10-01', time: '17:45', category: 'maintenance', particulars: 'Jaw plate replacement', vendor: 'Deccan Foundry', amount: 42000, payment_mode: 'Cash', created_by: 'Suresh Nair' },
    { id: 'exp-5', expense_code: 'EXP-2026-000039', date: '2026-09-29', time: '14:20', category: 'fuel', particulars: 'Diesel generator & loader fuel', vendor: 'IndianOil Depot', vehicle_no: 'TS07 EF 7789', amount: 48500, payment_mode: 'UPI / GPay', created_by: 'Sharan' },
    { id: 'exp-6', expense_code: 'EXP-2026-000038', date: '2026-09-28', time: '11:15', category: 'fuel', particulars: 'Tipper fleet HSD refill', vendor: 'BPCL Station', vehicle_no: 'MH12 AB 4521', amount: 46000, payment_mode: 'Cash', created_by: 'Suresh Nair' },
    { id: 'exp-7', expense_code: 'EXP-2026-000037', date: '2026-09-26', time: '16:00', category: 'maintenance', particulars: 'Conveyor belt splicing & rollers', vendor: 'RubberTech Hydraulics', amount: 38000, payment_mode: 'Bank Transfer', created_by: 'Suresh Nair' },
    { id: 'exp-8', expense_code: 'EXP-2026-000036', date: '2026-09-25', time: '09:30', category: 'fuel', particulars: 'Wheel loader diesel barrel', vendor: 'HPCL Highway Bunk', vehicle_no: 'TS07 EF 7788', amount: 42000, payment_mode: 'Cash', created_by: 'Sharan' },
    { id: 'exp-9', expense_code: 'EXP-2026-000035', date: '2026-09-24', time: '13:40', category: 'raw material', particulars: 'Explosive blasting consumables', vendor: 'Premier Explosives', amount: 36000, payment_mode: 'Bank Transfer', created_by: 'Sharan' },
    { id: 'exp-10', expense_code: 'EXP-2026-000034', date: '2026-09-22', time: '15:20', category: 'fuel', particulars: 'Tipper fleet fuel advance', vendor: 'IndianOil Depot', vehicle_no: 'TS08 CD 2200', amount: 40000, payment_mode: 'UPI / GPay', created_by: 'Mahesh Kumar' },
    { id: 'exp-11', expense_code: 'EXP-2026-000033', date: '2026-09-20', time: '18:00', category: 'maintenance', particulars: 'Screen mesh 20mm & 10mm replacement', vendor: 'WireMesh Co', amount: 31000, payment_mode: 'Cash', created_by: 'Suresh Nair' },
    { id: 'exp-12', expense_code: 'EXP-2026-000032', date: '2026-09-18', time: '10:45', category: 'maintenance', particulars: 'Hydraulic hose & seal kit', vendor: 'HydraFlow', vehicle_no: 'TS07 EF 7788', amount: 23000, payment_mode: 'Cash', created_by: 'Suresh Nair' },
    { id: 'exp-13', expense_code: 'EXP-2026-000031', date: '2026-09-16', time: '14:10', category: 'transport', particulars: 'Hired dumper freight settlement', vendor: 'Deccan Logistics', vehicle_no: 'TS08 CD 2200', amount: 18500, payment_mode: 'Bank Transfer', created_by: 'Mahesh Kumar' },
    { id: 'exp-14', expense_code: 'EXP-2026-000030', date: '2026-09-15', time: '12:00', category: 'salary', particulars: 'Contract operator overtime payout', vendor: 'Plant Crew', amount: 14000, payment_mode: 'Cash', created_by: 'Sharan' },
    { id: 'exp-15', expense_code: 'EXP-2026-000029', date: '2026-09-13', time: '11:25', category: 'spare', particulars: 'V-belts & bearing pack', vendor: 'SKF Distributors', amount: 6500, payment_mode: 'UPI / GPay', created_by: 'Suresh Nair' },
    { id: 'exp-16', expense_code: 'EXP-2026-000028', date: '2026-09-12', time: '16:30', category: 'office', particulars: 'Weighbridge thermal paper & stationery', vendor: 'City Stationers', amount: 4200, payment_mode: 'Cash', created_by: 'Mahesh Kumar' },
    { id: 'exp-17', expense_code: 'EXP-2026-000027', date: '2026-09-10', time: '09:15', category: 'misc', particulars: 'Site security & water tanker', vendor: 'Local Vendor', amount: 3500, payment_mode: 'Cash', created_by: 'Vikram Singh' },
  ];

  const stock_items: StockItemRecord[] = [
    { id: 'st-r1', name: 'sakka', item_type: 'Raw Material', available: 0, unit: 'cubic_meter', reorder_level: 20, unit_value: 450, location: 'Primary Yard' },
    { id: 'st-r2', name: 'WMM Mix Material', item_type: 'Raw Material', available: 85, unit: 'ton', reorder_level: 40, unit_value: 420, location: 'Primary Yard' },
    { id: 'st-r3', name: 'Gravel', item_type: 'Raw Material', available: 340, unit: 'ton', reorder_level: 100, unit_value: 395, location: 'Hopper Bay 2' },
    { id: 'st-r4', name: 'Boulders', item_type: 'Raw Material', available: 1274, unit: 'ton', reorder_level: 300, unit_value: 380, location: 'Primary Yard' },
    { id: 'st-r5', name: 'River Sand', item_type: 'Raw Material', available: 110, unit: 'ton', reorder_level: 50, unit_value: 350, location: 'Bay 3' },
    { id: 'st-r6', name: 'Quarry Dust', item_type: 'Raw Material', available: 105, unit: 'ton', reorder_level: 50, unit_value: 320, location: 'Bay 4' },

    { id: 'st-f1', name: '20mm Aggregate', item_type: 'Finished Product', available: 680, unit: 'ton', reorder_level: 150, unit_value: 820, location: 'Stockpile A' },
    { id: 'st-f2', name: '40mm Aggregate', item_type: 'Finished Product', available: 490, unit: 'ton', reorder_level: 120, unit_value: 850, location: 'Stockpile B' },
    { id: 'st-f3', name: '10mm Aggregate', item_type: 'Finished Product', available: 360, unit: 'ton', reorder_level: 100, unit_value: 880, location: 'Stockpile C' },
    { id: 'st-f4', name: 'Manufactured Sand', item_type: 'Finished Product', available: 420, unit: 'ton', reorder_level: 120, unit_value: 1100, location: 'M-Sand Silo' },
    { id: 'st-f5', name: '6mm Aggregate', item_type: 'Finished Product', available: 38, unit: 'ton', reorder_level: 60, unit_value: 900, location: 'Stockpile D' },
    { id: 'st-f6', name: 'GSB Mix', item_type: 'Finished Product', available: 12, unit: 'ton', reorder_level: 30, unit_value: 650, location: 'Stockpile E' },
    { id: 'st-f7', name: 'Stone Dust', item_type: 'Finished Product', available: 260, unit: 'ton', reorder_level: 80, unit_value: 550, location: 'Stockpile F' },
    { id: 'st-f8', name: 'WMM', item_type: 'Finished Product', available: 210, unit: 'ton', reorder_level: 75, unit_value: 720, location: 'Stockpile G' },
    { id: 'st-f9', name: 'Wet Mix', item_type: 'Finished Product', available: 145, unit: 'ton', reorder_level: 50, unit_value: 700, location: 'Stockpile H' },
    { id: 'st-f10', name: 'Crusher Dust', item_type: 'Finished Product', available: 185, unit: 'ton', reorder_level: 60, unit_value: 520, location: 'Bay 5' },
    { id: 'st-f11', name: 'Ballast', item_type: 'Finished Product', available: 15, unit: 'ton', reorder_level: 40, unit_value: 780, location: 'Track Bay' },
    { id: 'st-f12', name: 'Plaster Sand', item_type: 'Finished Product', available: 140, unit: 'ton', reorder_level: 50, unit_value: 1150, location: 'P-Sand Silo' },
  ];

  const stock_movements: StockMovementRecord[] = [
    { id: 'sm-1', reference: 'STK-2026-0010', date: '2026-10-04', material: '20mm Aggregate', item_type: 'Finished Product', movement_type: 'Stock In', stock_in: 95, stock_out: 0, running_qty: 680, unit: 'ton', from_location: 'Crusher Line 1', to_location: 'Stockpile A', source: 'Production Shift', created_by: 'Suresh Nair' },
    { id: 'sm-2', reference: 'STK-2026-0009', date: '2026-10-04', material: '40mm Aggregate', item_type: 'Finished Product', movement_type: 'Stock Out', stock_in: 0, stock_out: 3, running_qty: 490, unit: 'ton', from_location: 'Stockpile B', to_location: 'Customer Lorry 3424', source: 'SAL-2026-000002', created_by: 'Sharan' },
    { id: 'sm-3', reference: 'STK-2026-0008', date: '2026-10-03', material: 'Boulders', item_type: 'Raw Material', movement_type: 'Stock In', stock_in: 54.8, stock_out: 0, running_qty: 1274, unit: 'ton', from_location: 'Annapurna Quarries', to_location: 'Primary Yard', source: 'PUR-2026-000002', created_by: 'Suresh Nair' },
    { id: 'sm-4', reference: 'STK-2026-0007', date: '2026-10-02', material: 'Boulders', item_type: 'Raw Material', movement_type: 'Stock Out', stock_in: 0, stock_out: 180, running_qty: 1219.2, unit: 'ton', from_location: 'Primary Yard', to_location: 'Jaw Crusher', source: 'Production Shift', created_by: 'Suresh Nair' },
    { id: 'sm-5', reference: 'STK-2026-0006', date: '2026-10-01', material: 'Manufactured Sand', item_type: 'Finished Product', movement_type: 'Stock In', stock_in: 75, stock_out: 0, running_qty: 420, unit: 'ton', from_location: 'VSI Unit', to_location: 'M-Sand Silo', source: 'Production Shift', created_by: 'Suresh Nair' },
    { id: 'sm-6', reference: 'STK-2026-0005', date: '2026-09-29', material: 'GSB Mix', item_type: 'Finished Product', movement_type: 'Stock Out', stock_in: 0, stock_out: 100, running_qty: 12, unit: 'ton', from_location: 'Stockpile E', to_location: 'Telangana Stone Works', source: 'DSP-2026-0003', created_by: 'Sharan' },
    { id: 'sm-7', reference: 'STK-2026-0004', date: '2026-09-27', material: '10mm Aggregate', item_type: 'Finished Product', movement_type: 'Stock Out', stock_in: 0, stock_out: 200, running_qty: 360, unit: 'ton', from_location: 'Stockpile C', to_location: 'Highway Roads Corp', source: 'DSP-2026-0002', created_by: 'Suresh Nair' },
    { id: 'sm-8', reference: 'STK-2026-0003', date: '2026-09-25', material: '6mm Aggregate', item_type: 'Finished Product', movement_type: 'Stock Out', stock_in: 0, stock_out: 62, running_qty: 38, unit: 'ton', from_location: 'Stockpile D', to_location: 'Krishna Infra', source: 'DSP-2026-0005', created_by: 'Suresh Nair' },
    { id: 'sm-9', reference: 'STK-2026-0002', date: '2026-09-22', material: 'Gravel', item_type: 'Raw Material', movement_type: 'Stock In', stock_in: 45.15, stock_out: 0, running_qty: 340, unit: 'ton', from_location: 'Kaveri Aggregates', to_location: 'Hopper Bay 2', source: 'PUR-2026-000005', created_by: 'Suresh Nair' },
    { id: 'sm-10', reference: 'STK-2026-0001', date: '2026-09-20', material: 'WMM Mix Material', item_type: 'Raw Material', movement_type: 'Adjustment', stock_in: 0, stock_out: 0, running_qty: 85, unit: 'ton', from_location: 'Primary Yard', to_location: 'Primary Yard', source: 'Physical Audit', created_by: 'Sharan' },
  ];

  const production: ProductionRecord[] = [
    { id: 'prd-1', shift_code: 'PRD-2026-008', date: '2026-10-04', shift: 'Day', raw_material: 'Boulders', raw_consumed: 190, output_product: '20mm Aggregate', output_qty: 165, wastage_qty: 12, machine_hours: 8.5, downtime_hours: 0.5, supervisor: 'Suresh Nair', status: 'pending' },
    { id: 'prd-2', shift_code: 'PRD-2026-007', date: '2026-10-03', shift: 'Day', raw_material: 'Boulders', raw_consumed: 140, output_product: 'Manufactured Sand', output_qty: 118, wastage_qty: 9, machine_hours: 8.0, downtime_hours: 0, supervisor: 'Suresh Nair', status: 'approved' },
    { id: 'prd-3', shift_code: 'PRD-2026-006', date: '2026-10-02', shift: 'Night', raw_material: 'Boulders', raw_consumed: 115, output_product: '40mm Aggregate', output_qty: 98, wastage_qty: 7, machine_hours: 7.5, downtime_hours: 0.5, supervisor: 'Vikram Singh', status: 'approved' },
    { id: 'prd-4', shift_code: 'PRD-2026-005', date: '2026-10-01', shift: 'Day', raw_material: 'Boulders', raw_consumed: 120, output_product: '10mm Aggregate', output_qty: 102, wastage_qty: 8, machine_hours: 8.0, downtime_hours: 0, supervisor: 'Suresh Nair', status: 'approved' },
    { id: 'prd-5', shift_code: 'PRD-2026-004', date: '2026-09-29', shift: 'Day', raw_material: 'Gravel', raw_consumed: 108, output_product: 'Stone Dust', output_qty: 88, wastage_qty: 6, machine_hours: 7.0, downtime_hours: 1.0, supervisor: 'Suresh Nair', status: 'approved' },
    { id: 'prd-6', shift_code: 'PRD-2026-003', date: '2026-09-27', shift: 'Day', raw_material: 'Boulders', raw_consumed: 110, output_product: '20mm Aggregate', output_qty: 90, wastage_qty: 8, machine_hours: 8.0, downtime_hours: 0, supervisor: 'Vikram Singh', status: 'approved' },
    { id: 'prd-7', shift_code: 'PRD-2026-002', date: '2026-09-25', shift: 'Day', raw_material: 'Boulders', raw_consumed: 105, output_product: '6mm Aggregate', output_qty: 82, wastage_qty: 7, machine_hours: 7.5, downtime_hours: 0, supervisor: 'Suresh Nair', status: 'approved' },
    { id: 'prd-8', shift_code: 'PRD-2026-001', date: '2026-09-23', shift: 'Day', raw_material: 'Boulders', raw_consumed: 95, output_product: 'WMM', output_qty: 70, wastage_qty: 6, machine_hours: 7.0, downtime_hours: 0.5, supervisor: 'Suresh Nair', status: 'approved' },
  ];

  const gate_entries: GateEntryRecord[] = [
    { id: 'ge-1', entry_no: 'GE-PF-71293', vehicle_no: 'MH12 AB 4521', driver_name: 'Santosh', purpose: 'Raw Material Inward', material: 'Boulders', supplier_or_customer: 'Annapurna Quarries', entry_time: '2026-10-04 09:15', status: 'pending_first', weighbridge_no: 'WB-01', operator: 'Karthik Reddy' },
    { id: 'ge-2', entry_no: 'GE-002', vehicle_no: 'MH14 CD 9982', driver_name: 'Pradeep', purpose: 'Finished Goods Dispatch', material: '20mm Aggregate', supplier_or_customer: 'Shree Balaji Infra', entry_time: '2026-10-04 09:40', status: 'pending_first', weighbridge_no: 'WB-01', operator: 'Karthik Reddy' },
    { id: 'ge-3', entry_no: 'GE-003', vehicle_no: 'TS09 GH 1122', driver_name: 'Srinu', purpose: 'Finished Goods Dispatch', material: 'Manufactured Sand', supplier_or_customer: 'Nagarjuna Roadways', entry_time: '2026-10-04 10:05', status: 'pending_first', weighbridge_no: 'WB-02', operator: 'Karthik Reddy' },
    { id: 'ge-4', entry_no: 'GE-004', vehicle_no: 'TS07 EF 7788', driver_name: 'Anil', purpose: 'Raw Material Inward', material: 'Boulders', supplier_or_customer: 'Sri Venkateshwara Mines', entry_time: '2026-10-04 10:25', status: 'pending_second', weighbridge_no: 'WB-01', first_weight: 38.4, first_weight_type: 'Loaded', first_slip_no: 'WB1-991', first_time: '10:28', expected_weight: 26.5, operator: 'Karthik Reddy' },
    { id: 'ge-5', entry_no: 'GE-005', vehicle_no: 'AP29 KL 5566', driver_name: 'Venkatesh', purpose: 'Finished Goods Dispatch', material: '40mm Aggregate', supplier_or_customer: 'BuildWell Constructions', entry_time: '2026-10-04 10:45', status: 'pending_second', weighbridge_no: 'WB-02', first_weight: 11.8, first_weight_type: 'Tare', first_slip_no: 'WB2-442', first_time: '10:49', expected_weight: 22.0, operator: 'Karthik Reddy' },
    { id: 'ge-6', entry_no: 'GE-006', vehicle_no: 'MH12 PQ 9012', driver_name: 'Ganesh', purpose: 'Finished Goods Dispatch', material: '10mm Aggregate', supplier_or_customer: 'Krishna Infra', entry_time: '2026-10-04 11:00', status: 'pending_second', weighbridge_no: 'WB-01', first_weight: 12.1, first_weight_type: 'Tare', first_slip_no: 'WB1-992', first_time: '11:05', expected_weight: 20.0, operator: 'Karthik Reddy' },
    { id: 'ge-7', entry_no: 'GE-007', vehicle_no: 'TS08 CD 2200', driver_name: 'Suresh', purpose: 'Raw Material Inward', material: 'Gravel', supplier_or_customer: 'Kaveri Aggregates', entry_time: '2026-10-04 11:20', status: 'inside', weighbridge_no: 'WB-01', operator: 'Vikram Singh' },
    { id: 'ge-8', entry_no: 'GE-008', vehicle_no: 'AP16 XY 4411', driver_name: 'Naresh', purpose: 'Finished Goods Dispatch', material: 'Stone Dust', supplier_or_customer: 'Apex Builders', entry_time: '2026-10-04 11:35', status: 'inside', weighbridge_no: 'WB-02', operator: 'Vikram Singh' },
    { id: 'ge-9', entry_no: 'GE-009', vehicle_no: '3424', driver_name: 'Raju', purpose: 'Finished Goods Dispatch', material: '40mm Aggregate', supplier_or_customer: 'Sharan', entry_time: '2026-10-04 14:20', status: 'completed', weighbridge_no: 'WB-01', first_weight: 10.5, first_weight_type: 'Tare', first_slip_no: 'WB1-990', first_time: '14:22', second_weight: 13.5, second_slip_no: 'WB1-995', second_time: '14:32', net_weight: 3.0, expected_weight: 3.0, diff_pct: 0, operator: 'Karthik Reddy' },
    { id: 'ge-10', entry_no: 'GE-010', vehicle_no: 'TS09 IJ 3344', driver_name: 'Ramesh', purpose: 'Raw Material Inward', material: 'Boulders', supplier_or_customer: 'Deccan Boulders', entry_time: '2026-10-03 16:00', status: 'completed', weighbridge_no: 'WB-01', first_weight: 41.2, first_weight_type: 'Loaded', first_slip_no: 'WB1-988', first_time: '16:04', second_weight: 13.0, second_slip_no: 'WB1-989', second_time: '16:21', net_weight: 28.2, expected_weight: 28.0, diff_pct: 0.7, operator: 'Karthik Reddy' },
  ];

  const approvals: ApprovalRecord[] = [
    { id: 'apr-1', title: 'Material receipt Annapurna - 26.3 ton', subtitle: 'PUR-2026-000002 · Boulders from Choutuppal Quarry', category: 'purchase', amount_label: '₹15,894', requested_by: 'Suresh Nair', date: '2026-10-03', status: 'pending' },
    { id: 'apr-2', title: 'Electricity bill September - ₹1,45,000', subtitle: 'TSSPDCL 33kV Industrial Feeder Monthly Bill', category: 'financial', amount_label: '₹1,45,000', requested_by: 'Mahesh Kumar', date: '2026-10-02', status: 'pending' },
    { id: 'apr-3', title: 'Cone crusher mantle replacement - ₹84,000', subtitle: 'Metso Spares India · Scheduled preventive replacement', category: 'purchase', amount_label: '₹84,000', requested_by: 'Suresh Nair', date: '2026-10-03', status: 'pending' },
    { id: 'apr-4', title: 'Day shift production - 165 tons', subtitle: 'PRD-2026-008 · 20mm Aggregate output verification', category: 'operational', amount_label: '165 tons', requested_by: 'Suresh Nair', date: '2026-10-04', status: 'pending' },
    { id: 'apr-5', title: 'Jaw plate replacement - Rs.42,000', subtitle: 'Deccan Foundry · Primary Jaw Crusher maintenance', category: 'financial', amount_label: '₹42,000', requested_by: 'Suresh Nair', date: '2026-10-01', status: 'pending' },
  ];

  const weighbridge_config: WeighbridgeConfig = {
    tolerance_normal: 1.0,
    tolerance_review: 3.0,
    tolerance_critical: 5.0,
    weighbridges: [
      { id: 'wb-1', code: 'WB-01', capacity: '100t', location: 'Plant Gate' },
      { id: 'wb-2', code: 'WB-02', capacity: '80t', location: 'Yard' },
    ],
  };

  const admin_settings: AdminSettings = {
    seat_limits: { Admin: 5, Manager: 10, Employee: 20 },
    module_access: {
      Admin: { Sales: true, Purchases: true, Expenses: true, Stocks: true, Report: true, Operations: true },
      Manager: { Sales: true, Purchases: true, Expenses: true, Stocks: true, Report: true, Operations: true },
      Employee: { Sales: true, Purchases: false, Expenses: false, Stocks: true, Report: false, Operations: true },
    },
  };

  return {
    users,
    sales,
    customers,
    lorries,
    sales_orders,
    invoices,
    payments,
    purchases,
    suppliers,
    expenses,
    stock_items,
    stock_movements,
    production,
    gate_entries,
    approvals,
    weighbridge_config,
    admin_settings,
  };
}

let cachedDb: AppDatabase | null = null;

export function getDb(): AppDatabase {
  if (cachedDb) return cachedDb;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      cachedDb = JSON.parse(raw) as AppDatabase;
      return cachedDb;
    }
  } catch {
    // fallback to fresh seed
  }
  cachedDb = createSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: AppDatabase): void {
  cachedDb = db;
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // non-fatal if filesystem is read-only
  }
}

export function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
