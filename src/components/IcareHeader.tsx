import { useState, type FormEvent } from 'react';
import {
  Search,
  ShoppingCart,
  ShieldCheck,
  Home,
  Laptop,
  Monitor,
  Printer,
  Camera,
  Sun,
  MapPin,
  Tag,
  Newspaper,
  PhoneCall,
  Menu,
  X,
  Flame,
  Settings,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  DROPDOWN_ITEMS,
  SITE_IMAGES,
  type ActiveView,
  type ServiceCategoryId,
} from '../data/storeData';
import type { SiteSettings } from '../lib/storeService';

interface IcareHeaderProps {
  activeView: ActiveView;
  activeCategory: ServiceCategoryId;
  cartCount: number;
  searchQuery: string;
  settings?: SiteSettings;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onNavigate: (view: ActiveView, category?: ServiceCategoryId, subTag?: string) => void;
  onOpenCart: () => void;
  onOpenWarranty: () => void;
  onOpenAdmin: () => void;
}

interface NavItemDef {
  id: string;
  label: string;
  icon: typeof Home;
  view: ActiveView;
  category?: Exclude<ServiceCategoryId, 'all'>;
  hasDropdown?: boolean;
  isBadge?: boolean;
}

const ICON_NAV_ITEMS: NavItemDef[] = [
  { id: 'home', label: 'Trang chủ', icon: Home, view: 'home' },
  {
    id: 'laptop',
    label: 'Sửa Laptop',
    icon: Laptop,
    view: 'catalog',
    category: 'laptop',
    hasDropdown: true,
  },
  {
    id: 'pc',
    label: 'Máy tính PC',
    icon: Monitor,
    view: 'catalog',
    category: 'pc',
    hasDropdown: true,
  },
  {
    id: 'printer',
    label: 'Máy in',
    icon: Printer,
    view: 'catalog',
    category: 'printer',
    hasDropdown: true,
  },
  {
    id: 'camera',
    label: 'Camera',
    icon: Camera,
    view: 'catalog',
    category: 'camera',
    hasDropdown: true,
  },
  {
    id: 'solar',
    label: 'NL Mặt trời',
    icon: Sun,
    view: 'catalog',
    category: 'solar',
    hasDropdown: true,
  },
  {
    id: 'gps',
    label: 'Định vị xe',
    icon: MapPin,
    view: 'catalog',
    category: 'gps',
    hasDropdown: true,
  },
  { id: 'pricing', label: 'Bảng giá', icon: Tag, view: 'catalog' },
  { id: 'blog', label: 'Tin tức', icon: Newspaper, view: 'blog' },
  { id: 'booking', label: 'Liên hệ', icon: PhoneCall, view: 'booking' },
  { id: 'onsite', label: '60p', icon: Flame, view: 'onsite', isBadge: true },
];

