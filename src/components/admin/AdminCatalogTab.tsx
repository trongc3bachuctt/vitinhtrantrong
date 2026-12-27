import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Search, Tag } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CRITERIA_TAGS,
  SITE_IMAGES,
  formatVnd,
  type CatalogItem,
  type ServiceCategoryId,
  type ServiceMode,
} from '../../data/storeData';
import type { CatalogTag } from '../../lib/storeService';

interface AdminCatalogTabProps {
  items: CatalogItem[];
  customTags: CatalogTag[];
  onSave: (item: CatalogItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onAddTag: (label: string, category?: string) => Promise<CatalogTag>;
}

const IMAGE_PRESETS = [
  { label: 'Laptop / Kỹ thuật viên', url: SITE_IMAGES.hero },
  { label: 'PC & Nâng cấp SSD/RAM', url: SITE_IMAGES.pcLaptop },
  { label: 'Máy in văn phòng', url: SITE_IMAGES.printer },
  { label: 'Camera an ninh IP', url: SITE_IMAGES.camera },
  { label: 'Điện năng lượng mặt trời', url: SITE_IMAGES.solar },
  { label: 'Định vị xe máy GPS 4G', url: SITE_IMAGES.gps },
];

const EMPTY_FORM: CatalogItem = {
  id: '',
  title: '',
  category: 'laptop',
  categoryLabel: 'Laptop',
  subTag: 'Màn hình',
  itemType: 'service',
  modes: ['store'],
  price: 0,
  priceDisplay: '',
  duration: '30 – 60 Phút',
  warranty: '12 Tháng',
  image: SITE_IMAGES.hero,
  imageAlt: '',
  spec: '',
  featured: true,
};

const ADD_NEW_TAG_VALUE = '__ADD_NEW_TAG__';

export function AdminCatalogTab({
  items,
  customTags,
  onSave,
  onDelete,
  onAddTag,
}: AdminCatalogTabProps) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<ServiceCategoryId>('all');
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [priceInput, setPriceInput] = useState('');

  // Inline new tag state inside modal
  const [addingNewTag, setAddingNewTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [savingTag, setSavingTag] = useState(false);
  const [extraLocalTags, setExtraLocalTags] = useState<string[]>([]);

  // Merged list of all available tags (deduplicated case-insensitively)
  const availableTags = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const add = (raw?: string) => {
      const val = (raw || '').trim();
      if (!val || val.toLowerCase() === 'all' || val.toLowerCase() === 'tất cả') {
        return;
      }
      const key = val.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(val);
      }
    };

    CRITERIA_TAGS.forEach((t) => add(t.label));
    customTags.forEach((t) => add(t.label));
    items.forEach((it) => add(it.subTag));
    extraLocalTags.forEach((t) => add(t));
    if (editing?.subTag) add(editing.subTag);

