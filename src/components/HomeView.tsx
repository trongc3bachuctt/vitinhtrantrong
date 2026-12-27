import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Phone,
  MapPin,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  CATALOG_ITEMS,
  HERO_SLIDES,
  SHOWCASE_BANNERS,
  SITE_IMAGES,
  type ActiveView,
  type CatalogItem,
  type ServiceCategoryId,
  type ServiceMode,
} from '../data/storeData';
import { SafeImage } from './SafeImage';
import { CatalogCard } from './CatalogCard';
import type { SiteSettings } from '../lib/storeService';

interface HomeViewProps {
  catalogItems?: CatalogItem[];
  settings?: SiteSettings;
  onNavigate: (view: ActiveView, category?: ServiceCategoryId) => void;
  onCardAction: (item: CatalogItem) => void;
  onShowcaseAction: (category: Exclude<ServiceCategoryId, 'all'>) => void;
}

const OTHER_TABS: Array<{ id: ServiceCategoryId; label: string }> = [
  { id: 'all', label: 'Tất cả dịch vụ' },
  { id: 'printer', label: 'Sửa & nạp mực Máy in' },
  { id: 'camera', label: 'Camera An Ninh' },
  { id: 'solar', label: 'Năng Lượng Mặt Trời' },
  { id: 'gps', label: 'Định Vị Xe Máy' },
];

