import React, { useMemo, useState } from 'react';
import { CheckCircle2, ReceiptText, RotateCcw, Star, XCircle } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { Order } from '../../../types';
import { ModalSheet } from '../../ui/Common';

export const CustomerHistoryScreen: React.FC = () => {
  const { orders, reorderToCart } = useApp();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const pastOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed' || o.status === 'cancelled'),
    [orders]
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-[#24160E]">ประวัติคำสั่งซื้อ</h1>
        <p className="text-xs text-[#786256] mt-0.5">
          ดูใบเสร็จย้อนหลังหรือกดสั่งซ้ำเมนูเดิมได้ในคลิกเดียว
        </p>
      </header>

      {pastOrders.length === 0 ? (
        <div className="card-elevated p-8 text-center">
          <ReceiptText className="w-10 h-10 text-[#C85008] mx-auto mb-2 opacity-75" />
          <p className="text-sm font-bold text-[#24160E]">ยังไม่มีประวัติคำสั่งซื้อย้อนหลัง</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pastOrders.map((order) => {
            const isCompleted = order.status === 'completed';
            return (
              <article key={order.id} className="card-elevated p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#FCEEE8] text-[#9A3903] tabular-nums">
                        {order.queueNumber}
                      </span>
                      <span className="text-xs text-[#786256] tabular-nums">
                        {order.createdAt}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-[#24160E] mt-1">{order.stallName}</h2>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    {isCompleted ? 'รับอาหารแล้ว' : 'ยกเลิก'}
                  </span>
                </div>

                <div className="text-xs text-[#5C4A3F] space-y-1">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        ฿{(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F4E6DE] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-[#786256]">รวมสุทธิ </span>
                    <span className="text-base font-bold text-[#C85008] tabular-nums">
                      ฿{order.total.toFixed(2)}
                    </span>
                    {order.ratingGiven && (
                      <span className="ml-2 inline-flex items-center gap-0.5 text-xs font-semibold text-[#D97706]">
                        <Star className="w-3 h-3 fill-[#D97706]" />
                        {order.ratingGiven}/5
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-2 rounded-xl bg-[#FDF7F4] text-xs font-semibold text-[#5C4A3F] hover:text-[#24160E] cursor-pointer"
                    >
                      ดูใบเสร็จ
                    </button>
                    <button
                      type="button"
                      onClick={() => reorderToCart(order)}
                      className="px-3.5 py-2 rounded-xl bg-[#C85008] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>สั่งซ้ำ</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalSheet
        open={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        title={`ใบเสร็จ ${selectedOrder?.id ?? ''}`}
        subtitle={`${selectedOrder?.stallName ?? ''} · ล็อค ${selectedOrder?.stallLock ?? ''}`}
      >
        {selectedOrder && (
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl bg-[#FFF9F6] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#786256]">เลขคิว</span>
                <span className="font-bold text-[#24160E]">{selectedOrder.queueNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#786256]">รอบเวลารับ</span>
                <span className="font-semibold text-[#24160E]">{selectedOrder.pickupSlot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#786256]">ช่องทางชำระ</span>
                <span className="font-semibold text-[#24160E]">
                  {selectedOrder.paymentMethod === 'wallet' ? 'Campus Wallet' : 'PromptPay QR'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <div>
                    <div className="font-semibold text-[#24160E]">
                      {item.quantity}x {item.name}
                    </div>
                    <div className="text-[#786256]">{item.optionsSummary.join(' · ')}</div>
                  </div>
                  <span className="font-bold tabular-nums">
                    ฿{(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#F3E5DD] flex justify-between font-bold text-base">
              <span>ยอดรวมสุทธิ</span>
              <span className="text-[#C85008] tabular-nums">฿{selectedOrder.total.toFixed(2)}</span>
            </div>
          </div>
        )}
      </ModalSheet>
    </div>
  );
};
