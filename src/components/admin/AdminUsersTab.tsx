import { useState, type FormEvent } from 'react';
import {
  UserPlus,
  Pencil,
  Trash2,
  X,
  ShieldCheck,
  CheckCircle2,
  Ban,
} from 'lucide-react';
import { ADMIN_EMAILS } from '../../lib/firebase';
import {
  ALL_PERMISSIONS,
  type AdminPermission,
  type StaffUser,
} from '../../lib/storeService';

interface AdminUsersTabProps {
  staffUsers: StaffUser[];
  onSaveStaff: (staff: StaffUser) => Promise<void>;
  onDeleteStaff: (email: string) => Promise<void>;
}

const ROLE_PRESETS: Array<{ label: string; perms: AdminPermission[] }> = [
  {
    label: 'Quản lý',
    perms: ['overview', 'sales', 'catalog', 'content', 'jobs', 'finance'],
  },
  {
    label: 'Nhân viên bán hàng',
    perms: ['sales', 'catalog'],
  },
  {
    label: 'Kỹ thuật viên',
    perms: ['jobs', 'catalog'],
  },
  {
    label: 'Kế toán',
    perms: ['overview', 'finance', 'sales'],
  },
];

const EMPTY_STAFF: StaffUser = {
  email: '',
  displayName: '',
  roleLabel: 'Nhân viên bán hàng',
  permissions: ['sales'],
  active: true,
  note: '',
};

export function AdminUsersTab({
  staffUsers,
  onSaveStaff,
  onDeleteStaff,
}: AdminUsersTabProps) {
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openCreate = () => {
    setIsEditMode(false);
    setError('');
    setEditing({ ...EMPTY_STAFF, permissions: [...EMPTY_STAFF.permissions] });
  };

  const openEdit = (staff: StaffUser) => {
    setIsEditMode(true);
    setError('');
    setEditing({ ...staff, permissions: [...staff.permissions] });
  };

  const togglePerm = (perm: AdminPermission) => {
    if (!editing) return;
    const has = editing.permissions.includes(perm);
    const next = has
      ? editing.permissions.filter((p) => p !== perm)
      : [...editing.permissions, perm];
    setEditing({ ...editing, permissions: next });
  };

  const applyPreset = (presetLabel: string, perms: AdminPermission[]) => {
    if (!editing) return;
    setEditing({ ...editing, roleLabel: presetLabel, permissions: [...perms] });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const email = editing.email.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (editing.displayName.trim().length < 2) {
      setError('Vui lòng nhập họ tên nhân viên.');
      return;
    }
    if (editing.permissions.length === 0) {
      setError('Vui lòng chọn ít nhất 1 quyền cho người dùng này.');
      return;
    }
    setSaving(true);
    try {
      await onSaveStaff({ ...editing, email });
      setEditing(null);
    } catch {
      setError('Chưa lưu được tài khoản nhân viên. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900">
            Quản lý User &amp; Phân quyền truy cập
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thêm email nhân viên và chỉ định rõ từng mục được phép xem/thao tác trong trang Quản Trị.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Thêm nhân viên</span>
        </button>
      </div>

      {/* Owner Accounts (Locked full access) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <ShieldCheck className="w-4 h-4 text-[#E31E24]" />
          <span>Tài khoản Chủ cửa hàng (Toàn quyền hệ thống)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ADMIN_EMAILS.map((email) => (
            <div
              key={email}
              className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#E31E24]"
            >
              {email}
            </div>
          ))}
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[720px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Nhân viên / Email</th>
              <th className="py-3 px-3">Vai trò</th>
              <th className="py-3 px-3">Quyền được cấp</th>
              <th className="py-3 px-3">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staffUsers.map((st) => (
              <tr key={st.email} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <div className="font-semibold text-slate-900">{st.displayName}</div>
                  <div className="text-[11px] text-slate-500">{st.email}</div>
                </td>
                <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                  {st.roleLabel}
                </td>
                <td className="py-3 px-3">
                  <div className="flex flex-wrap gap-1 max-w-[340px]">
                    {st.permissions.map((permId) => {
                      const meta = ALL_PERMISSIONS.find((p) => p.id === permId);
                      return (
                        <span
                          key={permId}
                          className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                        >
                          {meta?.label || permId}
                        </span>
                      );
                    })}
                  </div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  {st.active ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Hoạt động
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Ban className="w-3.5 h-3.5" />
                      Tạm khóa
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(st)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteStaff(st.email)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {staffUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-500">
                  Chưa có nhân viên nào được phân quyền. Bấm{' '}
                  <strong>"Thêm nhân viên"</strong> để cấp quyền truy cập.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Staff Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-slate-900">
                {isEditMode ? 'Chỉnh sửa quyền nhân viên' : 'Thêm nhân viên mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="staff-user-form"
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-5 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Email đăng nhập *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={isEditMode}
                    value={editing.email}
                    onChange={(e) =>
                      setEditing({ ...editing, email: e.target.value })
                    }
                    placeholder="nhanvien@gmail.com"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Họ tên hiển thị *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.displayName}
                    onChange={(e) =>
                      setEditing({ ...editing, displayName: e.target.value })
                    }
                    placeholder="Nguyễn Văn B"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Vai trò nhanh (chọn để gán quyền mẫu)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {ROLE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPreset(p.label, p.perms)}
                      className={`h-7 px-2.5 rounded border text-[11px] font-medium ${
                        editing.roleLabel === p.label
                          ? 'bg-red-50 border-[#E31E24] text-[#E31E24] font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={editing.roleLabel}
                  onChange={(e) =>
                    setEditing({ ...editing, roleLabel: e.target.value })
                  }
                  placeholder="Tên vai trò"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <span className="block font-semibold text-slate-700 mb-2">
                  Chỉ định quyền chi tiết *
                </span>
                <div className="space-y-2 border border-slate-200 rounded-xl p-3 bg-[#F8F9FB]">
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked = editing.permissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className="flex items-start gap-2.5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePerm(perm.id)}
                          className="mt-0.5 accent-[#E31E24]"
                        />
                        <span>
                          <span className="block font-semibold text-slate-900">
                            {perm.label}
                          </span>
                          <span className="block text-[11px] text-slate-500">
                            {perm.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) =>
                    setEditing({ ...editing, active: e.target.checked })
                  }
                  className="accent-[#E31E24]"
                />
                <span>Cho phép tài khoản này đăng nhập Quản Trị</span>
              </label>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ghi chú</label>
                <input
                  type="text"
                  value={editing.note || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, note: e.target.value })
                  }
                  placeholder="Ca làm việc, số điện thoại liên hệ..."
                  className="w-full h-9 px-3 rounded-lg border border-slate-300"
                />
              </div>

              <p className="text-[11px] text-slate-600 bg-amber-50 border border-amber-200 rounded-lg p-2.5 leading-relaxed">
                Nhân viên có thể đăng nhập ngay bằng <strong>Google</strong> với đúng email đã thêm ở trên (hoặc đăng nhập Email/Mật khẩu nếu bạn đã tạo tài khoản trong Firebase Authentication).
              </p>

              {error && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
                  {error}
                </p>
              )}
            </form>

            <div className="px-5 py-3 border-t border-slate-200 bg-[#F8F9FB] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="staff-user-form"
                disabled={saving}
                className="h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-xs font-semibold"
              >
                {saving ? 'Đang lưu...' : 'Lưu phân quyền'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
