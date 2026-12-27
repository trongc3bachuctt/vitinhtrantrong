import { useState, type FormEvent } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import {
  BUSINESS_INFO,
  formatVnd,
  type CatalogItem,
} from '../data/storeData';

export interface CartEntry {
  product: CatalogItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderError, setOrderError] = useState('');
  const [orderCode, setOrderCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + (entry.product.price ?? 0) * entry.quantity,
    0
  );

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    setOrderError('');

    const cleanPhone = phone.replace(/[\s.-]/g, '');
    if (name.trim().length < 2) {
      setOrderError('Vui lòng nhập họ tên người đặt.');
      return;
    }
    if (!/^0\d{9,10}$/.test(cleanPhone)) {
      setOrderError('Số điện thoại không hợp lệ (10–11 số, bắt đầu bằng 0).');
      return;
    }

    const code = `DH-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderCode(code);
    onClearCart();
    setName('');
    setPhone('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng & báo giá"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-14 px-5 bg-[#E31E24] text-white flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold">
            Giỏ hàng &amp; yêu cầu báo giá
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {orderCode ? (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">
                    Đã gửi đơn yêu cầu #{orderCode}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    Vi Tính Trần Trọng sẽ gọi xác nhận giá, tình trạng hàng và
                    hẹn giao / lắp đặt tận nơi qua số{' '}
                    <span className="font-bold tabular-nums">
                      {BUSINESS_INFO.hotlineDisplay}
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderCode(null);
                      onClose();
                    }}
                    className="mt-4 h-9 px-4 text-xs font-semibold text-white bg-[#E31E24] hover:bg-[#C4161C] rounded-md"
                  >
                    Tiếp tục xem trang
                  </button>
                </div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-600">
                Chưa có sản phẩm hoặc dịch vụ nào trong giỏ.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 h-9 px-5 text-sm font-semibold text-[#E31E24] bg-red-50 hover:bg-red-100 rounded-md"
              >
                Chọn dịch vụ / thiết bị
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-4 flex gap-3.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 leading-snug">
                      {product.title}
                    </div>
                    <div className="mt-1 text-xs text-[#16A34A] font-medium">
                      Bảo hành {product.warranty}
                    </div>
                    <div className="mt-1.5 font-bold text-sm text-[#E31E24] tabular-nums">
                      {product.price !== null
                        ? formatVnd(product.price * quantity)
                        : product.priceDisplay || 'Liên hệ'}
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between shrink-0">
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Xóa ${product.title}`}
                      className="p-1.5 text-slate-400 hover:text-[#E31E24]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="inline-flex items-center border border-slate-200 rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="Giảm số lượng"
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-700 hover:bg-slate-100"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="Tăng số lượng"
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-700 hover:bg-slate-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !orderCode && (
          <form
            onSubmit={handleCheckout}
            className="border-t border-slate-200 p-5 bg-[#F5F6F8] space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Tạm tính (tham khảo)</span>
              <span className="font-display text-lg font-extrabold text-[#E31E24] tabular-nums">
                {formatVnd(subtotal)}
              </span>
            </div>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Họ tên người nhận / cần tư vấn"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#E31E24]"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại liên hệ"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#E31E24] tabular-nums"
            />

            {orderError && (
              <p className="text-xs font-medium text-red-700">{orderError}</p>
            )}

            <button
              type="submit"
              className="w-full h-11 text-sm font-bold text-white bg-gradient-to-r from-[#E31E24] to-[#F97316] hover:from-[#C4161C] hover:to-[#EA580C] rounded-md transition-colors"
            >
              Gửi yêu cầu đặt hàng / giữ máy
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