export function HomeView({
  catalogItems,
  settings,
  onNavigate,
  onCardAction,
  onShowcaseAction,
}: HomeViewProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [pcMode, setPcMode] = useState<ServiceMode>('store');
  const [otherCategory, setOtherCategory] = useState<ServiceCategoryId>('all');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const effectiveCatalog = catalogItems ?? CATALOG_ITEMS;
  const baseSlide = HERO_SLIDES[slideIndex];
  const currentSlide =
    slideIndex === 0 && settings
      ? {
          ...baseSlide,
          kicker: settings.heroKicker || baseSlide.kicker,
          title: settings.heroTitle || baseSlide.title,
          subtitle: settings.heroSubtitle || baseSlide.subtitle,
        }
      : baseSlide;

  const pcLaptopItems = effectiveCatalog.filter(
    (item) =>
      (item.category === 'laptop' || item.category === 'pc') &&
      item.modes.includes(pcMode)
  ).slice(0, 10);

  const otherItems = effectiveCatalog.filter((item) => {
    const isOther =
      item.category === 'printer' ||
      item.category === 'camera' ||
      item.category === 'solar' ||
      item.category === 'gps';
    if (!isOther) return false;
    return otherCategory === 'all' ? true : item.category === otherCategory;
  }).slice(0, 5);

  return (
    <div className="bg-white">
      {/* 1. Asymmetric Hero Slider (2/3) + 2 Stacked Promo Cards (1/3) */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-5 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Hero Banner Slider */}
          <div className="lg:col-span-8 relative rounded-xl overflow-hidden bg-slate-900 min-h-[290px] sm:min-h-[360px] lg:min-h-[390px] group">
            <SafeImage
              src={currentSlide.image}
              alt={currentSlide.title}
              loading="eager"
              className="w-full h-full object-cover object-center absolute inset-0"
              fallbackTitle={currentSlide.title}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(100deg, ${currentSlide.accentFrom}EB 0%, ${currentSlide.accentTo}CC 52%, rgba(15,23,42,0.22) 100%)`,
              }}
            />

            <div className="relative z-10 h-full p-6 sm:p-10 flex flex-col justify-between text-white max-w-xl">
              <div>
                <p className="text-[12px] sm:text-xs font-bold tracking-wider uppercase text-amber-200 mb-2">
                  {currentSlide.kicker}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight">
                  {currentSlide.title}
                </h1>
                <p className="mt-3 text-sm sm:text-[15px] text-white/95 leading-relaxed">
                  {currentSlide.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        currentSlide.targetView,
                        currentSlide.targetCategory
                      )
                    }
                    className="h-10 px-5 rounded-md bg-white text-[#E31E24] hover:bg-amber-50 font-bold text-sm transition-colors shadow-sm"
                  >
                    {currentSlide.ctaLabel}
                  </button>
                  <a
                    href={`tel:${(settings?.hotlineDisplay || BUSINESS_INFO.hotlineDisplay).replace(/\D/g, '')}`}
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-black/25 hover:bg-black/40 border border-white/30 text-white font-semibold text-sm transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{settings?.hotlineDisplay || BUSINESS_INFO.hotlineDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-1.5 text-xs text-white/90">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{settings?.address || BUSINESS_INFO.address}</span>
              </div>
            </div>

            {/* Arrows */}
            <button
              type="button"
              onClick={() =>
                setSlideIndex(
                  (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                )
              }
              aria-label="Banner trước"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 absolute left-3 top-1/2 -translate-y-1/2 z-10 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
              }
              aria-label="Banner tiếp theo"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 absolute right-3 top-1/2 -translate-y-1/2 z-10 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-3.5 right-4 z-10 flex items-center gap-1.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Chuyển đến banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === slideIndex ? 'w-6 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right 2 Stacked Promo Cards */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('catalog', 'camera')}
              className="relative rounded-xl overflow-hidden text-left min-h-[175px] bg-slate-900 group"
            >
              <SafeImage
                src={SITE_IMAGES.camera}
                alt="Lắp đặt camera an ninh trọn gói Ba Chúc"
                className="w-full h-full object-cover absolute inset-0 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#E31E24]/92 via-[#DC2626]/75 to-transparent" />
              <div className="relative z-10 p-5 flex flex-col justify-center h-full max-w-[78%] text-white">
                <span className="text-[11px] font-bold uppercase tracking-wide text-amber-200">
                  Khảo sát tận nơi
                </span>
                <span className="mt-1 font-display text-lg font-extrabold leading-snug">
                  Lắp Đặt Camera An Ninh 2K
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white">
                  Từ 790.000₫ <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('catalog', 'gps')}
              className="relative rounded-xl overflow-hidden text-left min-h-[175px] bg-slate-900 group"
            >
              <SafeImage
                src={SITE_IMAGES.gps}
                alt="Lắp định vị xe máy GPS 4G và năng lượng mặt trời"
                className="w-full h-full object-cover absolute inset-0 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#EA580C]/92 via-[#C2410C]/75 to-transparent" />
              <div className="relative z-10 p-5 flex flex-col justify-center h-full max-w-[78%] text-white">
                <span className="text-[11px] font-bold uppercase tracking-wide text-amber-100">
                  Bảo vệ 24/7
                </span>
                <span className="mt-1 font-display text-lg font-extrabold leading-snug">
                  Định Vị Xe Máy &amp; Điện NLMT
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white">
                  Lắp nhanh 30 phút <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Section: SỬA LAPTOP & MÁY TÍNH (Tại chỗ / Tận nơi) */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 pb-12">
        <div className="text-center mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-tight">
            Sửa Laptop &amp; Máy Tính
          </h2>

          <div className="mt-3 inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPcMode('store')}
              className={`h-8 px-4 rounded-md text-[13px] font-semibold border transition-colors ${
                pcMode === 'store'
                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#E31E24] hover:text-[#E31E24]'
              }`}
            >
              Tại chỗ
            </button>
            <button
              type="button"
              onClick={() => setPcMode('onsite')}
              className={`h-8 px-4 rounded-md text-[13px] font-semibold border transition-colors ${
                pcMode === 'onsite'
                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#E31E24] hover:text-[#E31E24]'
              }`}
            >
              Tận nơi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {pcLaptopItems.map((item) => (
            <CatalogCard key={item.id} item={item} onAction={onCardAction} />
          ))}
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() =>
              onNavigate(pcMode === 'onsite' ? 'onsite' : 'catalog', 'laptop')
            }
            className="inline-flex items-center justify-center gap-1 h-9 px-6 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-[13px] font-semibold transition-colors"
          >
            <span>Xem tất cả</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Section: MÁY IN · CAMERA · NĂNG LƯỢNG MẶT TRỜI · ĐỊNH VỊ XE MÁY */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 pb-14">
        <div className="text-center mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-tight">
            Máy In · Camera · Năng Lượng Mặt Trời · Định Vị
          </h2>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {OTHER_TABS.map((tab) => {
              const active = otherCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOtherCategory(tab.id)}
                  className={`h-8 px-3.5 rounded-md text-[13px] font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-red-50 border-[#E31E24] text-[#E31E24] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {otherItems.map((item) => (
            <CatalogCard key={item.id} item={item} onAction={onCardAction} />
          ))}
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => onNavigate('catalog', otherCategory)}
            className="inline-flex items-center justify-center gap-1 h-9 px-6 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-[13px] font-semibold transition-colors"
          >
            <span>Xem tất cả</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. Two-Column Showcase Banner Pairs (exact iCare homepage rhythm!) */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
          {SHOWCASE_BANNERS.map((banner) => (
            <article key={banner.id} className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => onShowcaseAction(banner.category)}
                className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs group block"
              >
                <SafeImage
                  src={banner.image}
                  alt={banner.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={banner.title}
                />
              </button>

              <h3 className="mt-4 font-display text-lg sm:text-xl font-bold text-[#E31E24] leading-snug">
                {banner.title}
              </h3>

              <p className="mt-1.5 text-[13.5px] text-slate-600 leading-relaxed max-w-md">
                {banner.description}
              </p>

              <button
                type="button"
                onClick={() => onShowcaseAction(banner.category)}
                className="mt-3.5 inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-md bg-[#0077ED] hover:bg-[#0062C4] text-white text-[13px] font-semibold transition-colors"
              >
                <span>{banner.ctaLabel}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
