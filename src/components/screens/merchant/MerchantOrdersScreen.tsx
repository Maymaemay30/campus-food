import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Hourglass,
  MessageSquare,
  Phone,
  Search,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { OrderStatus } from '../../../types';
import { MerchantHeader } from './MerchantHeader';

export const MerchantOrdersScreen: React.FC = () => {
  const {
    orders,
    advanceOrderStatus,
    batchAcceptNewOrders,
    resolveExtension,
    setActiveMerchantTab,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'new' | 'cooking' | 'ready'>('cooking');
  const [searchQ, setSearchQ] = useState('');

  const stallOrders = useMemo(
    () => orders.filter((o) => o.stallId === 'stall-a04' || o.stallId),
    [orders]
  );

  const counts = useMemo(
    () => ({
      new: stallOrders.filter((o) => o.status === 'new').length,
      cooking: stallOrders.filter((o) => o.status === 'cooking').length,
      ready: stallOrders.filter((o) => o.status === 'ready').length,
      completed: stallOrders.filter((o) => o.status === 'completed').length,
    }),
    [stallOrders]
  );

  const visibleOrders = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return stallOrders.filter((o) => {
      if (o.status !== tab) return false;
      if (!q) return true;
      return (
        o.queueNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    });
  }, [stallOrders, tab, searchQ]);

  const todaySales = useMemo(() => {
    const baseCompleted = 3100;
    const liveTotal = stallOrders
      .filter((o) => o.status !== 'cancelled' && o.status !== 'pending_payment')
      .reduce((sum, o) => sum + o.total, 0);
    return baseCompleted + liveTotal;
  }, [stallOrders]);

  const extensionAlertCount = useMemo(
    () =>
      stallOrders.filter(
        (o) =>
          (o.status === 'new' || o.status === 'cooking') &&
          (o.nearTimeout || o.extensionRequest?.status === 'pending')
      ).length,
    [stallOrders]
  );

  const statusTabs: { id: 'new' | 'cooking' | 'ready'; label: string; count: number; icon?: React.ElementType }[] = [
    { id: 'new', label: 'คิวใหม่', count: counts.new },
    { id: 'cooking', label: 'กำลังปรุง', count: counts.cooking, icon: Flame },
    { id: 'ready', label: 'พร้อมรับ', count: counts.ready },
  ];

  const nextActionLabel: Record<'new' | 'cooking' | 'ready', { text: string; next: OrderStatus }> = {
    new: { text: 'รับออเดอร์และเริ่มปรุง', next: 'cooking' },
    cooking: { text: 'ปรุงเสร็จแล้ว (แจ้งพร้อมรับ)', next: 'ready' },
    ready: { text: 'ส่งมอบอาหารสำเร็จ', next: 'completed' },
  };

  return (
    <div className="space-y-4">
      <MerchantHeader subtitle="ออเดอร์สด (Live Orders)" />

      {/* 3-Column KPI Strip (IMG_3548) */}
      <section className="card-elevated p-4 grid grid-cols-3 divide-x divide-[#F3E5DD]">
        <div className="text-center px-2">
          <p className="text-[11px] sm:text-xs text-[#786256]">ยอดขายวันนี้</p>
          <p className="text-lg sm:text-2xl font-bold text-[#9A3903] tabular-nums mt-0.5">
            {todaySales.toLocaleString()} ฿
          </p>
          <p className="text-[11px] text-[#786256] mt-0.5 tabular-nums">
            {42 + stallOrders.length} ออเดอร์
          </p>
        </div>

        <div className="text-center px-2">
          <p className="text-[11px] sm:text-xs text-[#786256]">เวลาเฉลี่ยปรุง</p>
          <p className="text-lg sm:text-2xl font-bold text-[#9A3903] flex items-center justify-center gap-1 mt-0.5 tabular-nums">
            <Clock className="w-4 h-4 hidden sm:inline" />
            <span>~10 นาที</span>
          </p>
          <p className="text-[11px] font-semibold text-[#C85008] mt-0.5">ตามเป้าหมาย</p>
        </div>

        <div className="text-center px-2">
          <p className="text-[11px] sm:text-xs text-[#786256]">คิวรอ / พร้อมรับ</p>
          <p className="text-lg sm:text-2xl font-bold text-[#059669] tabular-nums mt-0.5">
            {counts.new + counts.cooking} / {counts.ready}
          </p>
          <p className="text-[11px] font-medium text-[#059669] mt-0.5 tabular-nums">
            รอปรุง {counts.new + counts.cooking} · พร้อมรับ {counts.ready}
          </p>
        </div>
      </section>

      {/* Status Filter Pills (IMG_3548) */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {statusTabs.map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] px-3 py-2 rounded-full flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#C85008] text-white shadow-sm'
                  : 'bg-white text-[#24160E] border border-[#EFE0D7] hover:border-[#C85008]'
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="whitespace-nowrap">{item.label}</span>
              <span
                className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-xs flex items-center justify-center tabular-nums ${
                  active
                    ? 'bg-white/25 text-white'
                    : item.id === 'ready'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-[#FCEEE8] text-[#9A3903]'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </section>

      {/* Near-Timeout / Extension Warning Banner (IMG_3548) */}
      {extensionAlertCount > 0 && (
        <div className="rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] p-3.5 sm:p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#78350F] leading-relaxed">
            <strong className="font-bold">ระบบตรวจพบออเดอร์ใกล้เกินเวลา:</strong> มี{' '}
            {extensionAlertCount} รายการที่ลูกค้าขอขยายเวลารับอาหาร กรุณาติดตามหรือประสานงานผ่านช่องทางแชท/โทร
          </p>
        </div>
      )}

      {/* Search & Batch Accept Toolbar for High Order Volume */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#8B766A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="ค้นหาเลขคิว (เช่น #A-042) หรือชื่อลูกค้า..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#EFE0D7] text-xs sm:text-sm focus:outline-none focus:border-[#C85008]"
          />
        </div>
        {tab === 'new' && counts.new > 1 && (
          <button
            type="button"
            onClick={batchAcceptNewOrders}
            className="h-10 px-4 rounded-xl bg-[#9A3903] hover:bg-[#7D2E03] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>รับคิวใหม่ทั้งหมด ({counts.new})</span>
          </button>
        )}
      </div>

      {/* Order Cards List */}
      {visibleOrders.length === 0 ? (
        <div className="card-elevated p-8 text-center">
          <ChefHat className="w-10 h-10 text-[#C85008] mx-auto mb-2 opacity-75" />
          <p className="text-sm font-bold text-[#24160E]">
            ยังไม่มีรายการในหมวด &ldquo;{statusTabs.find((t) => t.id === tab)?.label}&rdquo;
          </p>
          <p className="text-xs text-[#786256] mt-1">
            เมื่อลูกค้าสั่งอาหารและชำระเงินเข้ามา คิวจะแสดงที่นี่ทันที
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleOrders.map((order) => (
            <article key={order.id} className="card-elevated p-4 sm:p-5 space-y-4">
              {/* Top Row: Queue Badge, Customer Info, Payment Status */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="px-3.5 py-2 rounded-2xl bg-[#C85008] text-white text-center shrink-0 shadow-xs">
                    <div className="text-[10px] font-semibold tracking-wider opacity-85">QUEUE</div>
                    <div className="text-base sm:text-lg font-bold font-mono tabular-nums">
                      {order.queueNumber}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#24160E] leading-snug">
                      {order.customerName}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-bold">
                        {order.customerRoleLabel}
                      </span>
                      <a
                        href={`tel:${order.customerPhone}`}
                        onClick={(e) => {
                          e.preventDefault();
                          showToast(`โทรหา ${order.customerName} (${order.customerPhone})`, 'info');
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#5C4A3F] hover:text-[#C85008] tabular-nums"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{order.customerPhone}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    <Check className="w-3 h-3 stroke-[3]" />
                    ชำระแล้ว 100%
                  </span>
                  <div className="text-[11px] text-[#786256] mt-1">
                    {order.paymentMethod === 'wallet'
                      ? 'Campus Wallet / ตัดเงินทันที'
                      : 'PromptPay QR / ยืนยันแล้ว'}
                  </div>
                </div>
              </div>

              {/* Food Line Items */}
              <div className="pt-3 border-t border-[#F4E6DE] space-y-2.5">
                {order.items.map((item, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="px-2 py-0.5 rounded-lg bg-[#FCEEE8] text-[#C85008] text-xs font-bold tabular-nums shrink-0">
                          {item.quantity}x
                        </span>
                        <span className="text-sm sm:text-base font-bold text-[#24160E] leading-snug">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-sm sm:text-base font-bold text-[#24160E] tabular-nums shrink-0">
                        {(item.unitPrice * item.quantity).toFixed(2)} ฿
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pl-8">
                      {item.optionsSummary.map((opt, i) => (
                        <span
                          key={i}
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                            opt.includes('ใส่กล่อง')
                              ? 'bg-[#FEF3C7] text-[#9A3903]'
                              : opt.includes('ไข่')
                              ? 'bg-[#FFF3E0] text-[#B45309]'
                              : 'bg-[#F5EFEA] text-[#5C4A3F]'
                          }`}
                        >
                          {opt}
                        </span>
                      ))}
                    </div>

                    {item.note && (
                      <p className="pl-8 text-xs italic text-[#786256]">
                        &ldquo;{item.note}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Pickup Slot Box */}
              <div className="rounded-2xl bg-[#FDFBF9] border border-[#EFE3DC] p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-bold text-[#786256] tracking-wide">
                    รอบเวลารับ (PICK-UP SLOT)
                  </div>
                  <div className="text-sm font-bold text-[#24160E] flex items-center gap-1.5 mt-0.5 tabular-nums">
                    <Clock className="w-4 h-4 text-[#C85008]" />
                    <span>{order.pickupSlot}</span>
                  </div>
                </div>

                {order.overdueMinutes ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold tabular-nums">
                    <Hourglass className="w-3.5 h-3.5" />
                    เกินเวลา {order.overdueMinutes} นาที
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-xs font-bold">
                    {order.fastTrackLane}
                  </span>
                )}
              </div>

              {/* Customer Extension Request Box (IMG_3548) */}
              {order.extensionRequest && (
                <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#9A3903]">
                      <Briefcase className="w-4 h-4 shrink-0" />
                      <span>ลูกค้าส่งคำขอขยายเวลารับอาหาร</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#9A3903] text-[11px] font-bold tabular-nums">
                      ครั้งที่ {order.extensionRequest.attemptCount}/{order.extensionRequest.maxAttempts}
                    </span>
                  </div>
                  <p className="text-xs text-[#78350F] leading-relaxed">
                    ขยายเวลา +{order.extensionRequest.requestedMinutes} นาที เป็นสิ้นสุด{' '}
                    <strong>{order.extensionRequest.newDeadline}</strong> (
                    {order.extensionRequest.reason})
                  </p>

                  {order.extensionRequest.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveExtension(order.id, 'approved')}
                        className="flex-1 h-9 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        อนุมัติขยายเวลา
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveExtension(order.id, 'declined')}
                        className="h-9 px-3 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold text-[#5C4A3F] cursor-pointer"
                      >
                        ปฏิเสธ
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-bold text-emerald-700">
                      {order.extensionRequest.status === 'approved'
                        ? '✓ อนุมัติขยายเวลารับแล้ว'
                        : '× แจ้งไม่สะดวกขยายเวลาแล้ว'}
                    </div>
                  )}
                </div>
              )}

              {/* Primary Status Progression Buttons */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => advanceOrderStatus(order.id, nextActionLabel[tab].next)}
                  className="flex-1 h-11 px-4 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{nextActionLabel[tab].text}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMerchantTab('chat')}
                  className="h-11 px-3.5 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  aria-label="แชทลูกค้า"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>แชท</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
