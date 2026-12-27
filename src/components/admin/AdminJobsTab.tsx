import { useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Search, Banknote } from 'lucide-react';
import { formatVnd, type WarrantyRecord } from '../../data/storeData';
import {
  getNextSequentialTicketCode,
  type RepairJobExtended,
} from '../../lib/storeService';

interface AdminJobsTabProps {
  jobs: RepairJobExtended[];
  existingTicketCodes?: string[];
  onSaveJob: (job: RepairJobExtended) => Promise<void>;
  onDeleteJob: (code: string) => Promise<void>;
  onQuickRecordIncome: (job: RepairJobExtended) => void;
}

const STATUS_META: Record<
  RepairJobExtended['status'],
  { label: string; colorClass: string }
> = {
  received: {
    label: 'Mới tiếp nhận',
    colorClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  diagnosing: {
    label: 'Đang kiểm tra',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  repairing: {
    label: 'Đang sửa chữa',
    colorClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  completed: {
    label: 'Đã hoàn tất',
    colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  cancelled: {
    label: 'Đã hủy',
    colorClass: 'bg-red-50 text-red-700 border-red-200',
  },
};

const CATEGORIES = [
  'Máy tính PC',
  'Laptop',
  'Máy in',
  'Camera',
  'Năng lượng mặt trời',
  'Định vị xe máy',
];

function todayVi(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(
    d.getMonth() + 1
  ).padStart(2, '0')}/${d.getFullYear()}`;
}

export function AdminJobsTab({
  jobs,
  existingTicketCodes = [],
  onSaveJob,
  onDeleteJob,
  onQuickRecordIncome,
}: AdminJobsTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | RepairJobExtended['status']>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<RepairJobExtended | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    const nextCode = getNextSequentialTicketCode(
      [...jobs.map((j) => j.code), ...existingTicketCodes],
      'TT'
    );
    setEditing({
      code: nextCode,
      customerName: '',
      phone: '',
      device: '',
      category: 'Laptop',
      issue: '',
      status: 'received',
      statusLabel: STATUS_META.received.label,
      receivedDate: todayVi(),
      warrantyUntil: 'Cập nhật sau nghiệm thu',
      technician: 'Trần Trọng',
      note: '',
      priceEstimate: '',
      priceAmount: 0,
    });
  };

  const handleStatusChange = async (
    job: RepairJobExtended,
    nextStatus: RepairJobExtended['status']
  ) => {
    await onSaveJob({
      ...job,
      status: nextStatus,
      statusLabel: STATUS_META[nextStatus].label,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.customerName.trim() || !editing.device.trim()) return;
    setSaving(true);
    try {
      const amount = Number(editing.priceAmount) || 0;
      await onSaveJob({
        ...editing,
        statusLabel: STATUS_META[editing.status].label,
        priceAmount: amount,
        priceEstimate:
          editing.priceEstimate.trim() ||
          (amount > 0 ? formatVnd(amount) : 'Báo giá sau kiểm tra'),
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const filtered = jobs.filter((job) => {
    if (statusFilter !== 'all' && job.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${job.code} ${job.customerName} ${job.phone} ${job.device} ${job.issue}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã phiếu, tên khách, SĐT, thiết bị..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md focus:outline-none focus:border-[#E31E24]"
            />
          </div>

          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nhận phiếu sửa mới</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `Tất cả (${jobs.length})` },
              {
                id: 'received',
                label: `Mới nhận (${jobs.filter((j) => j.status === 'received').length})`,
              },
              {
                id: 'diagnosing',
                label: `Đang kiểm tra (${jobs.filter((j) => j.status === 'diagnosing').length})`,
              },
              {
                id: 'repairing',
                label: `Đang sửa (${jobs.filter((j) => j.status === 'repairing').length})`,
              },
              {
                id: 'completed',
                label: `Hoàn tất (${jobs.filter((j) => j.status === 'completed').length})`,
              },
              {
                id: 'cancelled',
                label: `Đã hủy (${jobs.filter((j) => j.status === 'cancelled').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`h-8 px-3 rounded-md text-xs font-medium border transition-colors whitespace-nowrap tabular-nums ${
                statusFilter === tab.id
                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[920px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Mã phiếu</th>
              <th className="py-3 px-3">Khách hàng</th>
              <th className="py-3 px-3">Thiết bị &amp; Tình trạng</th>
              <th className="py-3 px-3">Ngày nhận</th>
              <th className="py-3 px-3">Tiến độ</th>
              <th className="py-3 px-3 text-right">Chi phí</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((job) => {
              const meta = STATUS_META[job.status] || STATUS_META.received;
              return (
                <tr key={job.code} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-4 font-mono font-semibold text-[#E31E24] whitespace-nowrap">
                    {job.code}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">
                      {job.customerName}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {job.phone}
                    </div>
                  </td>
                  <td className="py-3 px-3 max-w-[260px]">
                    <div className="font-semibold text-slate-900">
                      {job.device}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                      {job.issue}
                    </div>
                    {job.technician && (
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        KTV: {job.technician}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-slate-600 tabular-nums">
                    <div>{job.receivedDate}</div>
                    {job.appointmentSlot && (
                      <div className="text-[11px] text-[#F97316] font-medium">
                        {job.appointmentSlot}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <select
                      value={job.status}
                      onChange={(e) =>
                        handleStatusChange(
                          job,
                          e.target.value as WarrantyRecord['status']
                        )
                      }
                      aria-label={`Cập nhật tiến độ ${job.code}`}
                      className={`h-8 px-2 rounded-md border text-[11.5px] font-semibold focus:outline-none ${meta.colorClass}`}
                    >
                      {(Object.keys(STATUS_META) as RepairJobExtended['status'][]).map(
                        (st) => (
                          <option key={st} value={st}>
                            {STATUS_META[st].label}
                          </option>
                        )
                      )}
                    </select>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap tabular-nums">
                    {job.priceAmount && job.priceAmount > 0
                      ? formatVnd(job.priceAmount)
                      : job.priceEstimate || '—'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onQuickRecordIncome(job)}
                      title="Ghi vào sổ Thu"
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] text-[11px] font-semibold mr-1"
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      <span>Ghi thu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...job })}
                      aria-label={`Sửa ${job.code}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteJob(job.code)}
                      aria-label={`Xóa ${job.code}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  Chưa có phiếu sửa chữa nào phù hợp.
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
            className="bg-white rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Phiếu nhận sửa chữa: {editing.code}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Họ tên khách *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.customerName}
                    onChange={(e) =>
                      setEditing({ ...editing, customerName: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    value={editing.phone}
                    onChange={(e) =>
                      setEditing({ ...editing, phone: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tên thiết bị / hạng mục *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.device}
                    onChange={(e) =>
                      setEditing({ ...editing, device: e.target.value })
                    }
                    placeholder="VD: Laptop Dell Latitude 5420"
                    className="w-full h-9 px-3 rounded-md border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Lĩnh vực
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Trạng thái
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) => {
                      const st = e.target.value as RepairJobExtended['status'];
                      setEditing({
                        ...editing,
                        status: st,
                        statusLabel: STATUS_META[st].label,
                      });
                    }}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white"
                  >
                    {(Object.keys(STATUS_META) as RepairJobExtended['status'][]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {STATUS_META[st].label}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Chi phí (VND)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.priceAmount ?? 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        priceAmount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kỹ thuật viên
                  </label>
                  <input
                    type="text"
                    value={editing.technician || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, technician: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ngày nhận
                  </label>
                  <input
                    type="text"
                    value={editing.receivedDate}
                    onChange={(e) =>
                      setEditing({ ...editing, receivedDate: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Hạn bảo hành
                  </label>
                  <input
                    type="text"
                    value={editing.warrantyUntil}
                    onChange={(e) =>
                      setEditing({ ...editing, warrantyUntil: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mô tả lỗi / Yêu cầu
                </label>
                <textarea
                  rows={2}
                  value={editing.issue}
                  onChange={(e) =>
                    setEditing({ ...editing, issue: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ghi chú nội bộ / Linh kiện thay thế
                </label>
                <textarea
                  rows={2}
                  value={editing.note}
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
                  className="h-9 px-5 rounded-md bg-[#E31E24] text-white font-semibold"
                >
                  {saving ? 'Đang lưu...' : 'Lưu phiếu sửa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
