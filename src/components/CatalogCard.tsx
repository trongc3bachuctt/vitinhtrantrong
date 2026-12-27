import { Clock, ShieldCheck } from 'lucide-react';
import { formatVnd, type CatalogItem } from '../data/storeData';
import { SafeImage } from './SafeImage';

interface CatalogCardProps {
  item: CatalogItem;
  showContactButton?: boolean;
  onAction: (item: CatalogItem) => void;
}

export function CatalogCard({
  item,
  showContactButton = false,
  onAction,
}: CatalogCardProps) {
  return (
    <article className="group flex flex-col bg-white border border-slate-200/90 hover:border-[#E31E24]/50 rounded-xl p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card h-full">
      {/* Image Container */}
      <button
        type="button"
        onClick={() => onAction(item)}
        className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#F8F9FB] mb-3 block focus-visible:outline-2 focus-visible:outline-[#E31E24]"
      >
        <SafeImage
          src={item.image}
          alt={item.imageAlt}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          fallbackTitle={item.title}
        />
      </button>

      {/* Title */}
      <h3 className="text-[13.5px] font-semibold text-slate-800 leading-snug line-clamp-2 min-h-[2.45rem] flex items-center justify-center px-1">
        <button
          type="button"
          onClick={() => onAction(item)}
          className="hover:text-[#E31E24] transition-colors"
        >
          {item.title}
        </button>
      </h3>

      {/* Bold Red Price */}
      <div className="mt-2 font-display text-[15px] font-bold text-[#E31E24] tabular-nums">
        {item.price !== null ? formatVnd(item.price) : item.priceDisplay || 'Liên hệ'}
      </div>

      {/* Time (Red) & Warranty (Green) inline row */}
      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium">
        <span className="inline-flex items-center gap-1 text-[#E31E24]">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{item.duration}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[#16A34A]">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{item.warranty}</span>
        </span>
      </div>

      {showContactButton && (
        <button
          type="button"
          onClick={() => onAction(item)}
          className="mt-3 w-full h-8 rounded-md bg-slate-100 hover:bg-[#E31E24] text-slate-700 hover:text-white text-[12.5px] font-semibold transition-colors"
        >
          {item.itemType === 'product' ? 'Chọn mua' : 'Đặt lịch'}
        </button>
      )}
    </article>
  );
}