export function IcareHeader({
  activeView,
  activeCategory,
  cartCount,
  searchQuery,
  settings,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onOpenCart,
  onOpenWarranty,
  onOpenAdmin,
}: IcareHeaderProps) {
  const storeName = settings?.name || BUSINESS_INFO.name;
  const storeTagline = settings?.tagline || BUSINESS_INFO.tagline;
  const storeHotline = settings?.hotlineDisplay || BUSINESS_INFO.hotlineDisplay;
  const announcement = settings?.announcement?.trim() || '';
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  const isNavItemActive = (item: NavItemDef) => {
    if (item.id === 'home') return activeView === 'home';
    if (item.id === 'onsite') return activeView === 'onsite';
    if (item.id === 'blog') return activeView === 'blog';
    if (item.id === 'booking') return activeView === 'booking';
    if (item.id === 'pricing') {
      return activeView === 'catalog' && activeCategory === 'all';
    }
    return activeView === 'catalog' && activeCategory === item.category;
  };

  return (
    <header className="bg-white sticky top-0 z-40 border-b border-slate-100 md:border-b-0">
      {announcement && (
        <div className="bg-gradient-to-r from-[#E31E24] to-[#F97316] text-white text-center text-xs font-medium py-1.5 px-4">
          {announcement}
        </div>
      )}
      {/* Row 1: Logo + Search Bar + Cart & Warranty */}
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand Logo (iCare red mark style) */}
        <button
          type="button"
          onClick={() => onNavigate('home', 'all')}
          className="flex items-center gap-2.5 text-left shrink-0 group focus-visible:outline-2 focus-visible:outline-[#E31E24] rounded-md"
        >
          <img
            src={SITE_IMAGES.logo}
            alt={`Logo ${storeName}`}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white object-contain p-0.5 border border-slate-100 shadow-xs shrink-0"
          />
          <span className="leading-tight">
            <span className="block font-display text-lg sm:text-[21px] font-extrabold text-[#E31E24] tracking-tight whitespace-nowrap">
              {storeName}
            </span>
            <span className="block text-[11px] font-medium text-slate-600 whitespace-nowrap">
              {storeTagline} ·{' '}
              <span className="tabular-nums font-semibold text-slate-800">
                {storeHotline}
              </span>
            </span>
          </span>
        </button>

        {/* Center Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="hidden md:flex flex-1 max-w-lg mx-4 items-center rounded-md border border-slate-200 bg-[#F8F9FB] overflow-hidden focus-within:border-[#E31E24] focus-within:bg-white transition-colors"
        >
          <div className="pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm dịch vụ sửa chữa, laptop, máy in, camera, NLMT..."
            aria-label="Tìm kiếm dịch vụ và sản phẩm"
            className="flex-1 h-10 px-2.5 text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className="h-10 w-12 bg-[#E31E24] hover:bg-[#C4161C] text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Right Actions: Cart + Warranty Lookup + Mobile toggle */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Giỏ hàng có ${cartCount} sản phẩm`}
            className="relative inline-flex items-center gap-1.5 py-1.5 px-2 rounded-md text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ShoppingCart className="w-6 h-6 text-slate-800" strokeWidth={1.8} />
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-[#E31E24] text-white text-[11px] font-bold tabular-nums">
              {cartCount}
            </span>
          </button>

          <div className="hidden sm:block h-6 w-px bg-slate-200" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenWarranty}
            className="hidden sm:inline-flex flex-col items-center justify-center text-slate-700 hover:text-[#E31E24] transition-colors shrink-0"
          >
            <ShieldCheck className="w-5 h-5" strokeWidth={1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap mt-0.5">
              Tra cứu BH
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="hidden sm:inline-flex flex-col items-center justify-center text-slate-700 hover:text-[#E31E24] transition-colors shrink-0"
          >
            <Settings className="w-5 h-5" strokeWidth={1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap mt-0.5">
              Quản trị
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search bar */}
      <div className="md:hidden px-4 pb-2.5">
        <form
          onSubmit={handleSubmit}
          className="flex items-center rounded-md border border-slate-200 bg-[#F8F9FB] overflow-hidden"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm sửa laptop, máy in, camera, định vị..."
            className="flex-1 h-9 px-3 text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className="h-9 w-11 bg-[#E31E24] text-white inline-flex items-center justify-center shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Row 2: Floating Rounded White Icon Navigation Bar (iCare signature!) */}
      <div className="hidden lg:block max-w-[1220px] mx-auto px-6 pb-3 -mb-1 relative z-30">
        <nav
          aria-label="Danh mục dịch vụ chính"
          className="bg-white rounded-xl border border-slate-100 shadow-nav px-3 py-2 flex items-center justify-between gap-1"
        >
          {ICON_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);
            const dropdownList =
              item.hasDropdown && item.category
                ? DROPDOWN_ITEMS[item.category]
                : null;

            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => dropdownList && setHoveredMenu(item.id)}
                onMouseLeave={() => setHoveredMenu(null)}
              >
                {item.isBadge ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('onsite', 'all')}
                    className={`inline-flex items-center gap-0.5 px-3 py-2 rounded-lg transition-transform hover:scale-105 whitespace-nowrap shrink-0 ${
                      active ? 'bg-red-50' : ''
                    }`}
                    title="Dịch vụ sửa chữa tận nơi 60 phút"
                  >
                    <span className="font-display text-xl font-extrabold italic text-[#E31E24] leading-none">
                      60
                    </span>
                    <Flame className="w-4 h-4 text-[#F97316] fill-[#F97316] -mt-1" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(item.view, item.category ?? 'all')
                    }
                    className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 min-w-[74px] ${
                      active
                        ? 'text-[#E31E24] bg-red-50/70'
                        : 'text-slate-700 hover:text-[#E31E24] hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`w-[22px] h-[22px] mb-1 ${
                        active ? 'text-[#E31E24]' : 'text-[#E31E24]/85'
                      }`}
                      strokeWidth={1.75}
                    />
                    <span className="text-[12px] font-medium leading-tight">
                      {item.label}
                    </span>
                  </button>
                )}

                {/* Hover dropdown menu matching screenshot 3_a493d4e2.png */}
                {dropdownList && hoveredMenu === item.id && (
                  <div className="absolute left-0 top-full pt-2 w-56 z-50">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-lg py-2 overflow-hidden">
                      {dropdownList.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            setHoveredMenu(null);
                            onNavigate('catalog', item.category ?? 'all', sub);
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] text-slate-700 hover:bg-red-50 hover:text-[#E31E24] transition-colors"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-md">
          <div className="max-w-[1220px] mx-auto px-4 py-3 grid grid-cols-2 gap-1.5">
            {ICON_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.view, item.category ?? 'all');
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                    active
                      ? 'bg-red-50 text-[#E31E24]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#E31E24] shrink-0" />
                  <span className="truncate">
                    {item.isBadge ? 'Sửa tận nơi 60p' : item.label}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWarranty();
              }}
              className="flex items-center justify-center gap-2 h-10 rounded-lg border border-[#E31E24] text-[#E31E24] font-semibold text-xs"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Tra cứu BH</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="flex items-center justify-center gap-2 h-10 rounded-lg bg-slate-900 text-white font-semibold text-xs"
            >
              <Settings className="w-4 h-4" />
              <span>Quản trị</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
