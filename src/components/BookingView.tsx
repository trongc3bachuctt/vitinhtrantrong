import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Zap,
  Smile,
  HeartHandshake,
} from 'lucide-react';
import {
  APPOINTMENT_SLOTS,
  BUSINESS_INFO,
  CATEGORY_LABELS,
  SITE_IMAGES,
  type ServiceCategoryId,
  type WarrantyRecord,
} from '../data/storeData';
import { SafeImage } from './SafeImage';

interface BookingViewProps {
  preselectedCategory: Exclude<ServiceCategoryId, 'all'>;
  preselectedNote: string;
  onCreateTicket: (ticket: WarrantyRecord) => void;
  onOpenWarranty: () => void;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function formatDateVi(d: Date): string {
  const dayNames = [
    'Chủ Nhật',
    'Thứ 2',
    'Thứ 3',
    'Thứ 4',
    'Thứ 5',
    'Thứ 6',
    'Thứ 7',
  ];
  return `${dayNames[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(
    d.getMonth() + 1
  ).padStart(2, '0')}/${d.getFullYear()}`;
}

export function BookingView({
  preselectedCategory,
  preselectedNote,
  onCreateTicket,
  onOpenWarranty,
}: BookingViewProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceCat, setServiceCat] =
    useState<Exclude<ServiceCategoryId, 'all'>>(preselectedCategory);
  const [mode, setMode] = useState<'store' | 'onsite'>('store');
  const [calMonth, setCalMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [selectedTime, setSelectedTime] = useState<string>('09:30');
  const [note, setNote] = useState(preselectedNote);
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<WarrantyRecord | null>(
    null
  );

  useEffect(() => {
    setServiceCat(preselectedCategory);
  }, [preselectedCategory]);

  useEffect(() => {
    if (preselectedNote) setNote(preselectedNote);
  }, [preselectedNote]);

  // Build calendar cells (Mon-Sun)
  const calendarCells = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [calMonth]);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = customerName.trim();
    const cleanPhone = phone.replace(/[\s.-]/g, '');

