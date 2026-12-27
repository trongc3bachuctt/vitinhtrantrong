import {
  Phone,
  MapPin,
  MessageCircle,
  ExternalLink,
  Flame,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  SITE_IMAGES,
  type ActiveView,
  type ServiceCategoryId,
} from '../data/storeData';
import type { SiteSettings } from '../lib/storeService';

interface IcareFooterProps {
  settings?: SiteSettings;
  onNavigate: (view: ActiveView, category?: ServiceCategoryId) => void;
  onOpenWarranty: () => void;
  onOpenAdmin: () => void;
}

export function IcareFooter({
  settings,
  onNavigate,
  onOpenWarranty,
  onOpenAdmin,
}: IcareFooterProps) {
  const storeName = settings?.name || BUSINESS_INFO.name;
  const storeAddress = settings?.address || BUSINESS_INFO.address;
  const storeHotline = settings?.hotlineDisplay || BUSINESS_INFO.hotlineDisplay;
  const storeHotlineHref = `tel:${storeHotline.replace(/\D/g, '')}`;
  const storeFbLabel = settings?.facebookLabel || BUSINESS_INFO.facebookLabel;
  const storeFbHref = settings?.facebookHref || BUSINESS_INFO.facebookHref;
  const storeMapsHref = settings?.googleMapsHref || BUSINESS_INFO.googleMapsHref;
  const storeEmail = settings?.email || BUSINESS_INFO.email;
  const hoursWeekday = settings?.hoursWeekday || BUSINESS_INFO.hoursWeekday;
  const hoursSunday = settings?.hoursSunday || BUSINESS_INFO.hoursSunday;
  return (
    <footer className="bg-[#F5F6F8] border-t border-slate-200 text-slate-700 pt-12 pb-8">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
          {/* Column 1: Cửa hàng & Dịch vụ */}
          <div>
            <div className="flex items-center gap-2.5 mb-3.5">
              <img
                src={SITE_IMAGES.logo}
                alt={`Logo ${storeName}`}
                className="w-10 h-10 rounded-full bg-white object-contain p-0.5 border border-slate-200 shadow-xs shrink-0"
              />
              <div className="leading-tight">
                <h3 className="font-display text-sm font-extrabold uppercase text-slate-900">
                  {storeName}
                </h3>
                <span className="text-[11px] font-medium text-slate-500">
                  Cửa hàng &amp; dịch vụ
                </span>
              </div>
            </div>
            <div className="space-y-2 text-[13px]">
              <p>
                <span className="font-semibold text-[#E31E24]">Địa chỉ:</span>{' '}
                {storeAddress}
              </p>
              <a
                href={storeMapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0077ED] hover:underline font-medium"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Chỉ đường Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('onsite', 'all')}
                  className="inline-flex items-center gap-1 font-display font-extrabold text-base text-[#E31E24] hover:opacity-85"
                >
                  <span>Trần Trọng 60</span>
                  <Flame className="w-4 h-4 text-[#F97316] fill-[#F97316]" />
                </button>
                <div className="text-xs text-[#E31E24] font-medium">
                  Sửa máy tính, máy in, camera tận nơi
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Hotline & Giờ làm việc */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase text-slate-900 mb-3.5">
              Hotline
            </h3>
            <div className="space-y-2 text-[13px]">
              <div>
                <span className="font-semibold text-[#E31E24]">
                  Đặt lịch / Tư vấn:
                </span>{' '}
                <a
                  href={storeHotlineHref}
                  className="font-bold text-slate-900 hover:text-[#E31E24] tabular-nums"
                >
                  {storeHotline}
                </a>
              </div>
              <div>
                <span className="font-semibold text-[#E31E24]">Zalo:</span>{' '}
                <a
                  href={BUSINESS_INFO.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-slate-800 hover:text-[#E31E24] tabular-nums"
                >
                  {storeHotline}
                </a>
              </div>
              <div className="pt-1">
                <div className="font-semibold text-[#E31E24] mb-1">
                  Thời gian làm việc:
                </div>
                <ul className="space-y-1 text-slate-600 list-disc list-inside">
                  <li>{hoursWeekday}</li>
                  <li>{hoursSunday}</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 3: Danh mục & Chính sách */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase text-slate-900 mb-3.5">
              Danh mục chính
            </h3>
            <ul className="space-y-2 text-[13px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'pc')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Sửa chữa &amp; Mua bán Máy tính PC
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'laptop')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Sửa chữa &amp; Mua bán Laptop
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'printer')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Sửa chữa &amp; Nạp mực Máy in
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'camera')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Lắp đặt Camera An Ninh
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'solar')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Điện Năng Lượng Mặt Trời
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'gps')}
                  className="hover:text-[#E31E24] transition-colors"
                >
                  Định Vị Xe Máy GPS 4G
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWarranty}
                  className="font-medium text-[#E31E24] hover:underline"
                >
                  Tra cứu bảo hành &amp; phiếu hẹn
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="font-semibold text-slate-800 hover:text-[#E31E24] transition-colors"
                >
                  Trang Quản Trị cửa hàng
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Kết nối */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase text-slate-900 mb-3.5">
              Kết nối {storeName}
            </h3>

            <div className="flex items-center gap-2.5 mb-4">
              <a
                href={storeFbHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Trang Facebook Vi Tính Trần Trọng"
                className="w-9 h-9 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center font-display font-extrabold text-sm hover:opacity-90 transition-opacity"
              >
                f
              </a>
              <a
                href={BUSINESS_INFO.zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Liên hệ Zalo"
                className="w-9 h-9 rounded-full bg-[#0068FF] text-white inline-flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={storeHotlineHref}
                aria-label={`Gọi ${storeHotline}`}
                className="w-9 h-9 rounded-full bg-[#16A34A] text-white inline-flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={storeMapsHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chỉ đường Google Maps"
                className="w-9 h-9 rounded-full bg-[#E31E24] text-white inline-flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
              <div className="font-semibold text-slate-900">
                Facebook: {storeFbLabel}
              </div>
              <a
                href={storeFbHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0077ED] hover:underline inline-flex items-center gap-1 mt-1"
              >
                <span>Theo dõi cập nhật mới</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 text-center text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700">
            Bản quyền 2026 – © {storeName} ({storeFbLabel})
          </p>
          <p>
            Địa chỉ: {storeAddress} · Điện thoại:{' '}
            <a
              href={storeHotlineHref}
              className="text-slate-700 font-semibold hover:text-[#E31E24] tabular-nums"
            >
              {storeHotline}
            </a>{' '}
            · Email: {storeEmail}
          </p>
        </div>
      </div>
    </footer>
  );
}
