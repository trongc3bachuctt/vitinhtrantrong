import { ShoppingCart, MessageCircle, Phone, ArrowUp, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../data/storeData';

interface FloatingWidgetsProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function FloatingWidgets({ cartCount, onOpenCart }: FloatingWidgetsProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-4 right-3 sm:right-4 z-30 flex flex-col items-center gap-2">
      {/* Cart button */}
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={`Mở giỏ hàng (${cartCount})`}
        className="relative w-10 h-10 rounded-full bg-[#0077ED] hover:bg-[#0062C4] text-white shadow-md inline-flex items-center justify-center transition-transform hover:scale-105"
      >
        <ShoppingCart className="w-4 h-4" />
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E31E24] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
          {cartCount}
        </span>
      </button>

      {/* Facebook Vi Tính Trần Trọng */}
      <a
        href={BUSINESS_INFO.facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        title={`Facebook: ${BUSINESS_INFO.facebookLabel}`}
        aria-label="Mở Facebook Vi Tính Trần Trọng"
        className="w-10 h-10 rounded-full bg-[#1877F2] hover:opacity-90 text-white shadow-md inline-flex items-center justify-center font-display font-extrabold text-sm transition-transform hover:scale-105"
      >
        f
      </a>

      {/* Zalo */}
      <a
        href={BUSINESS_INFO.zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Nhắn Zalo"
        aria-label="Nhắn tin Zalo Vi Tính Trần Trọng"
        className="w-10 h-10 rounded-full bg-[#0068FF] hover:opacity-90 text-white shadow-md inline-flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-4 h-4" />
      </a>

      {/* Google Maps */}
      <a
        href={BUSINESS_INFO.googleMapsHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Chỉ đường Google Maps"
        aria-label="Mở Google Maps cửa hàng"
        className="hidden sm:inline-flex w-10 h-10 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white shadow-md items-center justify-center transition-transform hover:scale-105"
      >
        <MapPin className="w-4 h-4" />
      </a>

      {/* Call phone green */}
      <a
        href={BUSINESS_INFO.hotlineHref}
        title={`Gọi ngay ${BUSINESS_INFO.hotlineDisplay}`}
        aria-label={`Gọi ngay ${BUSINESS_INFO.hotlineDisplay}`}
        className="w-10 h-10 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-md inline-flex items-center justify-center transition-transform hover:scale-105"
      >
        <Phone className="w-4 h-4" />
      </a>

      {/* Scroll to top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Lên đầu trang"
        className="hidden sm:inline-flex w-9 h-9 rounded-md bg-slate-300/90 hover:bg-slate-400 text-white shadow-xs items-center justify-center transition-colors"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
}