    return list;
  }, [customTags, items, extraLocalTags, editing?.subTag]);

  const openCreate = () => {
    setEditing({ ...EMPTY_FORM });
    setPriceInput('0');
    setAddingNewTag(false);
    setNewTagInput('');
  };

  const openEdit = (item: CatalogItem) => {
    setEditing({ ...item, modes: [...item.modes] });
    setPriceInput(item.price === null ? '' : String(item.price));
    setAddingNewTag(false);
    setNewTagInput('');
  };

  const toggleMode = (mode: ServiceMode) => {
    if (!editing) return;
    const has = editing.modes.includes(mode);
    const next = has
      ? editing.modes.filter((m) => m !== mode)
      : [...editing.modes, mode];
    setEditing({ ...editing, modes: next.length > 0 ? next : [mode] });
  };

  const handleConfirmNewTag = async () => {
    const label = newTagInput.trim();
    if (!label || !editing) return;
    setSavingTag(true);
    try {
      await onAddTag(label, editing.category);
      setExtraLocalTags((prev) =>
        prev.some((t) => t.toLowerCase() === label.toLowerCase())
          ? prev
          : [...prev, label]
      );
      setEditing({ ...editing, subTag: label });
      setNewTagInput('');
      setAddingNewTag(false);
    } finally {
      setSavingTag(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    try {
      const numericPrice =
        priceInput.trim() === '' ? null : Number(priceInput.replace(/\D/g, ''));
      await onSave({
        ...editing,
        categoryLabel: CATEGORY_LABELS[editing.category],
        price: Number.isFinite(numericPrice) ? numericPrice : null,
        imageAlt: editing.imageAlt.trim() || editing.title.trim(),
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) => {
    if (filterCat !== 'all' && item.category !== filterCat) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${item.title} ${item.categoryLabel} ${item.subTag}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm sản phẩm / dịch vụ..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8F9FB] border border-slate-200 rounded-md focus:outline-none focus:border-[#E31E24]"
            />
          </div>

          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value as ServiceCategoryId)}
            className="h-9 px-3 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#E31E24]"
          >
            {(Object.keys(CATEGORY_LABELS) as ServiceCategoryId[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm sản phẩm / dịch vụ</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[780px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8F9FB] border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-4">Sản phẩm / Dịch vụ</th>
              <th className="py-3 px-3">Danh mục</th>
              <th className="py-3 px-3">Loại</th>
              <th className="py-3 px-3 text-right">Giá bán</th>
              <th className="py-3 px-3">Bảo hành</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate max-w-[280px]">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.subTag} · {item.duration}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                  {item.categoryLabel}
                </td>
                <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                  {item.itemType === 'product' ? 'Sản phẩm' : 'Dịch vụ'}
                </td>
                <td className="py-3 px-3 text-right font-bold text-[#E31E24] tabular-nums whitespace-nowrap">
                  {item.price !== null
                    ? formatVnd(item.price)
                    : item.priceDisplay || 'Liên hệ'}
                </td>
                <td className="py-3 px-3 text-[#16A34A] font-medium whitespace-nowrap">
                  {item.warranty}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Sửa ${item.title}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Xóa ${item.title}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  Không có sản phẩm / dịch vụ phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal with Sticky Header & Footer */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
              <h3 className="font-display text-base font-bold text-slate-900">
                {editing.id
                  ? 'Chỉnh sửa sản phẩm / dịch vụ'
                  : 'Thêm sản phẩm / dịch vụ mới'}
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
              id="catalog-edit-form"
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-5 space-y-3.5 text-sm"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên hiển thị *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#E31E24]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Danh mục
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) => {
                      const c = e.target.value as Exclude<ServiceCategoryId, 'all'>;
                      setEditing({
                        ...editing,
                        category: c,
                        categoryLabel: CATEGORY_LABELS[c],
                      });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#E31E24]"
                  >
                    {(['pc', 'laptop', 'printer', 'camera', 'solar', 'gps'] as const).map(
                      (c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phân loại
                  </label>
                  <select
                    value={editing.itemType}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        itemType: e.target.value as 'service' | 'product',
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#E31E24]"
                  >
                    <option value="service">Dịch vụ sửa chữa / lắp đặt</option>
                    <option value="product">Sản phẩm bán lẻ</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Giá VND (bỏ trống nếu báo giá)
                  </label>
                  <input
                    type="text"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="Ví dụ: 550000"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 tabular-nums focus:outline-none focus:border-[#E31E24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nhãn giá khi liên hệ
                  </label>
                  <input
                    type="text"
                    value={editing.priceDisplay || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, priceDisplay: e.target.value })
                    }
                    placeholder="Khảo sát báo giá"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#E31E24]"
                  />
                </div>
              </div>

              {/* Tiêu chí (tag) dropdown + add new + Thời gian + Bảo hành */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tiêu chí (tag)
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={editing.subTag}
                      onChange={(e) => {
                        if (e.target.value === ADD_NEW_TAG_VALUE) {
                          setAddingNewTag(true);
                        } else {
                          setAddingNewTag(false);
                          setEditing({ ...editing, subTag: e.target.value });
                        }
                      }}
                      className="flex-1 min-w-0 h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#E31E24]"
                    >
                      {availableTags.map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                      <option value={ADD_NEW_TAG_VALUE}>
                        + Thêm tiêu chí mới...
                      </option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setAddingNewTag((prev) => !prev)}
                      title="Thêm tiêu chí (tag) mới"
                      aria-label="Thêm tiêu chí mới"
                      className="w-10 h-10 rounded-lg border border-slate-300 hover:border-[#E31E24] hover:text-[#E31E24] bg-white inline-flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Thời gian
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.duration}
                    onChange={(e) =>
                      setEditing({ ...editing, duration: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#E31E24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bảo hành
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.warranty}
                    onChange={(e) =>
                      setEditing({ ...editing, warranty: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#E31E24]"
                  />
                </div>
              </div>

              {/* Inline Add New Tag Box */}
              {addingNewTag && (
                <div className="p-3 rounded-lg bg-red-50/70 border border-red-200 flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E31E24] shrink-0">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Tag mới:</span>
                  </div>
                  <input
                    type="text"
                    autoFocus
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleConfirmNewTag();
                      }
                    }}
                    placeholder="Ví dụ: Bản lề, Mainboard, Mực màu..."
                    className="flex-1 h-9 px-3 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#E31E24]"
                  />
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={savingTag || !newTagInput.trim()}
                      onClick={handleConfirmNewTag}
                      className="h-9 px-3 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-50 text-white text-xs font-semibold"
                    >
                      {savingTag ? 'Đang lưu...' : 'Thêm & chọn'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingNewTag(false);
                        setNewTagInput('');
                      }}
                      className="h-9 px-2.5 rounded-md border border-slate-300 bg-white text-slate-600 text-xs"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hình thức phục vụ
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMode('store')}
                    className={`h-8 px-3 rounded-md text-xs font-semibold border ${
                      editing.modes.includes('store')
                        ? 'bg-[#E31E24] border-[#E31E24] text-white'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    Tại cửa hàng
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMode('onsite')}
                    className={`h-8 px-3 rounded-md text-xs font-semibold border ${
                      editing.modes.includes('onsite')
                        ? 'bg-[#E31E24] border-[#E31E24] text-white'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    Tận nơi
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ảnh đại diện (chọn nhanh hoặc dán link ảnh)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {IMAGE_PRESETS.map((p) => (
                    <button
                      key={p.url}
                      type="button"
                      onClick={() => setEditing({ ...editing, image: p.url })}
                      className={`h-7 px-2.5 rounded text-[11px] border ${
                        editing.image === p.url
                          ? 'bg-red-50 border-[#E31E24] text-[#E31E24] font-semibold'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={editing.image}
                  onChange={(e) =>
                    setEditing({ ...editing, image: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#E31E24]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={2}
                  required
                  value={editing.spec}
                  onChange={(e) =>
                    setEditing({ ...editing, spec: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#E31E24]"
                />
              </div>
            </form>

            {/* Sticky Footer */}
            <div className="px-5 py-3 border-t border-slate-200 bg-[#F8F9FB] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="catalog-edit-form"
                disabled={saving}
                className="h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-xs font-semibold"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
