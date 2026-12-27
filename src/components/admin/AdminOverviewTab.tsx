import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Wrench,
  CloudUpload,
} from 'lucide-react';
import { formatVnd } from '../../data/storeData';
import type {
  RepairJobExtended,
  TransactionRecord,
} from '../../lib/storeService';

interface AdminOverviewTabProps {
  jobs: RepairJobExtended[];
  transactions: TransactionRecord[];
  catalogCount: number;
  isCatalogSeeded: boolean;
  seeding: boolean;
  onSeedCloud: () => void;
  onJumpTab: (tab: 'catalog' | 'content' | 'jobs' | 'finance') => void;
}

export function AdminOverviewTab({
  jobs,
  transactions,
  catalogCount,
  isCatalogSeeded,
  seeding,
  onSeedCloud,
  onJumpTab,
}: AdminOverviewTabProps) {
  const { totalIncome, totalExpense, netProfit, activeJobs, chartData } =
    useMemo(() => {
      let inc = 0;
      let exp = 0;
      const byMonth = new Map<string, { month: string; thu: number; chi: number }>();

      for (const tx of transactions) {
        if (tx.type === 'income') inc += tx.amount;
        else exp += tx.amount;

        const ym = tx.date ? tx.date.slice(0, 7) : 'Khác';
        const label = ym.includes('-') ? `T${ym.split('-')[1]}/${ym.split('-')[0].slice(2)}` : ym;
        const curr = byMonth.get(ym) ?? { month: label, thu: 0, chi: 0 };
        if (tx.type === 'income') curr.thu += tx.amount;
        else curr.chi += tx.amount;
        byMonth.set(ym, curr);
      }

      const active = jobs.filter(
        (j) =>
          j.status === 'received' ||
          j.status === 'diagnosing' ||
          j.status === 'repairing'
      ).length;

      const sortedMonths = Array.from(byMonth.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([, v]) => v);

      return {
        totalIncome: inc,
        totalExpense: exp,
        netProfit: inc - exp,
        activeJobs: active,
        chartData: sortedMonths,
      };
    }, [jobs, transactions]);

  return (
    <div className="space-y-6">
      {!isCatalogSeeded && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Chưa khởi tạo dữ liệu sản phẩm &amp; bài viết trên cơ sở dữ liệu đám mây
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Bấm nút bên cạnh một lần để lưu toàn bộ sản phẩm, bài viết và
              thông tin cửa hàng mặc định vào Firebase Firestore để dễ dàng chỉnh sửa lâu dài.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeedCloud}
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{seeding ? 'Đang đồng bộ...' : 'Đồng bộ dữ liệu lên Cloud'}</span>
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tổng thu</span>
            <ArrowDownLeft className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-[#16A34A] tabular-nums">
            {formatVnd(totalIncome)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {transactions.filter((t) => t.type === 'income').length} phiếu thu
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tổng chi</span>
            <ArrowUpRight className="w-4 h-4 text-[#E31E24]" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-[#E31E24] tabular-nums">
            {formatVnd(totalExpense)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {transactions.filter((t) => t.type === 'expense').length} phiếu chi
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lợi nhuận ròng</span>
            <Wallet className="w-4 h-4 text-slate-700" />
          </div>
          <div
            className={`mt-2 font-display text-xl font-extrabold tabular-nums ${
              netProfit >= 0 ? 'text-slate-900' : 'text-[#E31E24]'
            }`}
          >
            {formatVnd(netProfit)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Thu trừ Chi</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Công việc đang xử lý</span>
            <Wrench className="w-4 h-4 text-[#F97316]" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-slate-900 tabular-nums">
            {activeJobs}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            Tổng {jobs.length} phiếu · {catalogCount} sản phẩm/DV
          </div>
        </div>
      </div>

      {/* Chart + Recent jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Biểu đồ Thu – Chi theo tháng
            </h3>
            <button
              type="button"
              onClick={() => onJumpTab('finance')}
              className="text-xs font-semibold text-[#E31E24] hover:underline"
            >
              Mở sổ thu chi
            </button>
          </div>

          {chartData.length === 0 ? (
            <div className="h-[240px] flex flex-col items-center justify-center text-center text-sm text-slate-500 bg-[#F8F9FB] rounded-lg border border-dashed border-slate-200 px-4">
              <p>Chưa có dữ liệu thu – chi.</p>
              <button
                type="button"
                onClick={() => onJumpTab('finance')}
                className="mt-3 h-8 px-4 rounded-md bg-[#E31E24] text-white text-xs font-semibold"
              >
                Thêm phiếu thu/chi đầu tiên
              </button>
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value: unknown) => formatVnd(Number(value) || 0)}
                  />
                  <Bar dataKey="thu" name="Thu" fill="#16A34A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="chi" name="Chi" fill="#E31E24" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Phiếu sửa chữa gần đây
            </h3>
            <button
              type="button"
              onClick={() => onJumpTab('jobs')}
              className="text-xs font-semibold text-[#E31E24] hover:underline"
            >
              Xem tất cả
            </button>
          </div>

          {jobs.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-8">
              Chưa có phiếu sửa chữa nào.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {jobs.slice(0, 5).map((job) => (
                <div
                  key={job.code}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      <span className="font-mono text-[#E31E24] mr-1.5">
                        {job.code}
                      </span>
                      {job.device}
                    </div>
                    <div className="text-slate-500 truncate mt-0.5">
                      {job.customerName} · {job.phone}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {job.statusLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