    if (cleanName.length < 2) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!/^0\d{9,10}$/.test(cleanPhone)) {
      setError('Vui lòng nhập số điện thoại hợp lệ (10–11 số, bắt đầu bằng 0).');
      return;
    }

    const code = `TT-${Math.floor(1000 + Math.random() * 9000)}`;
    const receivedDate = `${String(selectedDate.getDate()).padStart(2, '0')}/${String(
      selectedDate.getMonth() + 1
    ).padStart(2, '0')}/${selectedDate.getFullYear()}`;

    const ticket: WarrantyRecord = {
      code,
      customerName: cleanName,
      phone: cleanPhone,
      device: CATEGORY_LABELS[serviceCat],
      category: CATEGORY_LABELS[serviceCat],
      issue: note.trim() || `Đặt lịch ${CATEGORY_LABELS[serviceCat]}`,
      status: 'received',
      statusLabel: 'Đã tiếp nhận lịch hẹn',
      receivedDate,
      appointmentSlot: `${selectedTime} · ${receivedDate}`,
      warrantyUntil: 'Cập nhật sau nghiệm thu',
      note:
        mode === 'onsite'
          ? 'Dịch vụ tận nơi khu vực Ba Chúc & lân cận'
          : `Tại cửa hàng: ${BUSINESS_INFO.address}`,
      priceEstimate: 'Báo giá sau kiểm tra',
    };

    onCreateTicket(ticket);
    setSubmittedTicket(ticket);
    setCustomerName('');
    setPhone('');
    setNote('');
  };

  return (
    <div className="bg-[#F5F6F8]">
      {/* Exact iCare60 split-screen booking portal (6_805c7e59.png) */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-5 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-nav border border-slate-200 bg-white">
          {/* LEFT: Vibrant Red -> Orange Gradient Branding Panel */}
          <div className="lg:col-span-6 bg-gradient-to-br from-[#E31E24] via-[#EA3A18] to-[#F97316] text-white p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div>
              {/* Top pill logo + Hotline */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 bg-white text-[#E31E24] font-display font-extrabold text-lg pl-2 pr-4 py-1 rounded-xl shadow-sm">
                  <img
                    src={SITE_IMAGES.logo}
                    alt={`Logo ${BUSINESS_INFO.name}`}
                    className="w-8 h-8 rounded-full object-contain bg-white p-0.5 shrink-0"
                  />
                  <span>
                    Trần Trọng{' '}
                    <span className="text-[#F97316] italic">60</span>
                  </span>
                </span>

                <a
                  href={BUSINESS_INFO.hotlineHref}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-white/40 bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4" />
                  <span>{BUSINESS_INFO.hotlineDisplay}</span>
                </a>
              </div>

              <p className="mt-8 text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-100">
                Vấn đề của bạn, trách nhiệm và tận tâm của chúng tôi
              </p>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                Đặt lịch hẹn dịch vụ Vi Tính Trần Trọng
              </h1>

              <p className="mt-3 text-sm sm:text-[15px] text-white/95 leading-relaxed max-w-lg">
                Tiếp nhận sửa chữa máy tính PC, laptop, máy in, lắp đặt camera
                an ninh, điện năng lượng mặt trời và định vị xe máy GPS tại Ba
                Chúc, An Giang.
              </p>

              {/* 4 Commitment Badges */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 text-[12.5px] font-semibold">
                <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-lg px-3 py-2">
                  <HeartHandshake className="w-4 h-4 shrink-0" />
                  <span>Tận tâm như người nhà</span>
                </div>
                <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-lg px-3 py-2">
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>Nhanh gọn, đúng hẹn</span>
                </div>
                <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-lg px-3 py-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Báo giá trước khi làm</span>
                </div>
                <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-lg px-3 py-2">
                  <Smile className="w-4 h-4 shrink-0" />
                  <span>Bảo hành minh bạch</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-white/95">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{BUSINESS_INFO.hoursWeekday}</span>
                </span>
                <span>|</span>
                <span>{BUSINESS_INFO.hoursSunday}</span>
              </div>
            </div>

            {/* Technician Photo Showcase inside left panel */}
            <div className="mt-7 rounded-xl overflow-hidden border border-white/25 shadow-lg aspect-[16/9]">
              <SafeImage
                src={SITE_IMAGES.hero}
                alt="Kỹ thuật viên Vi Tính Trần Trọng hỗ trợ tận tâm tại Ba Chúc"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* RIGHT: Crisp White Interactive Calendar Booking Card */}
          <div className="lg:col-span-6 p-6 sm:p-9 bg-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                  Máy bạn đang gặp chuyện gì?
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                  Hỗ trợ gọi lại xác nhận nhanh qua số{' '}
                  <strong className="text-slate-800 tabular-nums">
                    {BUSINESS_INFO.hotlineDisplay}
                  </strong>
                </p>
              </div>
            </div>

            {submittedTicket ? (
              <div className="mt-6 p-6 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Đặt lịch hẹn thành công!
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      Mã phiếu theo dõi của bạn:{' '}
                      <strong className="font-mono text-[#E31E24]">
                        {submittedTicket.code}
                      </strong>
                      <br />
                      Lịch hẹn:{' '}
                      <strong className="tabular-nums">
                        {submittedTicket.appointmentSlot}
                      </strong>
                      <br />
                      Hạng mục: <strong>{submittedTicket.device}</strong>
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={onOpenWarranty}
                        className="h-10 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold"
                      >
                        Tra cứu phiếu hẹn
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmittedTicket(null)}
                        className="h-10 px-4 rounded-md bg-white border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
                      >
                        Đặt lịch khác
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {/* Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="bk-name"
                      className="block text-[13px] font-semibold text-slate-800 mb-1"
                    >
                      Họ và tên <span className="text-[#E31E24]">*</span>
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bk-phone"
                      className="block text-[13px] font-semibold text-slate-800 mb-1"
                    >
                      Số điện thoại <span className="text-[#E31E24]">*</span>
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0937 xxx xxx"
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#E31E24] tabular-nums"
                    />
                  </div>
                </div>

                {/* Service select */}
                <div>
                  <label
                    htmlFor="bk-service"
                    className="block text-[13px] font-semibold text-slate-800 mb-1"
                  >
                    Dịch vụ <span className="text-[#E31E24]">*</span>
                  </label>
                  <select
                    id="bk-service"
                    value={serviceCat}
                    onChange={(e) =>
                      setServiceCat(
                        e.target.value as Exclude<ServiceCategoryId, 'all'>
                      )
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#E31E24]"
                  >
                    <option value="laptop">Sửa chữa &amp; Mua bán Laptop</option>
                    <option value="pc">Sửa chữa &amp; Lắp ráp Máy tính PC</option>
                    <option value="printer">Sửa chữa &amp; Nạp mực Máy in</option>
                    <option value="camera">Lắp đặt Camera An Ninh</option>
                    <option value="solar">Điện Năng Lượng Mặt Trời</option>
                    <option value="gps">Định Vị Xe Máy GPS 4G</option>
                  </select>
                </div>

                {/* Mode selector */}
                <div>
                  <span className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                    Hình thức phục vụ <span className="text-[#E31E24]">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMode('store')}
                      className={`h-10 rounded-lg text-[13px] font-bold transition-all ${
                        mode === 'store'
                          ? 'bg-gradient-to-r from-[#E31E24] to-[#F97316] text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-700 hover:border-[#E31E24]'
                      }`}
                    >
                      Cửa hàng Ba Chúc
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('onsite')}
                      className={`h-10 rounded-lg text-[13px] font-bold transition-all ${
                        mode === 'onsite'
                          ? 'bg-gradient-to-r from-[#E31E24] to-[#F97316] text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-700 hover:border-[#E31E24]'
                      }`}
                    >
                      Dịch vụ tận nơi
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
                      <span>{BUSINESS_INFO.address}</span>
                    </span>
                    <a
                      href={BUSINESS_INFO.googleMapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#F97316] hover:underline whitespace-nowrap"
                    >
                      Xem bản đồ &gt;
                    </a>
                  </div>
                </div>

                {/* Interactive Calendar + Time Picker matching 6_805c7e59.png */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-[13px] font-semibold text-slate-800">
                      Thời gian hẹn <span className="text-[#E31E24]">*</span>
                    </span>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      {selectedTime} · {formatDateVi(selectedDate)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 border border-slate-200 rounded-xl overflow-hidden bg-white">
                    {/* Calendar */}
                    <div className="sm:col-span-7 p-3 border-b sm:border-b-0 sm:border-r border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCalMonth(
                              new Date(
                                calMonth.getFullYear(),
                                calMonth.getMonth() - 1,
                                1
                              )
                            )
                          }
                          aria-label="Tháng trước"
                          className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-[13px] font-bold text-slate-800">
                          Tháng {calMonth.getMonth() + 1}/{calMonth.getFullYear()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCalMonth(
                              new Date(
                                calMonth.getFullYear(),
                                calMonth.getMonth() + 1,
                                1
                              )
                            )
                          }
                          aria-label="Tháng sau"
                          className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-semibold text-slate-500 mb-1">
                        {WEEKDAYS.map((w, i) => (
                          <span
                            key={w}
                            className={i === 6 ? 'text-[#E31E24]' : ''}
                          >
                            {w}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-0.5 text-center text-[12px]">
                        {calendarCells.map((cell, idx) => {
                          if (!cell) return <span key={`empty-${idx}`} />;
                          const isPast = cell < today;
                          const isSelected = isSameDay(cell, selectedDate);
                          const isToday = isSameDay(cell, today);

                          return (
                            <button
                              key={cell.toISOString()}
                              type="button"
                              disabled={isPast}
                              onClick={() => setSelectedDate(cell)}
                              className={`h-7 w-full rounded font-medium tabular-nums transition-colors ${
                                isSelected
                                  ? 'bg-[#E31E24] text-white font-bold'
                                  : isToday
                                  ? 'border border-[#F97316] text-[#E31E24] font-bold'
                                  : isPast
                                  ? 'text-slate-300 cursor-not-allowed'
                                  : 'text-slate-700 hover:bg-red-50'
                              }`}
                            >
                              {cell.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time slots */}
                    <div className="sm:col-span-5 p-3">
                      <div className="text-[12px] font-bold text-slate-800 mb-2">
                        Chọn giờ
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {APPOINTMENT_SLOTS.map((slot) => {
                          const active = selectedTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTime(slot)}
                              className={`h-8 rounded-md text-[12.5px] font-semibold border transition-colors tabular-nums ${
                                active
                                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#E31E24]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label
                    htmlFor="bk-note"
                    className="block text-[13px] font-semibold text-slate-800 mb-1"
                  >
                    Ghi chú
                  </label>
                  <textarea
                    id="bk-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Dòng máy, tình trạng lỗi hoặc yêu cầu khảo sát camera, NLMT, định vị..."
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#E31E24] resize-y"
                  />
                </div>

                {error && (
                  <p className="text-[13px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-12 rounded-lg bg-gradient-to-r from-[#E31E24] to-[#F97316] hover:from-[#C4161C] hover:to-[#EA580C] text-white font-display font-extrabold text-sm tracking-wide uppercase shadow-sm transition-all"
                >
                  Đặt lịch, yên tâm ngay
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Location Map + Facebook Vi Tính Ba Chúc Strip */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Thông tin cửa hàng Vi Tính Trần Trọng
              </h2>
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <div>
                  <span className="text-slate-500 block text-xs">Địa chỉ</span>
                  <strong className="text-slate-900">{BUSINESS_INFO.address}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs">
                    Điện thoại / Zalo
                  </span>
                  <a
                    href={BUSINESS_INFO.hotlineHref}
                    className="font-bold text-[#E31E24] text-base tabular-nums hover:underline"
                  >
                    {BUSINESS_INFO.hotlineDisplay}
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs">
                    Trang Facebook
                  </span>
                  <a
                    href={BUSINESS_INFO.facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0077ED] hover:underline"
                  >
                    <span>{BUSINESS_INFO.facebookLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={BUSINESS_INFO.googleMapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Chỉ đường Google Maps</span>
              </a>
              <a
                href={BUSINESS_INFO.facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#0077ED] hover:bg-[#0062C4] text-white text-xs font-semibold"
              >
                <span>Mở Facebook Vi Tính Trần Trọng</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[260px]">
            <iframe
              title="Bản đồ Vi Tính Trần Trọng - Ba Chúc, An Giang"
              src={BUSINESS_INFO.googleMapsEmbedUrl}
              className="w-full h-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
