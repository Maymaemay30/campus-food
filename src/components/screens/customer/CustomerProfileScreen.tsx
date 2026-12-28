import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Building2,
  CalendarCheck,
  Edit3,
  Flame,
  Hourglass,
  IdCard,
  LogOut,
  Mail,
  PackageCheck,
  Phone,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ContainerType, OrderDay } from '../../../types';

const ROLE_OPTIONS = [
  'นศ. ปี 1',
  'นศ. ปี 2',
  'นศ. ปี 3',
  'นศ. ปี 4',
  'อาจารย์ผู้สอนวันอาทิตย์',
  'บุคลากร / เจ้าหน้าที่',
];

const SPICE_OPTIONS = ['ไม่เผ็ด', 'เผ็ดน้อย', 'เผ็ดปกติ', 'เผ็ดมาก'];
const ALLERGY_CHIPS = ['ไม่ใส่ผงชูรส', 'ไม่ทานเนื้อวัว', 'แพ้อาหารทะเล', 'แยกพริก/น้ำปลา'];

export const CustomerProfileScreen: React.FC = () => {
  const {
    session,
    orders,
    walletBalance,
    containerType,
    orderDay,
    updateCustomerProfile,
    setActiveCustomerTab,
    switchDemoRole,
    resetDemoData,
    logout,
    showToast,
  } = useApp();

  const [editingInfo, setEditingInfo] = useState(false);
  const [nameInput, setNameInput] = useState(session?.name ?? 'น้องสมชาย ใจดี');
  const [roleLabelInput, setRoleLabelInput] = useState(session?.roleLabel ?? 'นศ. ปี 2');
  const [idInput, setIdInput] = useState(session?.studentOrStaffId ?? '66010123');
  const [facultyInput, setFacultyInput] = useState(
    session?.faculty ?? 'คณะวิทยาศาสตร์และเทคโนโลยี'
  );
  const [phoneInput, setPhoneInput] = useState(
    session?.phone && session.phone !== '-' ? session.phone : '081-987-6543'
  );
  const [emailInput, setEmailInput] = useState(
    session?.email && session.email !== '-' ? session.email : '66010123@utcc.ac.th'
  );

  const [allergyInput, setAllergyInput] = useState(session?.allergies ?? '');

  const customerOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.customerId === session?.id || o.customerId === 'stu-660101'
      ),
    [orders, session?.id]
  );

  const activeQueueCount = customerOrders.filter(
    (o) => o.status === 'new' || o.status === 'cooking' || o.status === 'ready'
  ).length;

  const activeContainer: ContainerType = session?.defaultContainer ?? containerType;
  const activeSpice = session?.defaultSpiceLevel ?? 'เผ็ดปกติ';
  const activeOrderDay: OrderDay = session?.defaultOrderDay ?? orderDay;
  const notifyReady = session?.notifyReady ?? true;
  const notifyPeak = session?.notifyPeak ?? true;

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      showToast('กรุณากรอกชื่อ-นามสกุล', 'error');
      return;
    }
    updateCustomerProfile({
      name: nameInput.trim(),
      roleLabel: roleLabelInput,
      studentOrStaffId: idInput.trim() || '66010123',
      faculty: facultyInput.trim() || 'ไม่ระบุคณะ/หน่วยงาน',
      phone: phoneInput.trim() || '081-987-6543',
      email: emailInput.trim() || '-',
      isGuest: false,
    });
    setEditingInfo(false);
  };

  const toggleAllergyChip = (chip: string) => {
    const parts = allergyInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.includes(chip);
    const nextParts = exists ? parts.filter((p) => p !== chip) : [...parts, chip];
    const nextValue = nextParts.join(', ');
    setAllergyInput(nextValue);
    updateCustomerProfile({ allergies: nextValue });
  };

  return (
    <div className="space-y-4">
      {/* Header matching MerchantProfileScreen */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveCustomerTab('home')}
            className="w-10 h-10 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] hover:border-[#C85008] transition-colors cursor-pointer shrink-0"
            aria-label="กลับหน้าสั่งอาหาร"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#24160E] truncate">
              โปรไฟล์ผู้รับบริการ & ตั้งค่าบัญชี
            </h1>
            <p className="text-xs text-[#786256] truncate">
              Customer Profile & Ordering Preferences
            </p>
          </div>
        </div>

        {!editingInfo && (
          <button
            type="button"
            onClick={() => setEditingInfo(true)}
            className="h-9 px-3.5 rounded-full bg-[#FCEEE8] text-[#9A3903] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>แก้ไขข้อมูล</span>
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Identity + Stats + Contact/Academic Details */}
        <section className="lg:col-span-6 space-y-4">
          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-start gap-4">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#C85008] to-[#8C3302] text-white flex items-center justify-center text-xl sm:text-2xl font-bold shrink-0 shadow-sm">
                {(session?.name ?? 'นศ').slice(0, 2)}
                <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-white border border-[#F0DFD6] text-[#9A3903] flex items-center justify-center shadow-xs">
                  <User className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      session?.isGuest
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-[#E0F2FE] text-[#0369A1]'
                    }`}
                  >
                    {session?.isGuest ? '● โหมดผู้เยี่ยมชม' : '● บัญชีพร้อมสั่งอาหาร'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FCEEE8] text-[#9A3903] text-[11px] font-bold">
                    {session?.roleLabel ?? 'นักศึกษา'}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-[#24160E] mt-1.5 truncate">
                  {session?.name ?? 'ผู้ใช้งาน'}
                </h2>
                <p className="text-xs text-[#786256] truncate mt-0.5">
                  {session?.faculty ?? 'มหาวิทยาลัยหอการค้าไทย'} · รหัส {session?.studentOrStaffId}
                </p>

                {!session?.isGuest && (
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] mt-1.5">
                    <BadgeCheck className="w-4 h-4" />
                    <span>
                      {session?.authMethod === 'sso_demo'
                        ? 'ยืนยันตัวตนผ่าน SSO มหาวิทยาลัย (เดโม)'
                        : 'บัญชีผู้รับบริการที่ยืนยันแล้ว'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {session?.isGuest && (
              <div className="rounded-2xl bg-[#FFF7EC] border border-[#F5DCB8] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#785328]">
                  คุณกำลังใช้งานแบบผู้เยี่ยมชม กรอกข้อมูลโปรไฟล์เพื่อรับการแจ้งเตือนคิวทางโทรศัพท์
                </span>
                <button
                  type="button"
                  onClick={() => setEditingInfo(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#C85008] text-white font-bold cursor-pointer"
                >
                  อัปเดตโปรไฟล์
                </button>
              </div>
            )}

            {/* 3-Column Quick Stats */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setActiveCustomerTab('history')}
                className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center hover:border-[#C85008] transition-colors cursor-pointer"
              >
                <div className="text-lg sm:text-xl font-bold text-[#24160E] tabular-nums">
                  {customerOrders.length}
                </div>
                <div className="text-[11px] text-[#786256]">ออเดอร์ทั้งหมด</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveCustomerTab('queue')}
                className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center hover:border-[#C85008] transition-colors cursor-pointer"
              >
                <div className="text-lg sm:text-xl font-bold text-[#9A3903] tabular-nums">
                  {activeQueueCount}
                </div>
                <div className="text-[11px] text-[#786256]">คิวกำลังรอรับ</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveCustomerTab('wallet')}
                className="rounded-2xl bg-[#FFF8F2] border border-[#F5E4D8] p-3 text-center hover:border-[#C85008] transition-colors cursor-pointer"
              >
                <div className="text-lg sm:text-xl font-bold text-[#0284C7] tabular-nums">
                  ฿{walletBalance.toFixed(0)}
                </div>
                <div className="text-[11px] text-[#786256]">Campus Wallet</div>
              </button>
            </div>
          </div>

          {/* Contact & Academic Profile Form / Display */}
          <div className="card-elevated p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                ข้อมูลส่วนตัว & ช่องทางติดต่อ
              </h3>
              {!editingInfo && (
                <button
                  type="button"
                  onClick={() => setEditingInfo(true)}
                  className="text-xs font-bold text-[#9A3903] hover:underline cursor-pointer"
                >
                  แก้ไข
                </button>
              )}
            </div>

            {editingInfo ? (
              <form onSubmit={handleSaveInfo} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">ชื่อ-นามสกุล</label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">สถานะ / ชั้นปี</label>
                    <select
                      value={roleLabelInput}
                      onChange={(e) => setRoleLabelInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">
                      รหัสนักศึกษา / บุคลากร
                    </label>
                    <input
                      type="text"
                      value={idInput}
                      onChange={(e) => setIdInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">เบอร์โทรศัพท์</label>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">คณะ / หน่วยงาน</label>
                    <input
                      type="text"
                      value={facultyInput}
                      onChange={(e) => setFacultyInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#786256]">
                      อีเมลมหาวิทยาลัย
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full h-10 px-3 mt-1 rounded-xl border border-[#E5D6CE] bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#C85008] text-white text-xs font-bold cursor-pointer"
                  >
                    บันทึกโปรไฟล์
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingInfo(false)}
                    className="h-10 px-4 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold text-[#5C4A3F] cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-2xl bg-[#FFF8F1] border border-[#F5E2D2] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#9A3903] flex items-center justify-center shrink-0">
                    <IdCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#786256]">รหัสประจำตัว & บทบาท</div>
                    <div className="text-sm font-bold text-[#24160E] tabular-nums truncate">
                      {session?.studentOrStaffId} · {session?.roleLabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-[#F3E2D2]">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#9A3903] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#786256]">คณะ / หน่วยงาน</div>
                    <div className="text-sm font-bold text-[#24160E] truncate">
                      {session?.faculty ?? 'คณะวิทยาศาสตร์และเทคโนโลยี'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-[#F3E2D2]">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#0284C7] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#786256]">เบอร์ติดต่อสำหรับร้านอาหาร</div>
                    <div className="text-sm font-bold text-[#24160E] tabular-nums">
                      {session?.phone ?? '-'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-[#F3E2D2]">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#0284C7] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#786256]">อีเมลมหาวิทยาลัย</div>
                    <div className="text-sm font-bold text-[#24160E] truncate">
                      {session?.email ?? `${session?.studentOrStaffId}@utcc.ac.th`}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Ordering Preferences, Allergies, Notifications & Role Actions */}
        <section className="lg:col-span-6 space-y-4">
          {/* Ordering Defaults */}
          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C85008]" />
              <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                ค่าเริ่มต้นการสั่งอาหารล่วงหน้า
              </h3>
            </div>

            {/* Container default */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5C4A3F]">รูปแบบภาชนะเริ่มต้น</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => updateCustomerProfile({ defaultContainer: 'dine_in' })}
                  className={`p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                    activeContainer === 'dine_in'
                      ? 'border-[#C85008] bg-[#FFF8F3]'
                      : 'border-[#F0E1D8] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#24160E]">
                    <Utensils className="w-4 h-4 text-[#C85008]" />
                    <span>ทานที่โรงอาหาร</span>
                  </div>
                  <div className="text-[11px] text-[#786256] mt-0.5">ใส่จาน (ฟรี)</div>
                </button>

                <button
                  type="button"
                  onClick={() => updateCustomerProfile({ defaultContainer: 'takeaway' })}
                  className={`p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                    activeContainer === 'takeaway'
                      ? 'border-[#C85008] bg-[#FFF8F3]'
                      : 'border-[#F0E1D8] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#24160E]">
                    <PackageCheck className="w-4 h-4 text-[#C85008]" />
                    <span>ทานนอกร้าน / ใส่กล่อง</span>
                  </div>
                  <div className="text-[11px] text-[#9A3903] font-semibold mt-0.5">
                    กล่องชานอ้อย (+5 ฿)
                  </div>
                </button>
              </div>
            </div>

            {/* Spice preference */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5C4A3F] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#C85008]" />
                <span>ระดับความเผ็ดประจำตัว</span>
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {SPICE_OPTIONS.map((sp) => {
                  const active = activeSpice === sp;
                  return (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => updateCustomerProfile({ defaultSpiceLevel: sp })}
                      className={`h-9 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#9A3903] text-white'
                          : 'bg-[#FFF8F2] border border-[#EFE0D7] text-[#5C4A3F]'
                      }`}
                    >
                      {sp}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order day default (Supports Sunday Lecturer workflow) */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5C4A3F] flex items-center gap-1.5">
                <CalendarCheck className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>วันสั่งอาหารเริ่มต้น</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateCustomerProfile({ defaultOrderDay: 'today' })}
                  className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    activeOrderDay === 'today'
                      ? 'bg-[#24160E] text-white'
                      : 'bg-[#FFF8F2] border border-[#EFE0D7] text-[#5C4A3F]'
                  }`}
                >
                  วันปกติ (จันทร์-เสาร์)
                </button>
                <button
                  type="button"
                  onClick={() => updateCustomerProfile({ defaultOrderDay: 'sunday' })}
                  className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    activeOrderDay === 'sunday'
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-[#FFF8F2] border border-[#EFE0D7] text-[#5C4A3F]'
                  }`}
                >
                  วันอาทิตย์ (เฉพาะร้านเปิด)
                </button>
              </div>
            </div>
          </div>

          {/* Dietary & Allergy Note */}
          <div className="card-elevated p-5 space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                หมายเหตุประจำตัว & การแพ้อาหาร
              </h3>
              <p className="text-xs text-[#786256] mt-0.5">
                ระบบจะกรอกหมายเหตุนี้ให้อัตโนมัติเมื่อเลือกสั่งเมนูใหม่
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ALLERGY_CHIPS.map((chip) => {
                const selected = allergyInput.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleAllergyChip(chip)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#9A3903] text-white'
                        : 'bg-[#FFF6EC] border border-[#F5E0CE] text-[#5C4A3F]'
                    }`}
                  >
                    {selected ? `✓ ${chip}` : `+ ${chip}`}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                placeholder="เช่น แพ้กุ้ง, ไม่ใส่ผักชี..."
                className="flex-1 h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={() => updateCustomerProfile({ allergies: allergyInput.trim() })}
                className="h-10 px-4 rounded-xl bg-[#C85008] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="card-elevated p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#C85008]" />
              <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                การแจ้งเตือนคิวอาหาร
              </h3>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#24160E]">
                  แจ้งเตือนทันทีเมื่ออาหารพร้อมรับ
                </p>
                <p className="text-[11px] text-[#786256]">
                  แสดงป้ายสถานะสีเขียวและรายละเอียดช่อง Fast Track
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifyReady}
                onClick={() => updateCustomerProfile({ notifyReady: !notifyReady })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                  notifyReady ? 'bg-[#9A3903]' : 'bg-[#D4C0B6]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    notifyReady ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#F4E6DE]">
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#24160E]">
                  แจ้งเตือนความหนาแน่นโรงอาหารช่วงพีค
                </p>
                <p className="text-[11px] text-[#786256]">
                  แนะนำรอบเวลาว่างก่อนช่วงพักเที่ยง (11:45 - 12:30 น.)
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifyPeak}
                onClick={() => updateCustomerProfile({ notifyPeak: !notifyPeak })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                  notifyPeak ? 'bg-[#9A3903]' : 'bg-[#D4C0B6]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    notifyPeak ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts + Role Switch + Logout */}
          <div className="card-elevated p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setActiveCustomerTab('wallet')}
                className="h-11 px-2 rounded-xl bg-[#FFF6EC] border border-[#F5E0CE] text-[#9A3903] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>กระเป๋าเงิน</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveCustomerTab('queue')}
                className="h-11 px-2 rounded-xl bg-[#FFF6EC] border border-[#F5E0CE] text-[#9A3903] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Hourglass className="w-4 h-4 shrink-0" />
                <span>คิวของฉัน</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveCustomerTab('history')}
                className="h-11 px-2 rounded-xl bg-[#FFF6EC] border border-[#F5E0CE] text-[#9A3903] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ReceiptText className="w-4 h-4 shrink-0" />
                <span>ประวัติสั่ง</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#F4E6DE]">
              <button
                type="button"
                onClick={() => switchDemoRole('merchant')}
                className="h-10 px-3 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>ฝั่งร้านค้า</span>
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('admin')}
                className="h-10 px-3 rounded-xl bg-[#24160E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>ฝั่งแอดมิน</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="h-10 px-3 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-[#5C4A3F] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>รีเซ็ตเดโม</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="h-10 px-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
