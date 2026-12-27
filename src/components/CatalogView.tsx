import { useMemo, useState } from 'react';
import {
  Home,
  ChevronRight,
  SlidersHorizontal,
  ArrowUpDown,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  CATEGORY_LABELS,
  CRITERIA_TAGS,
  type CatalogItem,
  type ServiceCategoryId,
} from '../data/storeData';
import { CatalogCard } from './CatalogCard';

interface CatalogViewProps {
  mode: 'catalog' | 'onsite';
  catalogItems?: CatalogItem[];
  selectedCategory: ServiceCategoryId;
  selectedSubTag: string;
  searchQuery: string;
  onSelectCategory: (cat: ServiceCategoryId) => void;
  onSelectSubTag: (tag: string) => void;
  onClearSearch: () => void;
  onGoHome: () => void;
  onCardAction: (item: CatalogItem) => void;
}

const ITEMS_PER_PAGE = 12;

export function CatalogView({
  mode,
  catalogItems,
  selectedCategory,
  selectedSubTag,
  searchQuery,
  onSelectCategory,
  onSelectSubTag,
  onClearSearch,
  onGoHome,
  onCardAction,
}: CatalogViewProps) {
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>(
    'default'
  );
  const [page, setPage] = useState(1);

  const effectiveCatalog = catalogItems ?? CATALOG_ITEMS;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = effectiveCatalog.filter((item) => {
      if (mode === 'onsite' && !item.modes.includes('onsite')) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedSubTag &&
        selectedSubTag !== 'all' &&
        !item.subTag.toLowerCase().includes(selectedSubTag.toLowerCase()) &&
        !item.title.toLowerCase().includes(selectedSubTag.toLowerCase()) &&
        !item.spec.toLowerCase().includes(selectedSubTag.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.categoryLabel} ${item.subTag} ${item.spec}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    return list;
  }, [effectiveCatalog, mode, selectedCategory, selectedSubTag, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const pageHeading =
    mode === 'onsite'
      ? 'Dịch Vụ Sửa Chữa & Lắp Đặt Tận Nơi (60 Phút)'
      : selectedCategory === 'all'
      ? 'Bảng Giá Dịch Vụ & Sản Phẩm'
      : `Danh mục: ${CATEGORY_LABELS[selectedCategory]}`;

  return (
    <div className="bg-white min-h-[60vh]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500 pb-4 border-b border-slate-100"
        >
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 hover:text-[#E31E24] transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#E31E24]" />
            <span>Trang chủ</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#E31E24] font-medium">
            {mode === 'onsite'
              ? 'Dịch Vụ Tận Nơi 60 Phút'
              : selectedCategory === 'all'
              ? 'Loại hình sửa chữa & Sản phẩm'
              : CATEGORY_LABELS[selectedCategory]}
          </span>
        </nav>

        {/* Filter Bar matching 2_645efbb3.png */}
        <div className="mt-5 space-y-3">
          {mode !== 'onsite' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-red-50 border border-[#E31E24]/30 text-[12.5px] font-semibold text-[#E31E24]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Chọn theo tiêu chí</span>
              </span>

              {(
                ['all', 'laptop', 'pc', 'printer', 'camera', 'solar', 'gps'] as ServiceCategoryId[]
              ).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      onSelectCategory(cat);
                      onSelectSubTag('all');
                    }}
                    className={`h-8 px-3 rounded-md border text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#E31E24] border-[#E31E24] text-white'
                        : 'bg-[#F8F9FB] border-slate-200 text-slate-700 hover:border-[#E31E24]/50 hover:text-[#E31E24]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact criteria sub-tags */}
          {mode !== 'onsite' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {CRITERIA_TAGS.filter((t) => t.id !== 'all').map((tag) => {
                const active = selectedSubTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      onSelectSubTag(active ? 'all' : tag.id);
                    }}
                    className={`h-7 px-2.5 rounded border text-[12px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-red-50 border-[#E31E24] text-[#E31E24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Sort row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-red-50 border border-[#E31E24]/30 text-[12.5px] font-semibold text-[#E31E24]">
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Sắp xếp theo</span>
              </span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setPage(1);
                  setSortBy(e.target.value as typeof sortBy);
                }}
                aria-label="Sắp xếp danh sách"
                className="h-8 px-3 rounded-md border border-slate-200 bg-white text-[13px] text-slate-700 focus:outline-none focus:border-[#E31E24]"
              >
                <option value="default">Nổi bật nhất</option>
                <option value="price-asc">Giá thấp đến cao</option>
                <option value="price-desc">Giá cao đến thấp</option>
              </select>
            </div>

            {(searchQuery.trim() || selectedSubTag !== 'all') && (
              <div className="flex items-center gap-2 text-[13px] text-slate-600">
                <span>
                  Tìm thấy{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {filteredItems.length}
                  </strong>{' '}
                  kết quả
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSubTag('all');
                    onClearSearch();
                  }}
                  className="text-[#E31E24] font-semibold hover:underline"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Centered Section Title */}
        <h1 className="mt-8 mb-6 text-center font-display text-2xl sm:text-[28px] font-extrabold text-slate-900">
          {pageHeading}
        </h1>

        {paginatedItems.length === 0 ? (
          <div className="py-16 text-center bg-[#F8F9FB] border border-slate-200 rounded-xl">
            <p className="text-sm text-slate-600">
              Không tìm thấy dịch vụ hoặc sản phẩm phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSelectSubTag('all');
                onClearSearch();
              }}
              className="mt-4 h-9 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold"
            >
              Xem tất cả dịch vụ
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
            {paginatedItems.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                showContactButton={mode === 'onsite' || item.itemType === 'product'}
                onAction={onCardAction}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPage(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-9 h-9 rounded-md text-sm font-semibold border transition-colors tabular-nums ${
                  p === safePage
                    ? 'bg-[#E31E24] border-[#E31E24] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#E31E24] hover:text-[#E31E24]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
