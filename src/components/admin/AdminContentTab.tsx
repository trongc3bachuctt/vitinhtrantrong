import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react';
import { SITE_IMAGES, type BlogArticle } from '../../data/storeData';
import type { SiteSettings } from '../../lib/storeService';

interface AdminContentTabProps {
  settings: SiteSettings;
  blogs: BlogArticle[];
  onSaveSettings: (s: SiteSettings) => Promise<void>;
  onSaveBlog: (b: BlogArticle) => Promise<void>;
  onDeleteBlog: (id: string) => Promise<void>;
}

export function AdminContentTab({
  settings,
  blogs,
  onSaveSettings,
  onSaveBlog,
  onDeleteBlog,
}: AdminContentTabProps) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const [editingBlog, setEditingBlog] = useState<BlogArticle | null>(null);
  const [contentText, setContentText] = useState('');
  const [savingBlog, setSavingBlog] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavedBanner(false);
    try {
      await onSaveSettings(form);
      setSavedBanner(true);
      window.setTimeout(() => setSavedBanner(false), 3000);
    } finally {
      setSavingSettings(false);
    }
  };

  const openNewBlog = () => {
    const d = new Date();
    setEditingBlog({
      id: '',
      title: '',
      excerpt: '',
      content: [],
      categoryLabel: 'Máy tính & Laptop',
      publishedDate: `${String(d.getDate()).padStart(2, '0')}/${String(
        d.getMonth() + 1
      ).padStart(2, '0')}/${d.getFullYear()}`,
      readTime: '3 phút đọc',
      image: SITE_IMAGES.hero,
      imageAlt: '',
      featured: true,
    });
    setContentText('');
  };

  const openEditBlog = (post: BlogArticle) => {
    setEditingBlog({ ...post });
    setContentText(post.content.join('\n\n'));
  };

  const handleSaveBlogSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBlog || !editingBlog.title.trim()) return;
    setSavingBlog(true);
    try {
      const paragraphs = contentText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      await onSaveBlog({
        ...editingBlog,
        content: paragraphs.length > 0 ? paragraphs : [editingBlog.excerpt],
        imageAlt: editingBlog.imageAlt.trim() || editingBlog.title.trim(),
      });
      setEditingBlog(null);
    } finally {
      setSavingBlog(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editable Store Info & Hero Content */}
      <form
        onSubmit={handleSaveSettingsSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Thông tin cửa hàng &amp; Nội dung trang chủ
            </h3>
            <p className="text-xs text-slate-500">
              Mọi thay đổi được cập nhật ngay ra đầu trang, banner chính và chân
              trang công khai.
            </p>
          </div>
          {savedBanner && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4" />
              Đã lưu thành công
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tên cửa hàng
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Dòng phụ dưới logo
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Số điện thoại / Zalo
            </label>
            <input
              type="text"
              required
              value={form.hotlineDisplay}
              onChange={(e) =>
                setForm({ ...form, hotlineDisplay: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 tabular-nums focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Email liên hệ
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Địa chỉ cửa hàng
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tên trang Facebook
            </label>
            <input
              type="text"
              required
              value={form.facebookLabel}
              onChange={(e) =>
                setForm({ ...form, facebookLabel: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Link Facebook
            </label>
            <input
              type="text"
              value={form.facebookHref}
              onChange={(e) =>
                setForm({ ...form, facebookHref: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Link chỉ đường Google Maps
            </label>
            <input
              type="text"
              value={form.googleMapsHref}
              onChange={(e) =>
                setForm({ ...form, googleMapsHref: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Giờ làm việc (T2 – T7)
            </label>
            <input
              type="text"
              required
              value={form.hoursWeekday}
              onChange={(e) =>
                setForm({ ...form, hoursWeekday: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Giờ làm việc (Chủ Nhật)
            </label>
            <input
              type="text"
              required
              value={form.hoursSunday}
              onChange={(e) =>
                setForm({ ...form, hoursSunday: e.target.value })
              }
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-slate-100">
            <label className="block font-semibold text-slate-700 mb-1">
              Dòng thông báo nhỏ trên đầu trang (để trống nếu muốn ẩn)
            </label>
            <input
              type="text"
              value={form.announcement}
              onChange={(e) =>
                setForm({ ...form, announcement: e.target.value })
              }
              placeholder="Ví dụ: Khuyến mãi giảm 10% dịch vụ vệ sinh laptop & nạp mực tận nơi tháng này"
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Tiêu đề Banner chính (Trang chủ)
            </label>
            <input
              type="text"
              required
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full h-9 px-3 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Mô tả phụ Banner chính
            </label>
            <textarea
              rows={2}
              required
              value={form.heroSubtitle}
              onChange={(e) =>
                setForm({ ...form, heroSubtitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:border-[#E31E24]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-xs font-semibold"
          >
            {savingSettings ? 'Đang lưu...' : 'Lưu thông tin website'}
          </button>
        </div>
      </form>

      {/* Blog / News Articles CRUD */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Quản lý bài viết Tin tức &amp; SEO
            </h3>
            <p className="text-xs text-slate-500">
              Hiển thị tại mục Tin tức / Cẩm nang công nghệ.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewBlog}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm bài viết</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {blogs.map((post) => (
            <div
              key={post.id}
              className="py-3 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-14 h-10 rounded object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    {post.title}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {post.categoryLabel} · {post.publishedDate}
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => openEditBlog(post)}
                  className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 hover:text-[#0077ED]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteBlog(post.id)}
                  className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-red-50 text-slate-600 hover:text-[#E31E24] ml-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blog Modal */}
      {editingBlog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setEditingBlog(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingBlog.id ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBlog(null)}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBlogSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tiêu đề bài viết *
                </label>
                <input
                  type="text"
                  required
                  value={editingBlog.title}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, title: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-md border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Chuyên mục
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBlog.categoryLabel}
                    onChange={(e) =>
                      setEditingBlog({
                        ...editingBlog,
                        categoryLabel: e.target.value,
                      })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Link ảnh minh họa
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBlog.image}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, image: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tóm tắt ngắn (SEO meta)
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingBlog.excerpt}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, excerpt: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nội dung chi tiết (cách nhau bởi dòng trống giữa các đoạn)
                </label>
                <textarea
                  rows={6}
                  required
                  value={contentText}
                  onChange={(e) => setContentText(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="h-9 px-4 rounded-md border border-slate-300 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingBlog}
                  className="h-9 px-5 rounded-md bg-[#E31E24] text-white font-semibold"
                >
                  {savingBlog ? 'Đang lưu...' : 'Lưu bài viết'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
