import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Info,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Store,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { MenuItem } from '../../../types';
import { FoodImage, ModalSheet } from '../../ui/Common';

export const StallMenuScreen: React.FC = () => {
  const {
    session,
    stalls,
    selectedStallId,
    setActiveCustomerTab,
    menuItems,
    pickupSlots,
    selectedSlotId,
    setSelectedSlotId,
    containerType,
    setContainerType,
    cart,
    addToCart,
    updateCartQuantity,
    createPendingOrder,
  } = useApp();

  const stall = stalls.find((s) => s.id === selectedStallId) ?? stalls[0];
  const stallMenus = useMemo(
    () => menuItems.filter((m) => m.stallId === stall.id),
    [menuItems, stall.id]
  );

  // Dish customization modal state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [spiceLevel, setSpiceLevel] = useState<string>('');
  const [selectedAddonId, setSelectedAddonId] = useState<string>('');
  const [itemNote, setItemNote] = useState<string>('');

  const openCustomizer = (item: MenuItem) => {
    setCustomizingItem(item);
    const prefSpice =
      session?.defaultSpiceLevel && item.spiceOptions?.includes(session.defaultSpiceLevel)
        ? session.defaultSpiceLevel
        : item.spiceOptions?.[0] ?? 'เผ็ดปกติ';
    setSpiceLevel(prefSpice);
    setSelectedAddonId(item.addonOptions?.[0]?.id ?? '');
    setItemNote(session?.allergies ?? '');
  };

  const confirmCustomAdd = () => {
    if (!customizingItem) return;
    const addon = customizingItem.addonOptions?.find((a) => a.id === selectedAddonId);
    addToCart(customizingItem, {
      spiceLevel,
      eggOption: addon?.label,
      extraPrice: addon?.price ?? 0,
      note: itemNote,
    });
    setCustomizingItem(null);
  };

  const cartItemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const containerFee = cartItemCount > 0 && containerType === 'takeaway' ? 5 : 0;
  const cartTotal = cartSubtotal + containerFee;
  const activeSlot = pickupSlots.find((s) => s.id === selectedSlotId) ?? pickupSlots[0];

  const getMenuQtyInCart = (menuId: string) =>
    cart.filter((c) => c.menuItemId === menuId).reduce((s, c) => s + c.quantity, 0);

  return (
    <div className="space-y-5 pb-28 lg:pb-16">
      {/* Top Bar matching IMG_3555 */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveCustomerTab('home')}
            className="w-10 h-10 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] hover:border-[#C85008] transition-colors cursor-pointer"
            aria-label="กลับหน้าหลัก"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-[#24160E]">Stall Menu</h1>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-bold">
          ล็อค {stall.lockCode}
        </span>
      </header>

      {/* Hero Stall Banner (IMG_3555) */}
      <section className="card-elevated overflow-hidden p-4 space-y-4">
        <div className="relative h-48 sm:h-60 rounded-2xl overflow-hidden">
          <FoodImage src={stall.image} alt={stall.name} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C85008] text-white text-xs font-bold">
              <Store className="w-3.5 h-3.5" />
              ร้าน {stall.lockCode}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                stall.status === 'open'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white" />
              {stall.status === 'open' ? 'เปิดรับออเดอร์' : 'พักรับออเดอร์ชั่วคราว'}
            </span>
          </div>

          {/* Bottom Title & Rating */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
            <div className="text-white">
              <h2 className="text-xl sm:text-2xl font-bold leading-tight">{stall.name}</h2>
              <p className="text-xs sm:text-sm text-white/90 flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {stall.hours}
                </span>
                {stall.openSunday && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold">
                    เปิดบริการวันอาทิตย์ ({stall.sundayHours ?? stall.hours})
                  </span>
                )}
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/95 text-[#24160E] text-xs font-bold flex items-center gap-1 shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
              <span>{stall.rating.toFixed(1)}</span>
              <span className="text-[#786256] font-medium">({stall.reviewCount}+)</span>
            </div>
          </div>
        </div>

        {/* 3-Column Summary Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-base sm:text-lg font-bold text-[#9A3903] tabular-nums">
              <Users className="w-4 h-4" />
              <span>{stall.queueCount}</span>
            </div>
            <p className="text-[11px] text-[#786256] mt-0.5">คิวปัจจุบัน</p>
          </div>
          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-base sm:text-lg font-bold text-[#9A3903] tabular-nums">
              <Clock className="w-4 h-4" />
              <span>10-15</span>
            </div>
            <p className="text-[11px] text-[#786256] mt-0.5">นาทีปรุงเสร็จ</p>
          </div>
          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs sm:text-sm font-bold text-[#0284C7]">
              <Wallet className="w-4 h-4 shrink-0" />
              <span className="truncate">พร้อมเพย์</span>
            </div>
            <p className="text-[11px] text-[#786256] mt-0.5 truncate">Campus Wallet</p>
          </div>
        </div>
      </section>

      {/* System Limitation Notice (from Requirement Report) */}
      <div className="rounded-2xl bg-[#FFF8EB] border border-[#F6DFB2] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#78350F]">
        <Info className="w-4 h-4 text-[#C85008] shrink-0 mt-0.5" />
        <span>
          จำนวนจานที่พร้อมขายอัปเดตโดยร้านค้าแบบเรียลไทม์ ระบบช่วยจองคิวล่วงหน้าเพื่อลดเวลารอ แต่ขึ้นอยู่กับสต็อกวัตถุดิบจริงของร้าน
        </span>
      </div>

      {/* Container Selector + Pickup Slot Selector (2-col on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Dining Container Mode */}
        <section className="card-elevated p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm sm:text-base font-bold text-[#24160E] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#C85008]" />
              <span>รูปแบบการทาน / ภาชนะ</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FCEEE8] text-[#9A3903] text-[11px] font-semibold">
              เลือก 1 อย่าง
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setContainerType('dine_in')}
              className={`rounded-2xl p-3.5 text-left border-2 transition-all cursor-pointer ${
                containerType === 'dine_in'
                  ? 'bg-[#FFF5EC] border-[#C85008]'
                  : 'bg-[#FDFBF9] border-[#F0E2DA] hover:border-[#D9B6A3]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Utensils className="w-5 h-5 text-[#786256]" />
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    containerType === 'dine_in'
                      ? 'bg-[#C85008] border-[#C85008] text-white'
                      : 'border-[#CBB6AB]'
                  }`}
                >
                  {containerType === 'dine_in' && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#24160E]">ทานที่โรงอาหาร</div>
              <div className="text-xs text-[#786256] mt-0.5">ใส่จาน (ฟรี)</div>
            </button>

            <button
              type="button"
              onClick={() => setContainerType('takeaway')}
              className={`rounded-2xl p-3.5 text-left border-2 transition-all cursor-pointer ${
                containerType === 'takeaway'
                  ? 'bg-[#FFF5EC] border-[#C85008]'
                  : 'bg-[#FDFBF9] border-[#F0E2DA] hover:border-[#D9B6A3]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Package className="w-5 h-5 text-[#C85008]" />
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    containerType === 'takeaway'
                      ? 'bg-[#C85008] border-[#C85008] text-white'
                      : 'border-[#CBB6AB]'
                  }`}
                >
                  {containerType === 'takeaway' && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#24160E]">ทานนอกร้าน / ใส่กล่อง</div>
              <div className="text-xs font-semibold text-[#C85008] mt-0.5">
                กล่องชานอ้อย (+5 ฿)
              </div>
            </button>
          </div>
        </section>

        {/* Advance Pickup Slot Selector */}
        <section className="card-elevated p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm sm:text-base font-bold text-[#24160E] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C85008]" />
              <span>เวลารับอาหารล่วงหน้า</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FCEEE8] text-[#C85008] text-[11px] font-semibold">
              ไม่ต้องต่อแถว
            </span>
          </div>
          <p className="text-xs text-[#786256] mb-3">
            เลือกช่วงเวลาเพื่อลดความแออัดหน้าเคาน์เตอร์ (รอบละ {stall.slotDurationMinutes} นาที)
          </p>

          <div className="grid grid-cols-3 gap-2">
            {pickupSlots.slice(0, 3).map((slot) => {
              const selected = selectedSlotId === slot.id;
              const isFull = slot.remaining <= 0;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`relative rounded-2xl p-3 text-center border transition-all cursor-pointer ${
                    isFull
                      ? 'bg-[#F7F1ED] border-[#E8DCD5] text-[#A9958A] cursor-not-allowed'
                      : selected
                      ? 'bg-[#C85008] border-[#C85008] text-white shadow-md shadow-[#C85008]/20'
                      : 'bg-white border-[#EFE0D7] text-[#24160E] hover:border-[#C85008]'
                  }`}
                >
                  {slot.badge && !isFull && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#9A3903] text-white text-[10px] font-bold">
                      {slot.badge}
                    </span>
                  )}
                  <div className="text-xs sm:text-sm font-bold tabular-nums">{slot.timeRange}</div>
                  <div
                    className={`text-[11px] font-semibold mt-0.5 tabular-nums ${
                      isFull
                        ? 'text-red-500'
                        : selected
                        ? 'text-[#FFE6D6]'
                        : 'text-[#0284C7]'
                    }`}
                  >
                    {isFull ? 'รอบเต็มแล้ว' : `เหลือ ${slot.remaining} คิว`}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Menu List (IMG_3555) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-bold text-[#24160E]">
            เมนูวันนี้ (อัปเดตสดใหม่)
          </h3>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7]">
            <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
            สต็อกเรียลไทม์
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {stallMenus.map((item) => {
            const qtyInCart = getMenuQtyInCart(item.id);
            const soldOut = !item.isAvailable || item.stock <= 0;

            return (
              <div
                key={item.id}
                className={`card-elevated p-4 flex items-center justify-between gap-3.5 ${
                  soldOut ? 'opacity-65' : ''
                }`}
              >
                <div className="flex-1 min-w-0">
                  {item.tag && (
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-1.5 ${
                        soldOut
                          ? 'bg-red-100 text-red-700'
                          : item.stock <= 5
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#FCEEE8] text-[#C85008]'
                      }`}
                    >
                      {soldOut ? 'หมดชั่วคราว' : item.tag}
                    </span>
                  )}
                  <h4 className="text-sm sm:text-base font-bold text-[#24160E] leading-snug">
                    {item.name}
                  </h4>
                  <p className="text-xs text-[#786256] mt-1 line-clamp-2">{item.description}</p>

                  <div className="flex items-center gap-3 mt-2.5">
                    <span className="text-base font-bold text-[#C85008] tabular-nums">
                      ฿{item.price}
                    </span>
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        soldOut
                          ? 'text-red-600'
                          : item.stock <= 5
                          ? 'text-amber-700'
                          : 'text-[#786256]'
                      }`}
                    >
                      {soldOut ? 'สต็อก 0 จาน' : `คงเหลือ ${item.stock} จาน`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden">
                    <FoodImage src={item.image} alt={item.name} className="w-full h-full" />
                  </div>

                  {qtyInCart > 0 ? (
                    <div className="flex items-center gap-1.5 bg-[#FCEEE8] rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => {
                          const match = cart.find((c) => c.menuItemId === item.id);
                          if (match) updateCartQuantity(match.cartItemId, -1);
                        }}
                        className="w-8 h-8 rounded-lg bg-white text-[#C85008] flex items-center justify-center shadow-xs cursor-pointer"
                        aria-label="ลดจำนวน"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-[#24160E] tabular-nums">
                        {qtyInCart}
                      </span>
                      <button
                        type="button"
                        disabled={qtyInCart >= item.stock}
                        onClick={() => openCustomizer(item)}
                        className="w-8 h-8 rounded-lg bg-[#C85008] text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                        aria-label="เพิ่มจำนวน"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={soldOut || stall.status !== 'open'}
                      onClick={() => openCustomizer(item)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C85008] hover:bg-[#A83E04] disabled:bg-[#D4C0B6] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>เลือกเมนู</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Bottom Checkout Bar (IMG_3555) */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-40 p-3 sm:p-4 bg-white/95 backdrop-blur-md border-t border-[#EFE0D7] shadow-[0_-8px_24px_rgba(120,48,12,0.08)] pb-safe">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-11 h-11 rounded-2xl bg-[#FCEEE8] text-[#C85008] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C85008] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {cartItemCount}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-xs text-[#786256]">ยอดรวม</span>
                <span className="text-lg sm:text-xl font-bold text-[#24160E] tabular-nums">
                  {cartTotal} ฿
                </span>
                {containerFee > 0 && (
                  <span className="text-[11px] font-semibold text-[#C85008]">
                    (รวมค่ากล่อง +5 ฿)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#0284C7] font-medium flex items-center gap-1 truncate">
                <Clock className="w-3 h-3 shrink-0" />
                <span>รับอาหาร {activeSlot?.timeRange ?? '12:00 - 12:15'} น.</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={cartItemCount === 0}
            onClick={() => createPendingOrder()}
            className="min-h-[46px] px-5 sm:px-7 rounded-2xl bg-[#C85008] hover:bg-[#A83E04] disabled:bg-[#D4C0B6] text-white font-semibold text-sm flex items-center gap-2 shadow-md shadow-[#C85008]/20 transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>ชำระเงิน</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dish Customization Modal */}
      <ModalSheet
        open={customizingItem !== null}
        onClose={() => setCustomizingItem(null)}
        title={customizingItem?.name ?? ''}
        subtitle={`ราคาเริ่มต้น ฿${customizingItem?.price ?? 0}`}
      >
        {customizingItem && (
          <div className="space-y-4">
            {customizingItem.spiceOptions && customizingItem.spiceOptions.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#24160E] mb-2">เลือกระดับความเผ็ด / รสชาติ</p>
                <div className="flex flex-wrap gap-2">
                  {customizingItem.spiceOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpiceLevel(opt)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        spiceLevel === opt
                          ? 'bg-[#C85008] text-white border-[#C85008]'
                          : 'bg-[#FDF7F4] text-[#24160E] border-[#EDE0D8]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.addonOptions && customizingItem.addonOptions.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#24160E] mb-2">ตัวเลือกเพิ่มเติม</p>
                <div className="space-y-2">
                  {customizingItem.addonOptions.map((addon) => (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => setSelectedAddonId(addon.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between cursor-pointer ${
                        selectedAddonId === addon.id
                          ? 'bg-[#FFF5EC] border-[#C85008] text-[#9A3903]'
                          : 'bg-white border-[#EDE0D8] text-[#24160E]'
                      }`}
                    >
                      <span>{addon.label}</span>
                      <span>{addon.price > 0 ? `+฿${addon.price}` : 'ฟรี'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#24160E]">หมายเหตุถึงร้านค้า (ถ้ามี)</label>
              <input
                type="text"
                value={itemNote}
                onChange={(e) => setItemNote(e.target.value)}
                placeholder="เช่น ขอช้อนส้อมพลาสติก และพริกน้ำปลา 1 ซอง"
                className="w-full h-11 px-3.5 mt-1.5 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>

            <button
              type="button"
              onClick={confirmCustomAdd}
              className="w-full h-12 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white font-semibold text-sm cursor-pointer"
            >
              เพิ่มลงตะกร้า
            </button>
          </div>
        )}
      </ModalSheet>
    </div>
  );
};
