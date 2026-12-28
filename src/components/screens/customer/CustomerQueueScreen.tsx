import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Hourglass,
  MessageSquare,
  Send,
  Sparkles,
  Store,
  TimerReset,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { Order } from '../../../types';
import { ModalSheet } from '../../ui/Common';

export const CustomerQueueScreen: React.FC = () => {
  const {
    session,
    orders,
    setActiveCustomerTab,
    requestExtension,
    chatThreads,
    openOrCreateChatForOrder,
    sendChatMessage,
  } = useApp();

  const [extOrder, setExtOrder] = useState<Order | null>(null);
  const [extReason, setExtReason] = useState('ติดควิซท้ายคาบ / อาจารย์ปล่อยช้า');
  const [activeChatThreadId, setActiveChatThreadId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          (o.customerId === session?.id || o.customerId === 'stu-660101') &&
          (o.status === 'new' || o.status === 'cooking' || o.status === 'ready')
      ),
    [orders, session?.id]
  );

  const activeChatThread = chatThreads.find((t) => t.id === activeChatThreadId) ?? null;

  const statusConfig = (status: Order['status']) => {
    switch (status) {
      case 'new':
        return {
          label: 'รอร้านยืนยันคิว',
          step: 1,
          bg: 'bg-[#FFF6EC]',
          text: 'text-[#9A3903]',
          badgeBg: 'bg-[#FEF3C7]',
        };
      case 'cooking':
        return {
          label: 'กำลังปรุงอาหาร',
          step: 2,
          bg: 'bg-[#FCEEE8]',
          text: 'text-[#C85008]',
          badgeBg: 'bg-[#FCE6DA]',
        };
      case 'ready':
        return {
          label: 'พร้อมรับที่เคาน์เตอร์แล้ว!',
          step: 3,
          bg: 'bg-emerald-50',
          text: 'text-emerald-700',
          badgeBg: 'bg-emerald-100',
        };
      default:
        return {
          label: 'รอดำเนินการ',
          step: 1,
          bg: 'bg-slate-50',
          text: 'text-slate-700',
          badgeBg: 'bg-slate-100',
        };
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#24160E]">คิวของฉัน (My Queue)</h1>
          <p className="text-xs text-[#786256] mt-0.5">
            ติดตามสถานะอาหารแบบเรียลไทม์ แสดงเลขคิวที่ช่อง Fast Track เพื่อรับอาหาร
          </p>
        </div>
        {activeOrders.length > 0 && (
          <span className="px-3 py-1.5 rounded-full bg-[#FCEEE8] text-[#C85008] text-xs font-bold tabular-nums">
            {activeOrders.length} คิวกำลังดำเนินการ
          </span>
        )}
      </header>

      {activeOrders.length === 0 ? (
        <div className="card-elevated p-8 sm:p-10 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-[#FCEEE8] text-[#C85008] flex items-center justify-center mx-auto mb-4">
            <Hourglass className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-[#24160E]">ยังไม่มีคิวอาหารที่กำลังรอ</h2>
          <p className="text-sm text-[#786256] mt-1">
            เลือกสั่งอาหารล่วงหน้าและเลือกรอบรับ เพื่อรับคิว Fast Track โดยไม่ต้องต่อแถว
          </p>
          <button
            type="button"
            onClick={() => setActiveCustomerTab('home')}
            className="mt-5 px-6 py-3 rounded-2xl bg-[#C85008] text-white font-semibold text-sm cursor-pointer"
          >
            เลือกดูร้านอาหารเลย
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeOrders.map((order) => {
            const cfg = statusConfig(order.status);
            return (
              <article key={order.id} className="card-elevated p-5 space-y-4">
                {/* Ticket Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2.5 rounded-2xl bg-[#C85008] text-white text-center shadow-sm">
                      <div className="text-[10px] font-semibold opacity-85">QUEUE</div>
                      <div className="text-lg font-bold font-mono tabular-nums">
                        {order.queueNumber}
                      </div>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#24160E] flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-[#C85008]" />
                        <span>{order.stallName}</span>
                      </h2>
                      <p className="text-xs text-[#786256] mt-0.5 tabular-nums">
                        ล็อค {order.stallLock} · #{order.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${cfg.badgeBg} ${cfg.text}`}
                  >
                    {cfg.label}
                  </span>
                </div>

                {/* 3-Step Visual Progress Tracker */}
                <div className="rounded-2xl bg-[#FFF9F6] border border-[#F3E2D8] p-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { step: 1, label: 'รับคิวแล้ว', icon: Clock },
                      { step: 2, label: 'กำลังปรุง', icon: ChefHat },
                      { step: 3, label: 'พร้อมรับ', icon: Sparkles },
                    ].map((s) => {
                      const Icon = s.icon;
                      const done = cfg.step >= s.step;
                      const current = cfg.step === s.step;
                      return (
                        <div key={s.step} className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                              done
                                ? s.step === 3 && current
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#C85008] text-white'
                                : 'bg-white border border-[#E5D6CE] text-[#A9958A]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-xs font-semibold mt-1.5 ${
                              done ? 'text-[#24160E]' : 'text-[#A9958A]'
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2 pt-1">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 text-sm border-b border-[#F6EAE3] pb-2"
                    >
                      <div className="flex items-start gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#FCEEE8] text-[#C85008] text-xs font-bold tabular-nums">
                          {item.quantity}x
                        </span>
                        <div>
                          <div className="font-semibold text-[#24160E]">{item.name}</div>
                          <div className="text-xs text-[#786256]">
                            {item.optionsSummary.join(' · ')}
                          </div>
                        </div>
                      </div>
                      <span className="font-bold text-[#24160E] tabular-nums">
                        ฿{(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between text-xs text-[#786256]">
                    <span>ยอดสุทธิ ({order.paymentMethod === 'wallet' ? 'Campus Wallet' : 'PromptPay QR'})</span>
                    <span className="text-base font-bold text-[#C85008] tabular-nums">
                      ฿{order.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Pickup Slot & Fast Track */}
                <div className="rounded-2xl bg-[#FFF6EC] border border-[#F5E0CE] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#24160E]">
                    <Clock className="w-4 h-4 text-[#C85008]" />
                    <span>รอบเวลารับ: {order.pickupSlot}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[#0284C7] font-bold">
                    {order.fastTrackLane}
                  </span>
                </div>

                {/* Extension Request Status */}
                {order.extensionRequest && (
                  <div
                    className={`rounded-2xl p-3 text-xs border ${
                      order.extensionRequest.status === 'approved'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : order.extensionRequest.status === 'declined'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>
                        คำขอขยายเวลา (+{order.extensionRequest.requestedMinutes} นาที เป็น{' '}
                        {order.extensionRequest.newDeadline})
                      </span>
                      <span>
                        {order.extensionRequest.status === 'approved'
                          ? 'อนุมัติแล้ว'
                          : order.extensionRequest.status === 'declined'
                          ? 'ไม่สะดวกขยายเวลา'
                          : 'รอร้านตอบรับ'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={(order.extensionRequest?.attemptCount ?? 0) >= 3}
                    onClick={() => setExtOrder(order)}
                    className="h-11 px-3 rounded-xl bg-[#FFF6EC] border border-[#F5DFCE] text-[#9A3903] text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <TimerReset className="w-4 h-4" />
                    <span>ขอขยายเวลารับ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const tid = openOrCreateChatForOrder(order);
                      setActiveChatThreadId(tid);
                    }}
                    className="h-11 px-3 rounded-xl bg-[#C85008] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>แชทกับร้าน</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Extension Request Modal */}
      <ModalSheet
        open={extOrder !== null}
        onClose={() => setExtOrder(null)}
        title={`ขอขยายเวลารับคิว ${extOrder?.queueNumber ?? ''}`}
        subtitle="แจ้งร้านค้าล่วงหน้าได้สูงสุด 3 ครั้งเพื่อกันอาหารเย็นชืด"
      >
        {extOrder && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#24160E]">เหตุผลที่ขอเลื่อนเวลารับ</label>
              <input
                type="text"
                value={extReason}
                onChange={(e) => setExtReason(e.target.value)}
                className="w-full h-11 px-3.5 mt-1.5 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  requestExtension(extOrder.id, 10, extReason);
                  setExtOrder(null);
                }}
                className="h-11 rounded-xl bg-[#C85008] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ขอขยาย +10 นาที
              </button>
              <button
                type="button"
                onClick={() => {
                  requestExtension(extOrder.id, 15, extReason);
                  setExtOrder(null);
                }}
                className="h-11 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ขอขยาย +15 นาที
              </button>
            </div>
          </div>
        )}
      </ModalSheet>

      {/* Customer-Merchant Chat Modal */}
      <ModalSheet
        open={activeChatThread !== null}
        onClose={() => setActiveChatThreadId(null)}
        title={`แชทกับร้าน · คิว ${activeChatThread?.queueNumber ?? ''}`}
        subtitle={activeChatThread?.menuSummary}
      >
        {activeChatThread && (
          <div className="flex flex-col h-[55vh] max-h-[420px]">
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {activeChatThread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === 'customer'
                      ? 'items-end'
                      : m.sender === 'system'
                      ? 'items-center'
                      : 'items-start'
                  }`}
                >
                  {m.sender === 'system' ? (
                    <span className="px-3 py-1 rounded-full bg-[#FDF7F4] text-[11px] text-[#786256]">
                      {m.text}
                    </span>
                  ) : (
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                        m.sender === 'customer'
                          ? 'bg-[#C85008] text-white rounded-br-sm'
                          : 'bg-[#FFF6EC] border border-[#F3E2D8] text-[#24160E] rounded-bl-sm'
                      }`}
                    >
                      <div className="font-medium leading-relaxed">{m.text}</div>
                      <div
                        className={`text-[10px] mt-1 ${
                          m.sender === 'customer' ? 'text-white/75' : 'text-[#8B766A]'
                        }`}
                      >
                        {m.sender === 'merchant' ? 'ร้านค้า · ' : 'คุณ · '}
                        {m.timestamp}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                sendChatMessage(activeChatThread.id, 'customer', chatInput);
                setChatInput('');
              }}
              className="pt-3 mt-3 border-t border-[#F3E5DD] flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="พิมพ์ข้อความถึงร้านค้า..."
                className="flex-1 h-11 px-3.5 rounded-xl border border-[#E5D6CE] text-sm focus:outline-none focus:border-[#C85008]"
              />
              <button
                type="submit"
                className="w-11 h-11 rounded-xl bg-[#C85008] text-white flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="ส่งข้อความ"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </ModalSheet>
    </div>
  );
};
