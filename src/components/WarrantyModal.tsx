import { useState, type FormEvent } from 'react';
import { X, Search, CheckCircle2, Wrench, Clock, FileText } from 'lucide-react';
import type { WarrantyRecord } from '../data/storeData';

interface WarrantyModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: WarrantyRecord[];
}

export function WarrantyModal({ isOpen, onClose, records }: WarrantyModalProps) {
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? records.filter(
        (r) =>
          r.code.toLowerCase().includes(q) ||
          r.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
          r.customerName.toLowerCase().includes(q)
      )
    : records.slice(0, 3);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const renderStatusIcon = (status: WarrantyRecord['status']) => {
    if (status === 'completed') {
      return <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />;
    }
    if (status === 'repairing') {
      return <Wrench className="w-4 h-4 text-[#E31E24] shrink-0" />;
    }
    if (status === 'diagnosing') {
      return <Clock className="w-4 h-4 text-[#F97316] shrink-0" />;
    }
    if (status === 'cancelled') {
      return <X className="w-4 h-4 text-red-600 shrink-0" />;
    }
    return <FileText className="w-4 h-4 text-slate-500 shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu bảo hành và phiếu hẹn"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-gradient-to-r from-[#E31E24] to-[#F97316] text-white flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold">
              Tra cứu bảo hành &amp; phiếu hẹn sửa chữa
            </h2>
            <p className="text-xs text-white/90">
              Nhập mã phiếu (VD: TT-2026-01) hoặc số điện thoại
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tra cứu"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 bg-[#F8F9FB]">
          <form onSubmit={handleSubmit} className="flex gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Nhập mã phiếu hoặc số điện thoại..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#E31E24]"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold whitespace-nowrap shrink-0"
            >
              Tra cứu
            </button>
          </form>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {submitted && matches.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-600 bg-[#F8F9FB] rounded-lg border border-slate-200">
              Không tìm thấy hồ sơ khớp với &ldquo;{query}&rdquo;. Vui lòng kiểm
              tra lại mã phiếu hoặc gọi <strong>0937.86.95.86</strong>.
            </div>
          ) : (
            matches.map((rec) => (
              <div
                key={rec.code}
                className="border border-slate-200 rounded-xl p-4 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="text-sm font-bold text-slate-900">
                    <span className="font-mono text-[#E31E24] mr-2">
                      {rec.code}
                    </span>
                    {rec.device}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    {renderStatusIcon(rec.status)}
                    <span>{rec.statusLabel}</span>
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 block">Khách hàng</span>
                    <span className="font-semibold text-slate-900">
                      {rec.customerName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">
                      {rec.appointmentSlot ? 'Lịch hẹn' : 'Ngày tiếp nhận'}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {rec.appointmentSlot || rec.receivedDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Bảo hành đến</span>
                    <span className="font-semibold text-[#16A34A] tabular-nums">
                      {rec.warrantyUntil}
                    </span>
                  </div>
                </div>

                <p className="mt-2.5 text-xs text-slate-600">
                  {rec.issue} — {rec.note}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
