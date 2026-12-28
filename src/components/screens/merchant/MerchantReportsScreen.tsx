import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  ReceiptText,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { HOURLY_ORDER_VOLUME } from '../../../data/mockData';
import { MerchantHeader } from './MerchantHeader';

type ReportPeriod = 'today' | 'week' | 'month' | 'custom';

export const MerchantReportsScreen: React.FC = () => {
  const { orders, showToast } = useApp();
  const [period, setPeriod] = useState<ReportPeriod>('today');
  const [selectedHour, setSelectedHour] = useState<string>('12:00');
  const [customStart, setCustomStart] = useState('2026-11-15');
  const [customEnd, setCustomEnd] = useState('2026-11-22');

  const livePaidOrders = useMemo(
    () => orders.filter((o) => o.paymentStatus === 'paid' && o.status !== 'cancelled'),
    [orders]
  );

  const reportStats = useMemo(() => {
    const liveRevenue = livePaidOrders.reduce((s, o) => s + o.total, 0);
    const walletLive = livePaidOrders
      .filter((o) => o.paymentMethod === 'wallet')
      .reduce((s, o) => s + o.total, 0);
    const promptPayLive = liveRevenue - walletLive;

    if (period === 'today') {
      const total = 4445 + liveRevenue;
      const goal = 5000;
      const walletTotal = 3315 + walletLive;
      const promptPayTotal = total - walletTotal;
      return {
        subtitleDate: 'พฤหัสบดีที่ 22 พ.ย. · ปิดยอดรอบบ่าย',
        total,
        goal,
        pctGoal: Math.min(100, Math.round((total / goal) * 100)),
        growth: '+18% เทียบเมื่อวาน',
        avgCook: '7.5 นาที/จาน',
        totalBills: 62 + livePaidOrders.length,
        successBills: 61 + livePaidOrders.length,
        cancelledBills: orders.filter((o) => o.status === 'cancelled').length + 1,
        queueSpeed: 'เร็วดีเยี่ยม',
        onTimePct: '100%',
        walletTotal,
        promptPayTotal,
        walletPct: Math.round((walletTotal / total) * 100),
        promptPayPct: 100 - Math.round((walletTotal / total) * 100),
        hourlyMultiplier: 1,
      };
    }

    if (period === 'week') {
      const total = 28900 + liveRevenue;
      const goal = 30000;
      const walletTotal = Math.round(total * 0.72);
      return {
        subtitleDate: 'สัปดาห์นี้ (7 วันล่าสุด)',
        total,
        goal,
        pctGoal: Math.min(100, Math.round((total / goal) * 100)),
        growth: '+12% เทียบสัปดาห์ก่อน',
        avgCook: '8.1 นาที/จาน',
        totalBills: 418 + livePaidOrders.length,
        successBills: 412 + livePaidOrders.length,
        cancelledBills: 6,
        queueSpeed: 'ดีมาก',
        onTimePct: '98%',
        walletTotal,
        promptPayTotal: total - walletTotal,
        walletPct: 72,
        promptPayPct: 28,
        hourlyMultiplier: 5.5,
      };
    }

    if (period === 'month') {
      const total = 118400 + liveRevenue;
      const goal = 120000;
      const walletTotal = Math.round(total * 0.74);
      return {
        subtitleDate: 'เดือนพฤศจิกายน 2569',
        total,
        goal,
        pctGoal: Math.min(100, Math.round((total / goal) * 100)),
        growth: '+21% เทียบเดือนก่อน',
        avgCook: '7.8 นาที/จาน',
        totalBills: 1742 + livePaidOrders.length,
        successBills: 1720 + livePaidOrders.length,
        cancelledBills: 22,
        queueSpeed: 'เร็วดีเยี่ยม',
        onTimePct: '99%',
        walletTotal,
        promptPayTotal: total - walletTotal,
        walletPct: 74,
        promptPayPct: 26,
        hourlyMultiplier: 22,
      };
    }

    // custom
    const total = 19400 + liveRevenue;
    const goal = 22000;
    const walletTotal = Math.round(total * 0.7);
    return {
      subtitleDate: `ช่วง ${customStart} ถึง ${customEnd}`,
      total,
      goal,
      pctGoal: Math.min(100, Math.round((total / goal) * 100)),
      growth: '+9% ช่วงเวลาที่เลือก',
      avgCook: '8.0 นาที/จาน',
      totalBills: 286 + livePaidOrders.length,
      successBills: 281 + livePaidOrders.length,
      cancelledBills: 5,
      queueSpeed: 'ดีมาก',
      onTimePct: '97%',
      walletTotal,
      promptPayTotal: total - walletTotal,
      walletPct: 70,
      promptPayPct: 30,
      hourlyMultiplier: 4,
    };
  }, [period, livePaidOrders, orders, customStart, customEnd]);

  const maxHourlyCount = Math.max(...HOURLY_ORDER_VOLUME.map((h) => h.count));

  return (
    <div className="space-y-4">
      <MerchantHeader subtitle="รายงานยอดขาย (Sales Report)" />

      {/* Title & Date Picker Button (IMG_3552) */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#24160E]">สรุปยอดประจำวัน</h2>
          <p className="text-xs text-[#786256]">{reportStats.subtitleDate}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPeriod('custom');
            showToast('เปิดโหมดเลือกช่วงวันที่กำหนดเอง', 'info');
          }}
          className="h-10 px-3.5 rounded-full bg-[#FEF3C7] text-[#9A3903] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>เลือกวัน</span>
        </button>
      </div>

      {/* Period Filter Tabs (IMG_3552) */}
      <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#FFF6EC] border border-[#F5E2D2]">
        {[
          { id: 'today', label: 'วันนี้' },
          { id: 'week', label: 'สัปดาห์นี้' },
          { id: 'month', label: 'เดือนนี้' },
          { id: 'custom', label: 'กำหนดเอง' },
        ].map((item) => {
          const active = period === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id as ReportPeriod)}
              className={`h-10 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                active ? 'bg-[#9A3903] text-white shadow-xs' : 'text-[#5C4A3F] hover:text-[#24160E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Custom Date Range Picker when 'custom' selected */}
      {period === 'custom' && (
        <div className="card-elevated p-3.5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#786256]">ตั้งแต่:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5D6CE] text-xs"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#786256]">ถึง:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5D6CE] text-xs"
            />
          </div>
        </div>
      )}

      {/* Burnt-Orange Net Sales Hero Card + 2 KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#C85008] to-[#8C3503] text-white p-5 sm:p-6 shadow-lg shadow-[#C85008]/20 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm text-white/85">ยอดขายสุทธิทั้งหมด</p>
              <p className="text-3xl sm:text-4xl font-bold tabular-nums mt-1">
                ฿{reportStats.total.toLocaleString()}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
              {reportStats.growth}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-white/90 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                เฉลี่ยปรุง: <strong>{reportStats.avgCook}</strong>
              </span>
              <span>
                เป้า ฿{reportStats.goal.toLocaleString()} ({reportStats.pctGoal}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FBBF77] transition-all duration-300"
                style={{ width: `${reportStats.pctGoal}%` }}
              />
            </div>
          </div>
        </section>

        {/* 2 Metric Cards */}
        <section className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="card-elevated p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-[#5C4A3F]">ออเดอร์ทั้งหมด</span>
              <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#9A3903] flex items-center justify-center shrink-0">
                <ReceiptText className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-bold text-[#24160E] tabular-nums">
                {reportStats.totalBills}{' '}
                <span className="text-sm font-normal text-[#786256]">บิล</span>
              </div>
              <p className="text-xs mt-1 tabular-nums">
                <span className="font-semibold text-[#C85008]">
                  สำเร็จ {reportStats.successBills}
                </span>{' '}
                ·{' '}
                <span className="text-red-600 font-semibold">
                  ยกเลิก {reportStats.cancelledBills}
                </span>
              </p>
            </div>
          </div>

          <div className="card-elevated p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-[#5C4A3F]">สถานะคิวเฉลี่ย</span>
              <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl sm:text-2xl font-bold text-[#24160E]">
                {reportStats.queueSpeed}
              </div>
              <p className="text-xs font-semibold text-[#0284C7] mt-1 tabular-nums">
                ทันพักเที่ยง {reportStats.onTimePct}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Payment Channels & Hourly Peak Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Payment Channel Breakdown (IMG_3552) */}
        <section className="lg:col-span-5 card-elevated p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-[#24160E] flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#9A3903]" />
              <span>ช่องทางรับเงินชำระ</span>
            </h3>
            <span className="text-xs font-semibold text-[#5C4A3F] tabular-nums">
              รวม ฿{reportStats.total.toLocaleString()}
            </span>
          </div>

          <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#F3E5DD]">
            <div
              className="h-full bg-[#0284C7]"
              style={{ width: `${reportStats.walletPct}%` }}
            />
            <div
              className="h-full bg-[#9A5833]"
              style={{ width: `${reportStats.promptPayPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#24160E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
                <span>Campus Wallet</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-[#24160E] mt-1 tabular-nums">
                ฿{reportStats.walletTotal.toLocaleString()}{' '}
                <span className="text-[#0284C7]">({reportStats.walletPct}%)</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#24160E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9A5833]" />
                <span>PromptPay QR</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-[#24160E] mt-1 tabular-nums">
                ฿{reportStats.promptPayTotal.toLocaleString()}{' '}
                <span className="text-[#9A3903]">({reportStats.promptPayPct}%)</span>
              </div>
            </div>
          </div>
        </section>

        {/* Peak Order Hours Bar Chart (IMG_3552) */}
        <section className="lg:col-span-7 card-elevated p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#24160E] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#C85008]" />
                <span>ช่วงเวลาออเดอร์หนาแน่น</span>
              </h3>
              <p className="text-xs text-[#786256] mt-0.5">
                ความถี่คำสั่งซื้อแยกตามชั่วโมงทำการ (แตะแท่งเพื่อดูรายละเอียด)
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FDE8E8] text-[#DC2626] text-xs font-bold shrink-0">
              พีคสุด 12:00
            </span>
          </div>

          <div className="rounded-2xl bg-[#FFF9F4] border border-[#F4E6DC] p-4">
            <div className="grid grid-cols-7 gap-2 items-end h-40">
              {HOURLY_ORDER_VOLUME.map((bar) => {
                const heightPct = Math.round((bar.count / maxHourlyCount) * 100);
                const scaledCount = Math.round(bar.count * reportStats.hourlyMultiplier);
                const isSelected = selectedHour === bar.hour;
                return (
                  <button
                    key={bar.hour}
                    type="button"
                    onClick={() => setSelectedHour(bar.hour)}
                    className="flex flex-col items-center justify-end h-full group cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-[#9A3903] mb-1 tabular-nums">
                      {scaledCount}
                    </span>
                    <div className="w-full max-w-[34px] h-28 flex items-end justify-center">
                      <div
                        className={`w-full rounded-t-xl transition-all ${
                          bar.isPeak
                            ? 'bg-[#C85008]'
                            : isSelected
                            ? 'bg-[#9A3903]'
                            : 'bg-[#F0B896] group-hover:bg-[#D97C4A]'
                        }`}
                        style={{ height: `${Math.max(14, heightPct)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-[#5C4A3F] mt-1.5 tabular-nums">
                      {bar.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-center text-[#786256] mt-3 tabular-nums">
              ช่วงเวลา <strong>{selectedHour} น.</strong> มีออเดอร์เฉลี่ย{' '}
              <strong className="text-[#C85008]">
                {Math.round(
                  (HOURLY_ORDER_VOLUME.find((h) => h.hour === selectedHour)?.count ?? 0) *
                    reportStats.hourlyMultiplier
                )}{' '}
                บิล
              </strong>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
