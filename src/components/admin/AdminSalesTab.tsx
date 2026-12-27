import { useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  Printer,
  UserPlus,
  Receipt,
  Users,
  ShoppingBag,
} from 'lucide-react';
import {
  SITE_IMAGES,
  formatVnd,
  type CatalogItem,
} from '../../data/storeData';
import type {
  CustomerRecord,
  SalesOrder,
  SalesOrderItem,
  SiteSettings,
} from '../../lib/storeService';

interface AdminSalesTabProps {
  catalogItems: CatalogItem[];
  customers: CustomerRecord[];
  orders: SalesOrder[];
  siteSettings: SiteSettings;
  currentUserLabel: string;
  canRecordFinance: boolean;
  onSaveCustomer: (
    customer: Omit<CustomerRecord, 'id'> & { id?: string }
  ) => Promise<CustomerRecord>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onSaveOrder: (
    order: Omit<SalesOrder, 'id' | 'createdBy'> & { id?: string; createdBy?: string },
    autoRecordIncome: boolean
  ) => Promise<SalesOrder>;
  onDeleteOrder: (id: string) => Promise<void>;
}

const PAYMENT_STATUS_META: Record<
  SalesOrder['paymentStatus'],
  { label: string; cls: string }
> = {
  paid: { label: 'Đã thanh toán', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  partial: { label: 'Thanh toán 1 phần', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  unpaid: { label: 'Còn nợ', cls: 'bg-red-50 text-red-700 border-red-200' },
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function AdminSalesTab({
  catalogItems,
  customers,
  orders,
  siteSettings,
  currentUserLabel,
  canRecordFinance,
  onSaveCustomer,
  onDeleteCustomer,
  onSaveOrder,
  onDeleteOrder,
}: AdminSalesTabProps) {
  const [subTab, setSubTab] = useState<'orders' | 'customers'>('orders');
  const [search, setSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  // Order Modal State
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | undefined>(undefined);
  const [orderCode, setOrderCode] = useState('');
  const [orderDate, setOrderDate] = useState(todayIso());
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState('Khách lẻ');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderItems, setOrderItems] = useState<SalesOrderItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash');
  const [paymentStatus, setPaymentStatus] =
    useState<SalesOrder['paymentStatus']>('paid');
  const [paidAmount, setPaidAmount] = useState(0);
  const [orderNote, setOrderNote] = useState('');
  const [autoRecordIncome, setAutoRecordIncome] = useState(true);
  const [savingOrder, setSavingOrder] = useState(false);
  const [formError, setFormError] = useState('');

  // Inline quick add customer inside order modal
  const [quickCustOpen, setQuickCustOpen] = useState(false);
  const [qcName, setQcName] = useState('');
  const [qcPhone, setQcPhone] = useState('');
  const [qcAddress, setQcAddress] = useState('');
  const [savingQuickCust, setSavingQuickCust] = useState(false);

  // Invoice Print Preview Modal
  const [previewOrder, setPreviewOrder] = useState<SalesOrder | null>(null);

  // Customer Directory Modal
  const [editingCustomer, setEditingCustomer] = useState<
    (Omit<CustomerRecord, 'id'> & { id?: string }) | null
  >(null);
  const [savingCustomer, setSavingCustomer] = useState(false);

  const subtotal = useMemo(
    () => orderItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0),
    [orderItems]
  );
  const total = Math.max(0, subtotal - Math.max(0, discount));

  const salesSummary = useMemo(() => {
    const rev = orders.reduce((s, o) => s + o.total, 0);
    const collected = orders.reduce((s, o) => s + o.paidAmount, 0);
    const debt = Math.max(0, rev - collected);
    return { rev, collected, debt };
  }, [orders]);

  const customerStats = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const o of orders) {
      const key = o.customerId || o.customerPhone || o.customerName;
      const cur = map.get(key) ?? { count: 0, total: 0 };
      cur.count += 1;
      cur.total += o.total;
      map.set(key, cur);
    }
    return map;
  }, [orders]);

  const openCreateOrder = () => {
    setEditingOrderId(undefined);
    setOrderCode(`BH-${Date.now().toString().slice(-6)}`);
    setOrderDate(todayIso());
    setSelectedCustomerId('');
    setCustomerName('Khách lẻ');
    setCustomerPhone('');
    setCustomerAddress('');
    setOrderItems([]);
    setDiscount(0);
    setPaymentMethod('cash');
    setPaymentStatus('paid');
    setPaidAmount(0);
    setOrderNote('');
    setAutoRecordIncome(true);
    setQuickCustOpen(false);
    setFormError('');
    setOrderModalOpen(true);
  };

  const openEditOrder = (order: SalesOrder) => {
    setEditingOrderId(order.id);
    setOrderCode(order.code);
    setOrderDate(order.date);
    setSelectedCustomerId(order.customerId || '');
    setCustomerName(order.customerName);
    setCustomerPhone(order.customerPhone || '');
    setCustomerAddress(order.customerAddress || '');
    setOrderItems(order.items.map((i) => ({ ...i })));
    setDiscount(order.discount);
    setPaymentMethod(order.paymentMethod);
    setPaymentStatus(order.paymentStatus);
    setPaidAmount(order.paidAmount);
    setOrderNote(order.note || '');
    setAutoRecordIncome(false);
    setQuickCustOpen(false);
    setFormError('');
    setOrderModalOpen(true);
  };

  const handleSelectCustomer = (custId: string) => {
    setSelectedCustomerId(custId);
    if (!custId) {
      setCustomerName('Khách lẻ');
      setCustomerPhone('');
      setCustomerAddress('');
      return;
    }
    const found = customers.find((c) => c.id === custId);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone || '');
      setCustomerAddress(found.address || '');
    }
  };

  const handleQuickAddCustomer = async () => {
    if (!qcName.trim()) return;
    setSavingQuickCust(true);
    try {
      const saved = await onSaveCustomer({
        name: qcName.trim(),
        phone: qcPhone.trim(),
        address: qcAddress.trim(),
        email: '',
        note: '',
      });
      setSelectedCustomerId(saved.id);
      setCustomerName(saved.name);
      setCustomerPhone(saved.phone);
      setCustomerAddress(saved.address || '');
      setQcName('');
      setQcPhone('');
      setQcAddress('');
      setQuickCustOpen(false);
    } finally {
      setSavingQuickCust(false);
    }
  };

  const handlePickCatalogProduct = (productId: string) => {
    if (!productId) return;
    const prod = catalogItems.find((p) => p.id === productId);
    if (!prod) return;
    setOrderItems((prev) => {
      const idx = prev.findIndex((x) => x.productId === prod.id);
      if (idx >= 0) {
        return prev.map((x, i) => {
          if (i !== idx) return x;
          const nextQty = x.quantity + 1;
          return { ...x, quantity: nextQty, lineTotal: nextQty * x.unitPrice };
        });
      }
      const unitPrice = prod.price ?? 0;
      return [
        ...prev,
        {
          productId: prod.id,
          productName: prod.title,
          unitPrice,
          quantity: 1,
          warranty: prod.warranty || '',
          lineTotal: unitPrice,
        },
      ];
    });
  };

  const handleAddEmptyRow = () => {
    setOrderItems((prev) => [
      ...prev,
      {
        productId: '',
        productName: '',
        unitPrice: 0,
        quantity: 1,
        warranty: '',
        lineTotal: 0,
      },
    ]);
  };

  const updateOrderRow = (idx: number, patch: Partial<SalesOrderItem>) => {
    setOrderItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        next.quantity = Math.max(1, Number(next.quantity) || 1);
        next.unitPrice = Math.max(0, Number(next.unitPrice) || 0);
        next.lineTotal = next.quantity * next.unitPrice;
        return next;
      })
    );
  };

  const handleSaveOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const validItems = orderItems.filter((it) => it.productName.trim().length > 0);
    if (validItems.length === 0) {
      setFormError('Vui lòng chọn ít nhất 1 sản phẩm hoặc dịch vụ đã bán.');
      return;
    }
    setSavingOrder(true);
    try {
      const finalPaid =
        paymentStatus === 'paid'
          ? total
          : paymentStatus === 'unpaid'
          ? 0
          : Math.max(0, Math.min(total, paidAmount));
      const saved = await onSaveOrder(
        {
          id: editingOrderId,
          code: orderCode.trim() || `BH-${Date.now().toString().slice(-6)}`,
          date: orderDate,
          customerId: selectedCustomerId,
          customerName: customerName.trim() || 'Khách lẻ',
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          items: validItems,
          subtotal,
          discount,
          total,
          paymentMethod,
          paymentStatus,
          paidAmount: finalPaid,
          note: orderNote.trim(),
          soldBy: currentUserLabel,
        },
        !editingOrderId && autoRecordIncome && finalPaid > 0
      );
      setOrderModalOpen(false);
      setPreviewOrder(saved);
    } catch {
      setFormError('Chưa lưu được hóa đơn. Vui lòng thử lại.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSaveCustomerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCustomer || !editingCustomer.name.trim()) return;
    setSavingCustomer(true);
    try {
      await onSaveCustomer(editingCustomer);
      setEditingCustomer(null);
    } finally {
      setSavingCustomer(false);
    }
  };

  const filteredOrders = orders
    .filter((o) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const itemsText = o.items.map((i) => i.productName).join(' ');
      return `${o.code} ${o.customerName} ${o.customerPhone || ''} ${itemsText}`
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.code.localeCompare(a.code));

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.phone} ${c.address || ''}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 rounded-lg p-1 gap-1">
          <button
            type="button"
            onClick={() => setSubTab('orders')}
            className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md text-xs font-semibold transition-colors ${
              subTab === 'orders'
                ? 'bg-[#E31E24] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Hóa đơn bán hàng ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('customers')}
            className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md text-xs font-semibold transition-colors ${
              subTab === 'customers'
                ? 'bg-[#E31E24] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Thông tin khách hàng ({customers.length})</span>
          </button>
        </div>

        {subTab === 'orders' ? (
          <button
            type="button"
            onClick={openCreateOrder}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo đơn bán hàng</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setEditingCustomer({ name: '', phone: '', address: '', email: '', note: '' })
            }
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Thêm khách hàng</span>
          </button>
        )}
      </div>

      {subTab === 'orders' ? (
        <>
          {/* Quick Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Tổng doanh số bán hàng</div>
              <div className="mt-1 font-display text-xl font-extrabold text-slate-900 tabular-nums">
                {formatVnd(salesSummary.rev)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Đã thu thực tế</div>
              <div className="mt-1 font-display text-xl font-extrabold text-[#16A34A] tabular-nums">
                {formatVnd(salesSummary.collected)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Công nợ khách hàng</div>
              <div className="mt-1 font-display text-xl font-extrabold text-[#E31E24] tabular-nums">
                {formatVnd(salesSummary.debt)}
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã đơn, tên khách, SĐT, sản phẩm..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md focus:outline-none focus:border-[#E31E24]"
              />
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-4">Mã HĐ / Ngày</th>
                  <th className="py-3 px-3">Khách hàng</th>
                  <th className="py-3 px-3">Sản phẩm đã bán</th>
                  <th className="py-3 px-3 text-right">Tổng tiền</th>
                  <th className="py-3 px-3">Thanh toán</th>
                  <th className="py-3 px-3">Nhân viên</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const st = PAYMENT_STATUS_META[order.paymentStatus];
                  const first = order.items[0]?.productName || '';
                  const moreCount = Math.max(0, order.items.length - 1);
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-[#E31E24]">{order.code}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">{order.date}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{order.customerName}</div>
                        {order.customerPhone && (
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {order.customerPhone}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-800 truncate max-w-[230px]">{first}</div>
                        {moreCount > 0 && (
                          <div className="text-[11px] text-slate-500">
                            + {moreCount} sản phẩm khác
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-bold text-slate-900 tabular-nums">
                          {formatVnd(order.total)}
                        </div>
                        {order.discount > 0 && (
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            Giảm {formatVnd(order.discount)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 truncate max-w-[140px]">
                        {order.soldBy}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setPreviewOrder(order)}
                          title="Xem & In hóa đơn"
                          className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditOrder(order)}
                          title="Sửa đơn"
                          className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          title="Xóa đơn"
                          className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      <ShoppingBag className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                      Chưa có đơn bán hàng nào. Bấm <strong>"Tạo đơn bán hàng"</strong> để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="bg-white border border-slate-200 rounded-xl p-3.5">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Tìm tên khách hàng, số điện thoại, địa chỉ..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md focus:outline-none focus:border-[#E31E24]"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full min-w-[700px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-4">Tên khách hàng</th>
                  <th className="py-3 px-3">Số điện thoại</th>
                  <th className="py-3 px-3">Địa chỉ</th>
                  <th className="py-3 px-3 text-right">Đã mua</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => {
                  const st =
                    customerStats.get(c.id) ||
                    customerStats.get(c.phone) ||
                    customerStats.get(c.name) || { count: 0, total: 0 };
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        {c.email && (
                          <div className="text-[11px] text-slate-500">{c.email}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 tabular-nums text-slate-700">
                        {c.phone || '—'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[240px] truncate">
                        {c.address || '—'}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                        <div className="font-bold text-slate-900">{formatVnd(st.total)}</div>
                        <div className="text-[11px] text-slate-500">{st.count} đơn</div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setEditingCustomer({ ...c })}
                          className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomer(c.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      Chưa có thông tin khách hàng. Bấm <strong>"Thêm khách hàng"</strong> để lưu lại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Modal: Tạo / Sửa Hóa đơn bán hàng */}
      {orderModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setOrderModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingOrderId ? `Chỉnh sửa hóa đơn ${orderCode}` : 'Lập hóa đơn bán hàng mới'}
              </h3>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="sales-order-form"
              onSubmit={handleSaveOrderSubmit}
              className="flex-1 overflow-y-auto p-5 space-y-4 text-xs"
            >
              {/* Invoice meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mã hóa đơn</label>
                  <input
                    type="text"
                    required
                    value={orderCode}
                    onChange={(e) => setOrderCode(e.target.value)}
                    disabled={Boolean(editingOrderId)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 font-mono bg-white disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày bán</label>
                  <input
                    type="date"
                    required
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Khách hàng</label>
                  <div className="flex gap-1.5">
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => handleSelectCustomer(e.target.value)}
                      className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="">-- Khách lẻ / Tự nhập --</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.phone ? `(${c.phone})` : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setQuickCustOpen((prev) => !prev)}
                      title="Thêm nhanh khách hàng mới"
                      className="w-9 h-9 rounded-lg border border-slate-300 hover:border-[#E31E24] hover:text-[#E31E24] inline-flex items-center justify-center shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Inline quick add customer */}
              {quickCustOpen && (
                <div className="p-3 rounded-lg bg-red-50/70 border border-red-200 space-y-2">
                  <div className="font-semibold text-[#E31E24]">Thêm nhanh khách hàng vào danh bạ</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={qcName}
                      onChange={(e) => setQcName(e.target.value)}
                      placeholder="Họ và tên *"
                      className="h-8 px-2.5 rounded border border-slate-300 bg-white"
                    />
                    <input
                      type="tel"
                      value={qcPhone}
                      onChange={(e) => setQcPhone(e.target.value)}
                      placeholder="Số điện thoại"
                      className="h-8 px-2.5 rounded border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={qcAddress}
                      onChange={(e) => setQcAddress(e.target.value)}
                      placeholder="Địa chỉ"
                      className="h-8 px-2.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickCustOpen(false)}
                      className="h-7 px-3 rounded border border-slate-300 bg-white text-slate-600"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      disabled={savingQuickCust || !qcName.trim()}
                      onClick={handleQuickAddCustomer}
                      className="h-7 px-3 rounded bg-[#E31E24] text-white font-semibold disabled:opacity-50"
                    >
                      {savingQuickCust ? 'Đang lưu...' : 'Lưu & chọn khách'}
                    </button>
                  </div>
                </div>
              )}

              {/* Editable customer snapshot fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Tên khách hàng"
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-[#F8F9FB]"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-[#F8F9FB]"
                />
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Địa chỉ giao hàng / lắp đặt"
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-[#F8F9FB]"
                />
              </div>

              {/* Product Selector from Catalog */}
              <div className="border border-slate-200 rounded-xl p-3.5 space-y-3 bg-[#F8F9FB]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="font-bold text-slate-800">
                    Chọn sản phẩm / dịch vụ từ danh mục
                  </label>
                  <div className="flex gap-2">
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        handlePickCatalogProduct(e.target.value);
                        e.target.value = '';
                      }}
                      className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white max-w-[300px]"
                    >
                      <option value="">+ Chọn sản phẩm / dịch vụ...</option>
                      {catalogItems.map((it) => (
                        <option key={it.id} value={it.id}>
                          {it.title} — {it.price !== null ? formatVnd(it.price) : 'Liên hệ'}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddEmptyRow}
                      className="h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-semibold whitespace-nowrap"
                    >
                      + Dòng tự nhập
                    </button>
                  </div>
                </div>

                {orderItems.length === 0 ? (
                  <p className="text-center text-slate-500 py-4 bg-white rounded-lg border border-dashed border-slate-300">
                    Chưa có mặt hàng nào. Hãy chọn từ danh sách sản phẩm phía trên.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {orderItems.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-slate-200"
                      >
                        <div className="col-span-12 sm:col-span-5">
                          <input
                            type="text"
                            value={row.productName}
                            onChange={(e) =>
                              updateOrderRow(idx, { productName: e.target.value })
                            }
                            placeholder="Tên sản phẩm / dịch vụ"
                            className="w-full h-8 px-2.5 rounded border border-slate-200 text-xs"
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <input
                            type="number"
                            min={1}
                            value={row.quantity}
                            onChange={(e) =>
                              updateOrderRow(idx, { quantity: Number(e.target.value) })
                            }
                            aria-label="Số lượng"
                            className="w-full h-8 px-2 rounded border border-slate-200 text-center tabular-nums"
                          />
                        </div>
                        <div className="col-span-5 sm:col-span-2">
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            value={row.unitPrice}
                            onChange={(e) =>
                              updateOrderRow(idx, { unitPrice: Number(e.target.value) })
                            }
                            aria-label="Đơn giá"
                            className="w-full h-8 px-2 rounded border border-slate-200 text-right tabular-nums"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-right font-bold text-[#E31E24] tabular-nums">
                          {formatVnd(row.lineTotal)}
                        </div>
                        <div className="col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setOrderItems((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1 text-slate-400 hover:text-[#E31E24]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Totals & Payment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Hình thức TT
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value as 'cash' | 'transfer')
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="cash">Tiền mặt</option>
                        <option value="transfer">Chuyển khoản</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Trạng thái TT
                      </label>
                      <select
                        value={paymentStatus}
                        onChange={(e) => {
                          const s = e.target.value as SalesOrder['paymentStatus'];
                          setPaymentStatus(s);
                          if (s === 'paid') setPaidAmount(total);
                          else if (s === 'unpaid') setPaidAmount(0);
                        }}
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="paid">Đã thanh toán</option>
                        <option value="partial">Thanh toán 1 phần</option>
                        <option value="unpaid">Còn nợ</option>
                      </select>
                    </div>
                  </div>

                  {paymentStatus === 'partial' && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Số tiền khách đã đưa (VND)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={total}
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(Number(e.target.value))}
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 tabular-nums"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ghi chú</label>
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="Serial, thời hạn bảo hành, ghi chú giao hàng..."
                      className="w-full h-9 px-3 rounded-lg border border-slate-300"
                    />
                  </div>

                  {!editingOrderId && canRecordFinance && paymentStatus !== 'unpaid' && (
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={autoRecordIncome}
                        onChange={(e) => setAutoRecordIncome(e.target.checked)}
                        className="accent-[#E31E24]"
                      />
                      <span>Tự động tạo phiếu Thu trong sổ Thu – Chi</span>
                    </label>
                  )}
                </div>

                <div className="bg-[#F8F9FB] border border-slate-200 rounded-xl p-4 space-y-2 h-fit">
                  <div className="flex justify-between text-slate-600">
                    <span>Tạm tính</span>
                    <span className="tabular-nums font-medium">{formatVnd(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-600">
                    <span>Giảm giá (VND)</span>
                    <input
                      type="number"
                      min={0}
                      max={subtotal}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                      className="w-28 h-8 px-2 rounded border border-slate-300 bg-white text-right tabular-nums"
                    />
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                    <span className="font-bold text-slate-900">Tổng thanh toán</span>
                    <span className="font-display text-lg font-extrabold text-[#E31E24] tabular-nums">
                      {formatVnd(total)}
                    </span>
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {formError}
                </p>
              )}
            </form>

            <div className="px-5 py-3 border-t border-slate-200 bg-[#F8F9FB] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="h-9 px-4 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="sales-order-form"
                disabled={savingOrder}
                className="h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-xs font-semibold"
              >
                {savingOrder ? 'Đang lưu...' : 'Lưu hóa đơn'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Thêm / Sửa khách hàng */}
      {editingCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setEditingCustomer(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingCustomer.id ? 'Cập nhật khách hàng' : 'Thêm khách hàng mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Họ và tên khách hàng *
                </label>
                <input
                  type="text"
                  required
                  value={editingCustomer.name}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, name: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={editingCustomer.phone}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, phone: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Địa chỉ</label>
                <input
                  type="text"
                  value={editingCustomer.address || ''}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, address: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editingCustomer.email || ''}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, email: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ghi chú</label>
                <textarea
                  rows={2}
                  value={editingCustomer.note || ''}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, note: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="h-9 px-4 rounded-md border border-slate-300 text-slate-700 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingCustomer}
                  className="h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white font-semibold"
                >
                  {savingCustomer ? 'Đang lưu...' : 'Lưu khách hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Xem & In Hóa đơn */}
      {previewOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setPreviewOrder(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between print:hidden">
              <span className="font-display font-bold text-sm text-slate-900">
                Hóa đơn {previewOrder.code}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#E31E24] text-white text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In hóa đơn</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOrder(null)}
                  className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto text-xs space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <img
                  src={SITE_IMAGES.logo}
                  alt={siteSettings.name}
                  className="w-12 h-12 rounded-full object-contain bg-white border border-slate-200 p-0.5 shrink-0"
                />
                <div>
                  <div className="font-display text-base font-extrabold text-[#E31E24]">
                    {siteSettings.name}
                  </div>
                  <div className="text-slate-600">{siteSettings.address}</div>
                  <div className="text-slate-700 font-semibold tabular-nums">
                    ĐT / Zalo: {siteSettings.hotlineDisplay}
                  </div>
                </div>
              </div>

              <div className="flex justify-between gap-4">
                <div>
                  <div className="text-slate-500">Khách hàng:</div>
                  <div className="font-bold text-slate-900">{previewOrder.customerName}</div>
                  {previewOrder.customerPhone && (
                    <div className="tabular-nums">{previewOrder.customerPhone}</div>
                  )}
                  {previewOrder.customerAddress && <div>{previewOrder.customerAddress}</div>}
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-[#E31E24]">{previewOrder.code}</div>
                  <div className="tabular-nums text-slate-600">Ngày: {previewOrder.date}</div>
                  <div className="text-slate-600">NV: {previewOrder.soldBy}</div>
                </div>
              </div>

              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-y border-slate-300 text-slate-700">
                    <th className="py-2 text-left">Sản phẩm / DV</th>
                    <th className="py-2 text-center w-12">SL</th>
                    <th className="py-2 text-right w-24">Đơn giá</th>
                    <th className="py-2 text-right w-24">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewOrder.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2">
                        <div className="font-medium text-slate-900">{it.productName}</div>
                        {it.warranty && (
                          <div className="text-[10px] text-slate-500">BH: {it.warranty}</div>
                        )}
                      </td>
                      <td className="py-2 text-center tabular-nums">{it.quantity}</td>
                      <td className="py-2 text-right tabular-nums">{formatVnd(it.unitPrice)}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">
                        {formatVnd(it.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-slate-300 pt-3 space-y-1 text-right">
                <div className="flex justify-between text-slate-600">
                  <span>Tạm tính:</span>
                  <span className="tabular-nums">{formatVnd(previewOrder.subtotal)}</span>
                </div>
                {previewOrder.discount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Giảm giá:</span>
                    <span className="tabular-nums">-{formatVnd(previewOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-display text-sm font-extrabold text-slate-900 pt-1">
                  <span>Tổng cộng:</span>
                  <span className="text-[#E31E24] tabular-nums">
                    {formatVnd(previewOrder.total)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Đã thanh toán:</span>
                  <span className="tabular-nums font-semibold">
                    {formatVnd(previewOrder.paidAmount)}
                  </span>
                </div>
              </div>

              {previewOrder.note && (
                <div className="text-slate-600 border-t border-dashed border-slate-200 pt-2">
                  <strong>Ghi chú:</strong> {previewOrder.note}
                </div>
              )}

              <div className="text-center text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                Cảm ơn Quý khách đã tin tưởng ủng hộ {siteSettings.name}!
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
