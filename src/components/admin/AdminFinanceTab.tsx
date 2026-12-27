import { useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Download,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
} from 'lucide-react';
import { formatVnd } from '../../data/storeData';
import {
  getNextSequentialTicketCode,
  type TransactionRecord,
} from '../../lib/storeService';

interface AdminFinanceTabProps {
  transactions: TransactionRecord[];
  existingTicketCodes?: string[];
  prefillTx: Omit<TransactionRecord, 'id' | 'createdBy'> | null;
  onClearPrefill: () => void;
  onSaveTx: (
    tx: Omit<TransactionRecord, 'id' | 'createdBy'> & { id?: string }
  ) => Promise<void>;
  onDeleteTx: (id: string) => Promise<void>;
}

const INCOME_CATEGORIES = [
  'Sửa chữa máy tính / laptop',
  'Bán thiết bị & linh kiện',
  'Nạp mực & sửa máy in',
  'Lắp đặt Camera an ninh',
  'Điện năng lượng mặt trời',
  'Định vị xe máy GPS',
  'Thu khác',
];

const EXPENSE_CATEGORIES = [
  'Nhập linh kiện & hàng hóa',
  'Mặt bằng / Điện / Nước / Internet',
  'Chi phí đi lại / xăng xe tận nơi',
  'Lương / Phụ cấp kỹ thuật',
  'Dụng cụ & đồ nghề',
  'Chi khác',
];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(d.getDate()).padStart(2, '0')}`;
}

export function AdminFinanceTab({
  transactions,
  existingTicketCodes = [],
  prefillTx,
  onClearPrefill,
  onSaveTx,
  onDeleteTx,
}: AdminFinanceTabProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [editing, setEditing] = useState<
    (Omit<TransactionRecord, 'id' | 'createdBy'> & { id?: string }) | null
  >(() => prefillTx);
  const [saving, setSaving] = useState(false);

  // Sync incoming quick "Ghi thu" prefill from Jobs tab
  if (prefillTx && !editing) {
    setEditing({ ...prefillTx });
    onClearPrefill();
  }

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      if (tx.date && tx.date.length >= 7) set.add(tx.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, typeFilter, monthFilter]);

  const { totalIncome, totalExpense } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') inc += tx.amount;
      else exp += tx.amount;
    }
    return { totalIncome: inc, totalExpense: exp };
  }, [filtered]);

  const nextIncomeCode = useMemo(() => {
    const allCodes = [
      ...transactions.map((t) => t.linkedJobCode),
      ...existingTicketCodes,
    ];
    return getNextSequentialTicketCode(allCodes, 'TT');
  }, [transactions, existingTicketCodes]);

  const nextExpenseCode = useMemo(() => {
    const allCodes = transactions.map((t) => t.linkedJobCode);
    return getNextSequentialTicketCode(allCodes, 'TC');
  }, [transactions]);

  const getNextCodeForType = (type: 'income' | 'expense') =>
    type === 'income' ? nextIncomeCode : nextExpenseCode;

  const openCreate = (type: 'income' | 'expense') => {
    setEditing({
      type,
      category:
        type === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
      title: '',
      amount: 0,
      date: todayIso(),
      paymentMethod: 'cash',
      linkedJobCode: getNextCodeForType(type),
      note: '',
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim() || editing.amount <= 0) return;
    setSaving(true);
    try {
      await onSaveTx(editing);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const header = [
      'Ngày',
      'Loại',
      'Danh mục',
      'Nội dung',
      'Thanh toán',
      'Mã phiếu',
      'Số tiền (VND)',
      'Ghi chú',
    ];
    const rows = filtered.map((tx) => [
      tx.date,
      tx.type === 'income' ? 'Thu' : 'Chi',
      tx.category,
      tx.title,
      tx.paymentMethod === 'transfer' ? 'Chuyển khoản' : 'Tiền mặt',
      tx.linkedJobCode || '',
      String(tx.amount),
      tx.note || '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `so-thu-chi-vi-tinh-tran-trong-${monthFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Tổng thu</span>
            <ArrowDownLeft className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-1.5 font-display text-xl font-extrabold text-[#16A34A] tabular-nums">
            {formatVnd(totalIncome)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Tổng chi</span>
            <ArrowUpRight className="w-4 h-4 text-[#E31E24]" />
          </div>
          <div className="mt-1.5 font-display text-xl font-extrabold text-[#E31E24] tabular-nums">
            {formatVnd(totalExpense)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Số dư (Thu – Chi)</span>
            <Wallet className="w-4 h-4 text-slate-700" />
          </div>
          <div
            className={`mt-1.5 font-display text-xl font-extrabold tabular-nums ${
              totalIncome - totalExpense >= 0
                ? 'text-slate-900'
                : 'text-[#E31E24]'
            }`}
          >
            {formatVnd(totalIncome - totalExpense)}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'income', label: 'Phiếu thu' },
              { id: 'expense', label: 'Phiếu chi' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`h-8 px-3 rounded-md text-xs font-semibold border ${
                typeFilter === t.id
                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Lọc theo tháng"
            className="h-8 px-2.5 rounded-md border border-slate-200 bg-white text-xs text-slate-700 tabular-nums"
          >
            <option value="all">Tất cả tháng</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                Tháng {ym.slice(5)}/{ym.slice(0, 4)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={() => openCreate('income')}
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Thu</span>
          </button>
          <button
            type="button"
            onClick={() => openCreate('expense')}
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Chi</span>
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[780px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Ngày</th>
              <th className="py-3 px-3">Loại</th>
              <th className="py-3 px-3">Danh mục</th>
              <th className="py-3 px-3">Nội dung</th>
              <th className="py-3 px-3">Thanh toán</th>
              <th className="py-3 px-3 text-right">Số tiền</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 tabular-nums text-slate-600 whitespace-nowrap">
                  {tx.date}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span
                    className={`font-semibold ${
                      tx.type === 'income' ? 'text-[#16A34A]' : 'text-[#E31E24]'
                    }`}
                  >
                    {tx.type === 'income' ? 'Thu' : 'Chi'}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                  {tx.category}
                </td>
                <td className="py-3 px-3">
                  <div className="font-semibold text-slate-900">{tx.title}</div>
                  {(tx.linkedJobCode || tx.note) && (
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {tx.linkedJobCode && (
                        <span className="font-mono text-[#E31E24] mr-1.5">
                          [{tx.linkedJobCode}]
                        </span>
                      )}
                      {tx.note}
                    </div>
                  )}
                </td>
                <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                  {tx.paymentMethod === 'transfer' ? 'Chuyển khoản' : 'Tiền mặt'}
                </td>
                <td
                  className={`py-3 px-3 text-right font-bold tabular-nums whitespace-nowrap ${
                    tx.type === 'income' ? 'text-[#16A34A]' : 'text-[#E31E24]'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatVnd(tx.amount)}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: tx.id,
                        type: tx.type,
                        category: tx.category,
                        title: tx.title,
                        amount: tx.amount,
                        date: tx.date,
                        paymentMethod: tx.paymentMethod,
                        linkedJobCode: tx.linkedJobCode || '',
                        note: tx.note || '',
                      })
                    }
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTx(tx.id)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  Chưa có giao dịch thu – chi nào trong bộ lọc này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`px-5 py-3.5 text-white flex items-center justify-between ${
                editing.type === 'income' ? 'bg-[#16A34A]' : 'bg-[#E31E24]'
              }`}
            >
              <h3 className="font-display text-base font-bold">
                {editing.id
                  ? 'Chỉnh sửa phiếu'
                  : editing.type === 'income'
                  ? 'Ghi phiếu THU'
                  : 'Ghi phiếu CHI'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 rounded-full hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      type: 'income',
                      category: INCOME_CATEGORIES[0],
                      linkedJobCode: editing.id
                        ? editing.linkedJobCode
                        : nextIncomeCode,
                    })
                  }
                  className={`h-9 rounded-md font-bold border ${
                    editing.type === 'income'
                      ? 'bg-emerald-50 border-[#16A34A] text-[#16A34A]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Khoản Thu
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      type: 'expense',
                      category: EXPENSE_CATEGORIES[0],
                      linkedJobCode: editing.id
                        ? editing.linkedJobCode
                        : nextExpenseCode,
                    })
                  }
                  className={`h-9 rounded-md font-bold border ${
                    editing.type === 'expense'
                      ? 'bg-red-50 border-[#E31E24] text-[#E31E24]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Khoản Chi
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Danh mục
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white"
                >
                  {(editing.type === 'income'
                    ? INCOME_CATEGORIES
                    : EXPENSE_CATEGORIES
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nội dung *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  placeholder="VD: Thu sửa laptop Dell anh Quân / Chi nhập SSD"
                  className="w-full h-9 px-3 rounded-md border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Số tiền (VND) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editing.amount || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        amount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ngày
                  </label>
                  <input
                    type="date"
                    required
                    value={editing.date}
                    onChange={(e) =>
                      setEditing({ ...editing, date: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Hình thức thanh toán
                  </label>
                  <select
                    value={editing.paymentMethod}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        paymentMethod: e.target.value as 'cash' | 'transfer',
                      })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="cash">Tiền mặt</option>
                    <option value="transfer">Chuyển khoản</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="font-semibold text-slate-700 truncate">
                      {editing.type === 'income'
                        ? 'Mã phiếu thu (tự sinh)'
                        : 'Mã phiếu chi (tự sinh)'}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          linkedJobCode: getNextCodeForType(editing.type),
                        })
                      }
                      className={`text-[11px] font-semibold hover:underline whitespace-nowrap shrink-0 ${
                        editing.type === 'income'
                          ? 'text-[#16A34A]'
                          : 'text-[#E31E24]'
                      }`}
                    >
                      Lấy mã mới
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={editing.linkedJobCode || ''}
                      onChange={(e) =>
                        setEditing({ ...editing, linkedJobCode: e.target.value })
                      }
                      placeholder={getNextCodeForType(editing.type)}
                      className="w-full h-9 pl-3 pr-7 rounded-md border border-slate-300 font-mono bg-[#F8F9FB]"
                    />
                    {editing.linkedJobCode && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({ ...editing, linkedJobCode: '' })
                        }
                        title="Xóa mã phiếu nếu không áp dụng"
                        aria-label="Xóa mã phiếu"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ghi chú
                </label>
                <textarea
                  rows={2}
                  value={editing.note || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, note: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-9 px-4 rounded-md border border-slate-300 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`h-9 px-5 rounded-md text-white font-semibold ${
                    editing.type === 'income' ? 'bg-[#16A34A]' : 'bg-[#E31E24]'
                  }`}
                >
                  {saving ? 'Đang lưu...' : 'Lưu giao dịch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
