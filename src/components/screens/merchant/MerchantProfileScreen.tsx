import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Minus,
  Pencil,
  Phone,
  Plus,
  Star,
  Store,
  User,
  Wallet,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { StoreStatus } from '../../../types';
import { StallLocatorMap } from '../../maps/StallMap';
import { FoodImage } from '../../ui/Common';
import { StallFormModal } from '../admin/StallFormModal';

export const MerchantProfileScreen: React.FC = () => {
  const {
    session,
    stalls,
    updateStallStatus,
    updateStallSettings,
    setActiveMerchantTab,
    switchDemoRole,
    logout,
  } = useApp();

  const stall =
    stalls.find((s) => s.id === (session?.merchantStallId ?? 'stall-a04')) ?? stalls[0];

  const [editingContact, setEditingContact] = useState(false);
  const [phoneInput, setPhoneInput] = useState(stall.phone);
  const [promptPayInput, setPromptPayInput] = useState(stall.promptPayId);

  const [editingHours, setEditingHours] = useState(false);
  const [daysInput, setDaysInput] = useState(stall.operatingDays);
  const [hoursInput, setHoursInput] = useState(stall.hours);
  const [stallFormOpen, setStallFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'edit' | 'create'>('edit');

  const rateMinutesPerOrder = (
    stall.slotDurationMinutes / Math.max(1, stall.maxOrdersPerSlot)
  ).toFixed(1);

  return (
    <div className="space-y-4">
      {/* Header (IMG_3553) */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveMerchantTab('orders')}
            className="w-10 h-10 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] cursor-pointer"
            aria-label="กลับหน้าออเดอร์สด"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-[#24160E]">โปรไฟล์ร้านค้า & ตั้งค่าระบบ</h1>
            <p className="text-xs text-[#786256]">Stall Operating Settings</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFormMode('edit');
              setStallFormOpen(true);
            }}
            className="h-9 px-3 rounded-xl bg-[#FCEEE8] hover:bg-[#F9DDD0] text-[#9A3903] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>ปรับแต่ง / เปลี่ยนรูป</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFormMode('create');
              setStallFormOpen(true);
            }}
            className="h-9 px-3 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มร้านค้า</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Stall Identity + Contact/PromptPay (IMG_3553) */}
        <section className="lg:col-span-6 card-elevated p-5 space-y-4">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => {
                setFormMode('edit');
                setStallFormOpen(true);
              }}
              title="เปลี่ยนรูปร้านค้า"
              className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 cursor-pointer group"
            >
              <FoodImage src={stall.image} alt={stall.name} className="w-full h-full" />
              <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-[#9A3903] group-hover:bg-[#C85008] text-white flex items-center justify-center shadow-sm transition-colors">
                <Camera className="w-3.5 h-3.5" />
              </span>
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={stall.status}
                  onChange={(e) => updateStallStatus(stall.id, e.target.value as StoreStatus)}
                  className="h-8 px-3 rounded-full bg-[#FEF6E6] border border-[#F6DFB2] text-xs font-bold text-[#24160E] cursor-pointer"
                  aria-label="สถานะเปิดร้าน"
                >
                  <option value="open">● เปิดรับออเดอร์</option>
                  <option value="paused">● พักรับชั่วคราว</option>
                  <option value="closed">● ปิดร้าน</option>
                </select>

                <span className="px-2.5 py-1 rounded-full bg-[#FCEEE8] text-[#9A3903] text-xs font-bold">
                  ล็อค {stall.lockCode}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#24160E] mt-1.5">
                ร้าน{stall.name}
              </h2>
              <p className="text-xs text-[#786256] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                <span>{stall.canteenName}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#FFF6EC] font-bold text-[#24160E] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                  {stall.rating.toFixed(1)} ({stall.reviewCount}+ รีวิว)
                </span>
                {stall.isVerified && (
                  <span className="inline-flex items-center gap-1 text-[#0284C7] font-semibold">
                    <BadgeCheck className="w-4 h-4" />
                    ร้านยืนยันตัวตน
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Contact & PromptPay Info Box */}
          <div className="rounded-2xl bg-[#FFF8F1] border border-[#F5E2D2] p-4 space-y-3">
            {editingContact ? (
              <div className="space-y-2.5">
                <div>
                  <label className="text-xs font-semibold text-[#786256]">เบอร์ติดต่อร้านค้า</label>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#786256]">
                    พร้อมเพย์รับเงิน (PromptPay ID)
                  </label>
                  <input
                    type="text"
                    value={promptPayInput}
                    onChange={(e) => setPromptPayInput(e.target.value)}
                    className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateStallSettings(stall.id, {
                        phone: phoneInput.trim() || stall.phone,
                        promptPayId: promptPayInput.trim() || stall.promptPayId,
                      });
                      setEditingContact(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#C85008] text-white text-xs font-semibold cursor-pointer"
                  >
                    บันทึก
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingContact(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#9A3903] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#786256]">เบอร์ติดต่อร้านค้า</div>
                      <div className="text-sm font-bold text-[#24160E] tabular-nums">
                        {stall.phone}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingContact(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#EFE0D7] text-xs font-bold text-[#9A3903] cursor-pointer"
                  >
                    แก้ไข
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F3E2D2]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#0284C7] flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#786256]">พร้อมเพย์รับเงิน (PromptPay QR)</div>
                      <div className="text-xs sm:text-sm font-bold text-[#24160E] truncate tabular-nums">
                        {stall.promptPayId} · สหกรณ์โรงอาหาร
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ตรวจสอบแล้ว
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Interactive Google Maps Stall Pin Card */}
          <div className="pt-2 border-t border-[#F4E6DE] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#24160E] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0284C7]" />
                <span>แผนที่พิกัดร้านค้า</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFormMode('edit');
                  setStallFormOpen(true);
                }}
                className="text-xs font-bold text-[#C85008] hover:underline cursor-pointer"
              >
                ปักหมุด / แก้พิกัด
              </button>
            </div>
            <StallLocatorMap
              stalls={[stall]}
              selectedStallId={stall.id}
              heightClassName="h-[220px]"
            />
          </div>
        </section>

        {/* Right: Online Pre-Order Toggle + Slot Management (IMG_3553) */}
        <section className="lg:col-span-6 space-y-4">
          {/* Online Pre-Order Card */}
          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FCEEE8] text-[#9A3903] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                    รับออเดอร์ออนไลน์ล่วงหน้า
                  </h3>
                  <p className="text-xs text-[#786256]">
                    {stall.acceptsPreOrder
                      ? 'ระบบเปิดรับบัตรคิวและออเดอร์ตามปกติ'
                      : 'ปิดรับออเดอร์ล่วงหน้าชั่วคราว'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={stall.acceptsPreOrder}
                onClick={() =>
                  updateStallSettings(stall.id, { acceptsPreOrder: !stall.acceptsPreOrder })
                }
                className={`w-14 h-8 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                  stall.acceptsPreOrder ? 'bg-[#9A3903]' : 'bg-[#D4C0B6]'
                }`}
              >
                <span
                  className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    stall.acceptsPreOrder ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF9F4] border border-[#F5E5D8] p-3.5 space-y-2">
              {editingHours ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={daysInput}
                      onChange={(e) => setDaysInput(e.target.value)}
                      className="h-9 px-3 rounded-lg border border-[#E5D6CE] bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={hoursInput}
                      onChange={(e) => setHoursInput(e.target.value)}
                      className="h-9 px-3 rounded-lg border border-[#E5D6CE] bg-white text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateStallSettings(stall.id, {
                        operatingDays: daysInput,
                        hours: hoursInput,
                      });
                      setEditingHours(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#C85008] text-white text-xs font-semibold cursor-pointer"
                  >
                    บันทึกเวลาทำการ
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#5C4A3F] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#786256]" />
                      เวลาเปิดทำการช่วงปกติ
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingHours(true)}
                      className="font-bold text-[#9A3903] hover:underline cursor-pointer"
                    >
                      {stall.operatingDays}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs pl-5">
                    <span className="text-[#786256]">เวลาให้บริการหน้าเตา</span>
                    <span className="font-bold text-[#24160E] tabular-nums">{stall.hours}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Slot Management Card (IMG_3553) */}
          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                  จัดการสล็อตเวลารับอาหาร
                </h3>
                <p className="text-xs text-[#786256] mt-0.5">
                  คุมปริมาณไม่ให้แม่ค้าปรุงไม่ทันช่วงพักเที่ยง
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#9A3903] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Slot Frequency Stepper */}
              <div className="rounded-2xl bg-[#FFF8F1] border border-[#F5E2D2] p-3.5 text-center space-y-2">
                <p className="text-xs text-[#5C4A3F]">ความถี่รอบรับอาหาร</p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateStallSettings(stall.id, {
                        slotDurationMinutes: Math.max(10, stall.slotDurationMinutes - 5),
                      })
                    }
                    className="w-9 h-9 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] cursor-pointer"
                    aria-label="ลดความถี่รอบ"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="tabular-nums">
                    <div className="text-xl font-bold text-[#24160E]">
                      {stall.slotDurationMinutes}
                    </div>
                    <div className="text-[11px] text-[#786256]">นาที/รอบ</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateStallSettings(stall.id, {
                        slotDurationMinutes: Math.min(30, stall.slotDurationMinutes + 5),
                      })
                    }
                    className="w-9 h-9 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] cursor-pointer"
                    aria-label="เพิ่มความถี่รอบ"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Max Orders Per Slot Stepper */}
              <div className="rounded-2xl bg-[#FFF8F1] border border-[#F5E2D2] p-3.5 text-center space-y-2">
                <p className="text-xs text-[#5C4A3F]">รับสูงสุดต่อรอบ</p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateStallSettings(stall.id, {
                        maxOrdersPerSlot: Math.max(5, stall.maxOrdersPerSlot - 1),
                      })
                    }
                    className="w-9 h-9 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] cursor-pointer"
                    aria-label="ลดจำนวนออเดอร์สูงสุด"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="tabular-nums">
                    <div className="text-xl font-bold text-[#24160E]">
                      {stall.maxOrdersPerSlot}
                    </div>
                    <div className="text-[11px] text-[#786256]">ออเดอร์</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateStallSettings(stall.id, {
                        maxOrdersPerSlot: Math.min(30, stall.maxOrdersPerSlot + 1),
                      })
                    }
                    className="w-9 h-9 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] cursor-pointer"
                    aria-label="เพิ่มจำนวนออเดอร์สูงสุด"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E2D2] px-3.5 py-2.5 text-xs text-[#5C4A3F] flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>
                อัตราการผลิต:{' '}
                <strong className="text-[#9A3903] tabular-nums">
                  {rateMinutesPerOrder} นาที / 1 กล่อง
                </strong>{' '}
                กำลังพอดีสำหรับเตาผัด 2 หัว
              </span>
            </div>
          </div>

          {/* Mobile Role Switch & Logout */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => switchDemoRole('customer')}
              className="h-11 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>สลับฝั่งผู้รับบริการ</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="h-11 rounded-xl bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </section>
      </div>

      <StallFormModal
        open={stallFormOpen}
        onClose={() => setStallFormOpen(false)}
        editingStall={formMode === 'edit' ? stall : null}
      />
    </div>
  );
};
