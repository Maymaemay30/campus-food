import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ModalSheet } from '../ui/Common';

type LoginPortalView = 'choose' | 'customer' | 'merchant';

export const LoginScreen: React.FC = () => {
  const {
    stalls,
    setLastLoginPortal,
    login,
    loginDemoSSO,
    guestBrowse,
    registerDemo,
    showToast,
  } = useApp();

  // Show 2-way Buyer vs Seller selector first so Customer and Seller logins are clearly separated
  const [portalView, setPortalView] = useState<LoginPortalView>('choose');

  // Separate Customer form state
  const [customerPersona, setCustomerPersona] = useState<'student' | 'lecturer'>('student');
  const [customerId, setCustomerId] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [showCustomerPassword, setShowCustomerPassword] = useState(false);
  const [rememberCustomer, setRememberCustomer] = useState(true);

  // Separate Merchant (Seller) form state
  const [merchantStallId, setMerchantStallId] = useState(stalls[0]?.id ?? 'stall-a04');
  const [merchantRole, setMerchantRole] = useState<'owner' | 'chef'>('owner');
  const [merchantId, setMerchantId] = useState('');
  const [merchantPassword, setMerchantPassword] = useState('');
  const [showMerchantPassword, setShowMerchantPassword] = useState(false);
  const [rememberMerchant, setRememberMerchant] = useState(true);

  // Modals
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [regName, setRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRoleType, setRegRoleType] = useState('นักศึกษา');

  const [merchantApplyOpen, setMerchantApplyOpen] = useState(false);
  const [applyStallName, setApplyStallName] = useState('');
  const [applyOwnerName, setApplyOwnerName] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [applyLockCode, setApplyLockCode] = useState('');

  // Admin Email + 2FA OTP Security Modal state
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const [adminStep, setAdminStep] = useState<'email' | 'otp'>('email');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminOtpInput, setAdminOtpInput] = useState('');
  const [generatedAdminOtp, setGeneratedAdminOtp] = useState('482910');

  const [infoModal, setInfoModal] = useState<'terms' | 'privacy' | 'help' | null>(null);

  const selectedStall = stalls.find((s) => s.id === merchantStallId) ?? stalls[0];

  const openPortal = (next: 'customer' | 'merchant') => {
    setPortalView(next);
    setLastLoginPortal(next);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customerId.trim();
    if (!trimmed) {
      showToast('กรุณากรอกรหัสนักศึกษา หรืออีเมลมหาวิทยาลัย', 'error');
      return;
    }
    if (trimmed.toUpperCase().startsWith('STALL-') || trimmed.toUpperCase().startsWith('CHEF-')) {
      showToast(
        'รหัส STALL / CHEF ใช้สำหรับฝั่งคนขาย กรุณาเลือก "เข้าสู่ระบบคนขาย"',
        'error'
      );
      return;
    }
    login({
      role: 'customer',
      identifier: trimmed,
      rememberMe: rememberCustomer,
      persona: customerPersona,
    });
  };

  const handleMerchantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = merchantId.trim();
    if (!trimmed) {
      showToast('กรุณากรอกรหัสร้านค้า หรือบัญชีผู้จัดการร้าน', 'error');
      return;
    }
    if (trimmed.includes('@utcc.ac.th') || /^\d{8,}$/.test(trimmed)) {
      showToast(
        'รหัสนักศึกษาใช้สำหรับฝั่งคนซื้อ กรุณาเลือก "เข้าสู่ระบบคนซื้อ"',
        'error'
      );
      return;
    }
    login({
      role: 'merchant',
      identifier: trimmed,
      rememberMe: rememberMerchant,
      stallId: merchantStallId,
      merchantRole,
    });
  };

  const fillCustomerDemo = (persona: 'student' | 'lecturer' = 'student') => {
    openPortal('customer');
    setCustomerPersona(persona);
    if (persona === 'lecturer') {
      setCustomerId('PROF-SUN01');
      setCustomerPassword('sunday2026');
    } else {
      setCustomerId('66010123@utcc.ac.th');
      setCustomerPassword('demo1234');
    }
    showToast('กรอกบัญชีทดสอบฝั่งคนซื้อเรียบร้อย กดเข้าสู่ระบบได้เลย', 'info');
  };

  const fillMerchantDemo = (roleMode: 'owner' | 'chef' = 'owner') => {
    openPortal('merchant');
    setMerchantRole(roleMode);
    const lock = selectedStall?.lockCode ?? 'A04';
    setMerchantId(roleMode === 'chef' ? `CHEF-${lock}` : `STALL-${lock}`);
    setMerchantPassword(roleMode === 'chef' ? 'chef2026' : 'jaedum2026');
    showToast(
      roleMode === 'chef'
        ? `กรอกบัญชีทดสอบเชฟหน้าเตา (${lock}) เรียบร้อยแล้ว`
        : `กรอกบัญชีทดสอบเจ้าของร้าน (${lock}) เรียบร้อยแล้ว`,
      'info'
    );
  };

  const openAdminSecurityModal = () => {
    setAdminStep('email');
    setAdminOtpInput('');
    setAdminAuthOpen(true);
  };

  const handleAdminEmailStep = (e: React.FormEvent) => {
    e.preventDefault();
    const email = adminEmail.trim().toLowerCase();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isAuthorizedDomain =
      email.endsWith('@utcc.ac.th') || email.endsWith('@canteen.admin.th');

    if (!isValidEmail) {
      showToast('กรุณากรอกอีเมลผู้ดูแลระบบให้ถูกต้อง', 'error');
      return;
    }
    if (!isAuthorizedDomain) {
      showToast(
        'อนุญาตเฉพาะอีเมลองค์กรที่ได้รับสิทธิ์แอดมิน (@utcc.ac.th หรือ @canteen.admin.th)',
        'error'
      );
      return;
    }
    if (adminPassword.trim().length < 6) {
      showToast('กรุณากรอกรหัสผ่านผู้ดูแลระบบอย่างน้อย 6 ตัวอักษร', 'error');
      return;
    }
    const nextOtp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedAdminOtp(nextOtp);
    setAdminOtpInput('');
    setAdminStep('otp');
    showToast(`ส่งรหัสยืนยัน OTP ไปยังอีเมล ${email} แล้ว`, 'info');
  };

  const handleAdminOtpStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminOtpInput.trim() !== generatedAdminOtp) {
      showToast('รหัส OTP 6 หลักไม่ถูกต้อง กรุณาตรวจสอบในอีเมลอีกครั้ง', 'error');
      return;
    }
    setAdminAuthOpen(false);
    login({ role: 'admin', identifier: adminEmail.trim().toLowerCase(), rememberMe: false });
  };

  const isMerchantPortal = portalView === 'merchant';

  return (
    <div className="min-h-dvh bg-[#FDF2ED] flex flex-col items-center justify-center px-4 py-8 sm:py-10">
      <div className="w-full max-w-[460px] lg:max-w-5xl lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center">
        {/* Top / Left Brand Identity */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left mb-6 lg:mb-0">
          <div
            className={`w-16 h-16 rounded-2xl text-white flex items-center justify-center shadow-lg mb-3.5 transition-colors ${
              isMerchantPortal
                ? 'bg-[#24160E] shadow-[#24160E]/20'
                : 'bg-[#D84E06] shadow-[#D84E06]/25'
            }`}
          >
            {isMerchantPortal ? (
              <Store className="w-8 h-8" />
            ) : (
              <Utensils className="w-8 h-8" />
            )}
          </div>

          <span
            className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-bold tracking-wide mb-2.5 ${
              isMerchantPortal
                ? 'bg-[#24160E] text-[#FDE6D8]'
                : 'bg-[#FCE5D8] text-[#B44306]'
            }`}
          >
            {portalView === 'merchant'
              ? 'SELLER & KITCHEN LOGIN'
              : portalView === 'customer'
              ? 'BUYER LOGIN PORTAL'
              : 'CAMPUS FOOD PRE-ORDER'}
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F120B] tracking-tight">
            {portalView === 'merchant'
              ? 'เข้าสู่ระบบฝั่งคนขาย (ร้านค้า)'
              : portalView === 'customer'
              ? 'เข้าสู่ระบบฝั่งคนซื้อ (ลูกค้า)'
              : 'ระบบจองคิวโรงอาหาร'}
          </h1>

          {/* Desktop Quick Role Presets */}
          <div className="hidden lg:block w-full mt-7 space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-[#F3E4DC] space-y-3">
              <div>
                <p className="text-[11px] font-bold text-[#D84E06] mb-2">
                  เข้าสู่ระบบด่วน · ฝั่งคนซื้อ (ลูกค้า)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillCustomerDemo('student')}
                    className="px-3 py-2 rounded-xl bg-[#FDF7F4] border border-[#EFE0D7] text-xs font-semibold text-[#24160E] hover:border-[#D84E06] cursor-pointer"
                  >
                    คนซื้อ: นักศึกษา
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCustomerDemo('lecturer')}
                    className="px-3 py-2 rounded-xl bg-[#FDF7F4] border border-[#EFE0D7] text-xs font-semibold text-[#24160E] hover:border-[#D84E06] cursor-pointer"
                  >
                    คนซื้อ: อาจารย์อาทิตย์
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-[#F4E6DE]">
                <p className="text-[11px] font-bold text-[#24160E] mb-2">
                  เข้าสู่ระบบด่วน · ฝั่งคนขาย (ร้านค้า) & แอดมิน
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillMerchantDemo('owner')}
                    className="px-3 py-2 rounded-xl bg-[#FFF6EC] border border-[#EBD6C5] text-xs font-semibold text-[#9A3903] hover:border-[#9A3903] cursor-pointer"
                  >
                    คนขาย: เจ้าของร้าน ({selectedStall?.lockCode ?? 'A04'})
                  </button>
                  <button
                    type="button"
                    onClick={() => fillMerchantDemo('chef')}
                    className="px-3 py-2 rounded-xl bg-[#FFF6EC] border border-[#EBD6C5] text-xs font-semibold text-[#9A3903] hover:border-[#9A3903] cursor-pointer"
                  >
                    คนขาย: เชฟหน้าเตา
                  </button>
                </div>
                <button
                  type="button"
                  onClick={openAdminSecurityModal}
                  className="mt-2 w-full px-3 py-2 rounded-xl bg-[#24160E] text-white text-xs font-semibold hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>ผู้ดูแลระบบ (ยืนยันอีเมล Admin)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Separate Buyer & Seller Login Flow */}
        <div className="lg:col-span-7 w-full space-y-5">
          {portalView === 'choose' ? (
            /* ================= PORTAL GATE: SEPARATED BUYER vs SELLER ================= */
            <div className="space-y-4">
              <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_10px_32px_-8px_rgba(120,48,12,0.08)] border border-[#F5E7E0] space-y-4">
                <div className="text-center sm:text-left">
                  <h2 className="text-lg font-bold text-[#24160E]">
                    เข้าสู่ระบบ
                  </h2>
                  <p className="text-xs text-[#786256] mt-0.5">
                    กรุณาเลือกประเภทบัญชีที่ต้องการเข้าใช้งาน
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Card 1: Buyer Login */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#FFF8F3] to-[#FCEEE5] border-2 border-[#F2CBB4] p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-[#D84E06] text-white flex items-center justify-center shadow-sm">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-white text-[#D84E06] text-[11px] font-bold">
                          ฝั่งคนซื้อ
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#24160E]">
                        เข้าสู่ระบบคนซื้อ (ลูกค้า)
                      </h3>
                      <p className="text-xs text-[#6B5448] leading-relaxed">
                        สำหรับนักศึกษา อาจารย์ และบุคลากร สั่งอาหารล่วงหน้า เลือกรอบรับ Fast Track และเช็กคิว
                      </p>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => openPortal('customer')}
                        className="w-full h-11 rounded-xl bg-[#D84E06] hover:bg-[#B83E03] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span>ไปหน้าล็อกอินคนซื้อ</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={guestBrowse}
                        className="w-full h-9 rounded-xl bg-white/80 hover:bg-white text-[#9A3903] text-xs font-semibold cursor-pointer"
                      >
                        เข้าชมร้านค้าก่อนล็อกอิน
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Seller Login */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#FFF9F4] to-[#F3E5D8] border-2 border-[#D7B9A4] p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-[#24160E] text-white flex items-center justify-center shadow-sm">
                          <Store className="w-5 h-5" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#24160E] text-[#FDE6D8] text-[11px] font-bold">
                          ฝั่งคนขาย
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#24160E]">
                        เข้าสู่ระบบคนขาย (ร้านค้า)
                      </h3>
                      <p className="text-xs text-[#6B5448] leading-relaxed">
                        สำหรับเจ้าของร้าน แคชเชียร์ และเชฟหน้าเตา รับคิวออเดอร์ จัดการสต็อกเมนู และดูยอดขาย
                      </p>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => openPortal('merchant')}
                        className="w-full h-11 rounded-xl bg-[#24160E] hover:bg-[#3A2418] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span>ไปหน้าล็อกอินคนขาย</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMerchantApplyOpen(true)}
                        className="w-full h-9 rounded-xl bg-white/80 hover:bg-white text-[#5C4A3F] text-xs font-semibold cursor-pointer"
                      >
                        สมัครเปิดร้านค้าโรงอาหาร
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[24px] overflow-hidden shadow-[0_10px_32px_-8px_rgba(120,48,12,0.08)] border border-[#F5E7E0]">
              {/* Top Navigation Bar inside Login Card */}
              <div
                className={`px-4 py-3 flex items-center justify-between gap-2 border-b ${
                  isMerchantPortal
                    ? 'bg-[#24160E] text-white border-[#3B261A]'
                    : 'bg-[#FFF5EE] text-[#24160E] border-[#F3E2D8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPortalView('choose')}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                    isMerchantPortal
                      ? 'text-[#FDE6D8] hover:text-white'
                      : 'text-[#9A3903] hover:text-[#D84E06]'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>ย้อนกลับ</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPortal(isMerchantPortal ? 'customer' : 'merchant')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                      isMerchantPortal
                        ? 'bg-white/15 text-white hover:bg-white/25'
                        : 'bg-[#24160E] text-white hover:opacity-90'
                    }`}
                  >
                    {isMerchantPortal ? 'สลับไปล็อกอินคนซื้อ' : 'สลับไปล็อกอินคนขาย'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortalView('choose')}
                    aria-label="ออกจากหน้านี้"
                    title="ออกจากหน้านี้"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isMerchantPortal
                        ? 'bg-white/15 text-white hover:bg-white/25'
                        : 'bg-white border border-[#EFE0D7] text-[#5C4A3F] hover:text-red-600'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ================= BUYER (CUSTOMER) LOGIN FORM ================= */}
              {!isMerchantPortal ? (
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#24160E]">
                        เข้าสู่ระบบฝั่งคนซื้อ (ผู้รับบริการ)
                      </h2>
                      <p className="text-xs text-[#786256]">
                        สั่งอาหารล่วงหน้าและรับบัตรคิวช่อง Fast Track
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#FCEEE8] text-[#C85008] text-[11px] font-bold">
                      ฝั่งคนซื้อ
                    </span>
                  </div>

                  {/* Buyer Persona Toggle */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FFF7F2] border border-[#F3E2D8] mb-4">
                    <button
                      type="button"
                      onClick={() => setCustomerPersona('student')}
                      className={`h-9 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        customerPersona === 'student'
                          ? 'bg-white text-[#D84E06] shadow-xs'
                          : 'text-[#786256]'
                      }`}
                    >
                      นักศึกษา / บุคลากร
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerPersona('lecturer')}
                      className={`h-9 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        customerPersona === 'lecturer'
                          ? 'bg-white text-[#0284C7] shadow-xs'
                          : 'text-[#786256]'
                      }`}
                    >
                      อาจารย์ (รอบวันอาทิตย์)
                    </button>
                  </div>

                  <form onSubmit={handleCustomerSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[#24160E] mb-1.5">
                        {customerPersona === 'lecturer'
                          ? 'รหัสอาจารย์ หรือ อีเมลบุคลากร'
                          : 'รหัสนักศึกษา หรือ อีเมลมหาวิทยาลัย'}
                      </label>
                      <input
                        type="text"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        placeholder={
                          customerPersona === 'lecturer'
                            ? 'เช่น PROF-SUN01 หรือ wipada.s@utcc.ac.th'
                            : 'เช่น 66010123 หรือ name@utcc.ac.th'
                        }
                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#E6DCD6] text-sm text-[#24160E] placeholder:text-[#B5A399] focus:outline-none focus:border-[#D84E06] focus:ring-2 focus:ring-[#D84E06]/15 transition-all"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-sm font-bold text-[#24160E]">รหัสผ่าน</label>
                        <button
                          type="button"
                          onClick={() => setForgotOpen(true)}
                          className="text-xs font-bold text-[#D84E06] hover:underline cursor-pointer"
                        >
                          ลืมรหัสผ่าน?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showCustomerPassword ? 'text' : 'password'}
                          value={customerPassword}
                          onChange={(e) => setCustomerPassword(e.target.value)}
                          placeholder="กรอกรหัสผ่านผู้รับบริการ"
                          className="w-full h-12 pl-4 pr-12 rounded-xl bg-white border border-[#E6DCD6] text-sm text-[#24160E] placeholder:text-[#B5A399] focus:outline-none focus:border-[#D84E06] focus:ring-2 focus:ring-[#D84E06]/15 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCustomerPassword(!showCustomerPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#9A877D] hover:text-[#24160E]"
                          aria-label={showCustomerPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                        >
                          {showCustomerPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={rememberCustomer}
                          onClick={() => setRememberCustomer(!rememberCustomer)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            rememberCustomer
                              ? 'bg-[#D84E06] text-white'
                              : 'bg-white border border-[#D4C0B6]'
                          }`}
                        >
                          {rememberCustomer && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>
                        <span className="text-sm text-[#24160E]">จำการเข้าสู่ระบบเครื่องนี้</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => fillCustomerDemo(customerPersona)}
                        className="lg:hidden text-xs font-semibold text-[#D84E06] underline cursor-pointer"
                      >
                        กรอกเดโมคนซื้อ
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-[#D84E06] hover:bg-[#B83E03] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#D84E06]/25 transition-all cursor-pointer"
                    >
                      <span>เข้าสู่ระบบคนซื้อเพื่อสั่งอาหาร</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="relative my-5 flex items-center justify-center">
                    <div className="border-t border-[#F2E6DF] w-full" />
                    <span className="bg-white px-3 text-xs text-[#8B766A] whitespace-nowrap">
                      หรือเข้าสู่ระบบด้วยบัญชีมหาวิทยาลัย
                    </span>
                    <div className="border-t border-[#F2E6DF] w-full" />
                  </div>

                  {/* Student/Staff SSO Demo Button */}
                  <button
                    type="button"
                    onClick={() => loginDemoSSO('customer')}
                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#E6DCD6] hover:border-[#D84E06] text-sm font-bold text-[#24160E] flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <GraduationCap className="w-5 h-5 text-[#D84E06] shrink-0" />
                    <span>เข้าสู่ระบบด้วย CMU / UTCC Plus+ SSO</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#9A3903] text-[10px] font-bold">
                      เดโม
                    </span>
                  </button>

                  <div className="mt-5 text-center space-y-2">
                    <button
                      type="button"
                      onClick={guestBrowse}
                      className="text-sm font-bold text-[#D84E06] hover:underline cursor-pointer"
                    >
                      เข้าชมร้านค้าและเมนูก่อนเข้าสู่ระบบ
                    </button>
                    <p className="text-xs text-[#786256]">
                      ยังไม่มีบัญชีคนซื้อ?{' '}
                      <button
                        type="button"
                        onClick={() => setRegisterOpen(true)}
                        className="font-bold text-[#D84E06] hover:underline cursor-pointer"
                      >
                        ลงทะเบียนผู้รับบริการใหม่
                      </button>
                    </p>
                  </div>
                </div>
              ) : (
                /* ================= SELLER (MERCHANT) LOGIN FORM ================= */
                <div className="p-5 sm:p-7 bg-gradient-to-b from-[#FFFDFB] to-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#24160E]">
                        เข้าสู่ระบบฝั่งคนขาย (ร้านค้าโรงอาหาร)
                      </h2>
                      <p className="text-xs text-[#786256]">
                        รับออเดอร์สด คุมสต็อกเมนู และดูสรุปยอดขายร้าน
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#24160E] text-[#FDE6D8] text-[11px] font-bold">
                      ฝั่งคนขาย
                    </span>
                  </div>

                  {/* Staff Role Toggle (Owner vs Chef/Sous-Chef) */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F7ECE4] border border-[#EBD6C8] mb-4">
                    <button
                      type="button"
                      onClick={() => setMerchantRole('owner')}
                      className={`h-10 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        merchantRole === 'owner'
                          ? 'bg-[#24160E] text-white shadow-xs'
                          : 'text-[#5C4A3F]'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>เจ้าของร้าน / แคชเชียร์</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMerchantRole('chef')}
                      className={`h-10 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        merchantRole === 'chef'
                          ? 'bg-[#9A3903] text-white shadow-xs'
                          : 'text-[#5C4A3F]'
                      }`}
                    >
                      <ChefHat className="w-3.5 h-3.5" />
                      <span>เชฟ / ผู้ช่วยกุ๊ก</span>
                    </button>
                  </div>

                  <form onSubmit={handleMerchantSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[#24160E] mb-1.5">
                        เลือกร้านค้า / ล็อคประจำร้าน
                      </label>
                      <select
                        value={merchantStallId}
                        onChange={(e) => setMerchantStallId(e.target.value)}
                        className="w-full h-12 px-3.5 rounded-xl bg-white border border-[#E6DCD6] text-sm font-semibold text-[#24160E] focus:outline-none focus:border-[#9A3903]"
                      >
                        {stalls.map((st) => (
                          <option key={st.id} value={st.id}>
                            ล็อค {st.lockCode} · ร้าน{st.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#24160E] mb-1.5">
                        {merchantRole === 'chef'
                          ? 'รหัสพนักงานครัว (Chef ID)'
                          : 'รหัสร้านค้า หรือ บัญชีผู้ประกอบการ'}
                      </label>
                      <input
                        type="text"
                        value={merchantId}
                        onChange={(e) => setMerchantId(e.target.value)}
                        placeholder={
                          merchantRole === 'chef'
                            ? `เช่น CHEF-${selectedStall?.lockCode ?? 'A04'}`
                            : `เช่น STALL-${selectedStall?.lockCode ?? 'A04'}`
                        }
                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#E6DCD6] text-sm text-[#24160E] placeholder:text-[#B5A399] focus:outline-none focus:border-[#9A3903] focus:ring-2 focus:ring-[#9A3903]/15 transition-all"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-sm font-bold text-[#24160E]">
                          {merchantRole === 'chef'
                            ? 'PIN เข้าห้องครัวหน้าเตา'
                            : 'รหัสผ่านร้านค้า'}
                        </label>
                        <button
                          type="button"
                          onClick={() => setForgotOpen(true)}
                          className="text-xs font-bold text-[#9A3903] hover:underline cursor-pointer"
                        >
                          ลืมรหัส PIN ร้านค้า?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showMerchantPassword ? 'text' : 'password'}
                          value={merchantPassword}
                          onChange={(e) => setMerchantPassword(e.target.value)}
                          placeholder={
                            merchantRole === 'chef'
                              ? 'กรอก PIN หน้าเตา (4-8 หลัก)'
                              : 'กรอกรหัสผ่านผู้จัดการร้าน'
                          }
                          className="w-full h-12 pl-4 pr-12 rounded-xl bg-white border border-[#E6DCD6] text-sm text-[#24160E] placeholder:text-[#B5A399] focus:outline-none focus:border-[#9A3903] focus:ring-2 focus:ring-[#9A3903]/15 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowMerchantPassword(!showMerchantPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#9A877D] hover:text-[#24160E]"
                          aria-label={showMerchantPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                        >
                          {showMerchantPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={rememberMerchant}
                          onClick={() => setRememberMerchant(!rememberMerchant)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            rememberMerchant
                              ? 'bg-[#24160E] text-white'
                              : 'bg-white border border-[#D4C0B6]'
                          }`}
                        >
                          {rememberMerchant && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>
                        <span className="text-sm text-[#24160E]">จำเครื่องขายหน้าร้านนี้</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => fillMerchantDemo(merchantRole)}
                        className="lg:hidden text-xs font-semibold text-[#9A3903] underline cursor-pointer"
                      >
                        กรอกเดโมคนขาย
                      </button>
                    </div>

                    <button
                      type="submit"
                      className={`w-full h-12 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-[0.99] ${
                        merchantRole === 'chef'
                          ? 'bg-[#9A3903] hover:bg-[#7D2E03] shadow-[#9A3903]/25'
                          : 'bg-[#24160E] hover:bg-[#3A2418] shadow-[#24160E]/20'
                      }`}
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>
                        {merchantRole === 'chef'
                          ? `เข้าสู่โหมดเชฟหน้าเตา (${selectedStall?.lockCode ?? 'A04'})`
                          : `เข้าสู่ระบบคนขาย · ร้าน${selectedStall?.name ?? ''}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="mt-5 rounded-2xl bg-[#FFF6EC] border border-[#F2DEC9] p-3.5 text-xs text-[#5C4A3F] space-y-2">
                    <p className="font-bold text-[#9A3903]">
                      บัญชีคนขายแยกออกจากบัญชีคนซื้อโดยสมบูรณ์
                    </p>
                    <p>
                      ผู้ประกอบการร้านค้าที่ยังไม่มีรหัสล็อคอาหาร กรุณายื่นคำขอเปิดร้านกับสหกรณ์โรงอาหาร
                    </p>
                    <button
                      type="button"
                      onClick={() => setMerchantApplyOpen(true)}
                      className="font-bold text-[#24160E] underline hover:text-[#9A3903] cursor-pointer"
                    >
                      สมัครเปิดร้านค้าโรงอาหาร / ขอรับรหัสร้าน →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Density Card */}
          <div className="bg-white rounded-[20px] p-4 shadow-[0_6px_20px_-6px_rgba(120,48,12,0.06)] border border-[#F5E7E0] flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#24160E]">โรงอาหารกลาง 1 (มหาวิทยาลัย)</p>
              <p className="text-xs text-[#786256] mt-0.5 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E57347] shrink-0" />
                อัปเดตแบบเรียลไทม์ (คนรอประมาณ ~650 คน)
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#FCE2D2] text-[#A83E04] text-center shrink-0">
              <div className="text-[11px] font-semibold">ปานกลาง</div>
              <div className="text-sm font-bold tabular-nums">65%</div>
            </div>
          </div>

          {/* Footer Links */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#786256]">
            <button type="button" onClick={() => setInfoModal('terms')} className="hover:text-[#24160E]">
              เงื่อนไขการใช้งาน
            </button>
            <span aria-hidden="true">•</span>
            <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-[#24160E]">
              นโยบายความเป็นส่วนตัว
            </button>
            <span aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setInfoModal('help')}
              className="hover:text-[#24160E] inline-flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              ช่วยเหลือ
            </button>
            <span aria-hidden="true">•</span>
            <button
              type="button"
              onClick={openAdminSecurityModal}
              className="font-semibold text-[#9A3903] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>ผู้ดูแลระบบ (Admin)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password / PIN Modal */}
      <ModalSheet
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title={isMerchantPortal ? 'กู้คืนรหัสผ่าน / PIN ร้านค้า' : 'กู้คืนรหัสผ่านผู้รับบริการ'}
        subtitle={
          isMerchantPortal
            ? 'ระบุรหัสร้านค้าหรืออีเมลเจ้าของร้านเพื่อรับรหัสยืนยันจากสหกรณ์โรงอาหาร'
            : 'ระบุรหัสนักศึกษา/บุคลากร หรืออีเมลมหาวิทยาลัยเพื่อส่งลิงก์รีเซ็ต'
        }
      >
        <div className="space-y-4">
          <input
            type="text"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder={isMerchantPortal ? 'เช่น STALL-A04 หรือเบอร์ร้านค้า' : 'name@utcc.ac.th'}
            className="w-full h-11 px-4 rounded-xl border border-[#E5D6CE] text-sm"
          />
          <button
            type="button"
            onClick={() => {
              showToast(
                isMerchantPortal
                  ? 'ส่งคำขอรีเซ็ต PIN ร้านค้าไปยังสหกรณ์โรงอาหารแล้ว (โหมดเดโม)'
                  : 'ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลแล้ว (โหมดเดโม)',
                'success'
              );
              setForgotOpen(false);
            }}
            className="w-full h-11 rounded-xl bg-[#D84E06] text-white font-semibold text-sm cursor-pointer"
          >
            ส่งคำขอกู้คืนรหัส
          </button>
        </div>
      </ModalSheet>

      {/* Customer Register Modal */}
      <ModalSheet
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="ลงทะเบียนผู้รับบริการใหม่ (คนซื้อ)"
        subtitle="สมัครใช้งานฝั่งลูกค้า (นักศึกษา / อาจารย์ / บุคลากร)"
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#24160E]">สถานะผู้ใช้งาน</label>
            <select
              value={regRoleType}
              onChange={(e) => setRegRoleType(e.target.value)}
              className="w-full h-11 px-3 mt-1 rounded-xl border border-[#E5D6CE] text-sm bg-white"
            >
              <option value="นักศึกษา">นักศึกษา</option>
              <option value="อาจารย์ผู้สอนวันอาทิตย์">อาจารย์ผู้สอน (รวมรอบวันอาทิตย์)</option>
              <option value="บุคลากร">บุคลากร</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#24160E]">ชื่อ-นามสกุล</label>
            <input
              type="text"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="เช่น สมหญิง ตั้งใจเรียน"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#24160E]">รหัสนักศึกษา / รหัสบุคลากร</label>
            <input
              type="text"
              value={regId}
              onChange={(e) => setRegId(e.target.value)}
              placeholder="เช่น 67010999"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#24160E]">เบอร์โทรศัพท์ติดต่อรับอาหาร</label>
            <input
              type="tel"
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="08X-XXX-XXXX"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              registerDemo(regName, regId, regPhone, regRoleType);
              setRegisterOpen(false);
            }}
            className="w-full h-11 mt-2 rounded-xl bg-[#D84E06] text-white font-semibold text-sm cursor-pointer"
          >
            ยืนยันลงทะเบียนและเข้าใช้งาน
          </button>
        </div>
      </ModalSheet>

      {/* Merchant Onboarding Request Modal */}
      <ModalSheet
        open={merchantApplyOpen}
        onClose={() => setMerchantApplyOpen(false)}
        title="สมัครเปิดร้านค้าโรงอาหาร (คนขาย)"
        subtitle="สำหรับผู้ประกอบการร้านอาหารภายในโรงอาหารกลาง (โหมดเดโม)"
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#24160E]">ชื่อร้านอาหาร</label>
            <input
              type="text"
              value={applyStallName}
              onChange={(e) => setApplyStallName(e.target.value)}
              placeholder="เช่น ข้าวมันไก่ป้าศรี"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-[#24160E]">รหัสล็อคร้านค้า</label>
              <input
                type="text"
                value={applyLockCode}
                onChange={(e) => setApplyLockCode(e.target.value)}
                placeholder="เช่น B08"
                className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#24160E]">เบอร์ติดต่อเจ้าของร้าน</label>
              <input
                type="tel"
                value={applyPhone}
                onChange={(e) => setApplyPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#24160E]">ชื่อ-นามสกุล เจ้าของร้าน</label>
            <input
              type="text"
              value={applyOwnerName}
              onChange={(e) => setApplyOwnerName(e.target.value)}
              placeholder="เช่น นางศรีสุดา ใจดี"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!applyStallName.trim() || !applyOwnerName.trim()) {
                showToast('กรุณากรอกชื่อร้านและชื่อเจ้าของร้าน', 'error');
                return;
              }
              showToast(
                `ส่งคำขอเปิดบัญชีร้าน "${applyStallName}" ไปยังผู้ดูแลระบบโรงอาหารเรียบร้อยแล้ว`,
                'success'
              );
              setMerchantApplyOpen(false);
              setApplyStallName('');
              setApplyOwnerName('');
              setApplyPhone('');
              setApplyLockCode('');
            }}
            className="w-full h-11 mt-2 rounded-xl bg-[#24160E] text-white font-semibold text-sm cursor-pointer"
          >
            ส่งคำขอรับรหัสร้านค้า
          </button>
        </div>
      </ModalSheet>

      {/* Terms / Privacy / Help Modal */}
      <ModalSheet
        open={infoModal !== null}
        onClose={() => setInfoModal(null)}
        title={
          infoModal === 'terms'
            ? 'เงื่อนไขการใช้งาน'
            : infoModal === 'privacy'
            ? 'นโยบายความเป็นส่วนตัว'
            : 'ศูนย์ช่วยเหลือโรงอาหาร'
        }
      >
        <div className="text-sm text-[#5C4A3F] space-y-2.5 leading-relaxed">
          {infoModal === 'help' ? (
            <>
              <p>
                หากพบปัญหาคิวอาหารหรือรหัสผ่านร้านค้า ติดต่อจุดประชาสัมพันธ์โรงอาหารกลาง 1 หรือโทร 02-697-6000 ต่อ 1204
              </p>
              <p className="p-3 rounded-xl bg-[#FFF8F3] border border-[#F0D9CC] text-xs text-[#9A3903]">
                หมายเหตุ: ระบบแยกบัญชีคนซื้อและบัญชีคนขายออกจากกัน เพื่อความปลอดภัยของข้อมูลสต็อก ยอดขาย และลำดับคิวอาหาร
              </p>
            </>
          ) : (
            <p>
              ระบบจองคิวโรงอาหาร (Campus Food Pre-Order) ใช้ข้อมูลรหัสผู้ใช้งาน ชื่อ และเบอร์โทรศัพท์เพื่อการระบุตัวตนและแจ้งเตือนสถานะคิวอาหารในโรงอาหารมหาวิทยาลัยเท่านั้น
            </p>
          )}
        </div>
      </ModalSheet>
      {/* Admin Email Security Login & 2FA OTP Modal */}
      <ModalSheet
        open={adminAuthOpen}
        onClose={() => setAdminAuthOpen(false)}
        title="เข้าสู่ระบบผู้ดูแลระบบ (Admin Security)"
        subtitle={
          adminStep === 'email'
            ? 'ต้องยืนยันตัวตนด้วยอีเมลองค์กรที่ได้รับสิทธิ์และรหัสผ่านแอดมิน'
            : `กรอกรหัส OTP 6 หลักที่ส่งไปยังอีเมล ${adminEmail}`
        }
      >
        {adminStep === 'email' ? (
          <form onSubmit={handleAdminEmailStep} className="space-y-3.5">
            <div className="rounded-xl bg-[#FFF8F3] border border-[#F0D9CC] p-3 text-xs text-[#785328] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#9A3903] shrink-0 mt-0.5" />
              <span>
                จำกัดสิทธิ์เฉพาะอีเมลผู้ดูแลระบบ (<strong className="text-[#9A3903]">@utcc.ac.th</strong> หรือ{' '}
                <strong className="text-[#9A3903]">@canteen.admin.th</strong>) พร้อมยืนยัน OTP ทางอีเมลทุกครั้ง
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24160E]">อีเมลผู้ดูแลระบบ (Admin Email)</label>
              <div className="relative mt-1">
                <Mail className="w-4 h-4 text-[#8B766A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@utcc.ac.th"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5D6CE] text-sm focus:outline-none focus:border-[#24160E]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24160E]">รหัสผ่านแอดมิน</label>
              <div className="relative mt-1">
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านความปลอดภัย"
                  className="w-full h-11 pl-4 pr-11 rounded-xl border border-[#E5D6CE] text-sm focus:outline-none focus:border-[#24160E]"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword(!showAdminPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#8B766A]"
                  aria-label={showAdminPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setAdminEmail('admin@utcc.ac.th');
                  setAdminPassword('Admin@2026');
                  showToast('กรอกอีเมลแอดมินทดสอบแล้ว กดรับรหัส OTP ได้เลย', 'info');
                }}
                className="font-semibold text-[#9A3903] underline cursor-pointer"
              >
                กรอกอีเมลแอดมินทดสอบ
              </button>
              <span className="text-[#8B766A]">2FA Email Verification</span>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#24160E] hover:bg-[#3A2418] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>ส่งรหัสยืนยัน OTP ไปยังอีเมล</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleAdminOtpStep} className="space-y-3.5">
            <div className="rounded-xl bg-[#EEF7FF] border border-[#C7E0F9] p-3 text-xs text-[#0369A1] space-y-1">
              <p className="font-bold">ส่งรหัส OTP ยืนยันความปลอดภัยแล้ว (โหมดเดโม)</p>
              <p>
                อีเมลปลายทาง: <strong>{adminEmail}</strong>
              </p>
              <p>
                รหัส OTP สำหรับทดสอบ: <strong className="text-sm tabular-nums">{generatedAdminOtp}</strong>
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24160E]">รหัสยืนยัน 6 หลัก (Email OTP)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={adminOtpInput}
                onChange={(e) => setAdminOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="กรอกรหัส OTP 6 หลัก"
                className="w-full h-12 px-4 mt-1 rounded-xl border border-[#E5D6CE] text-center text-lg font-bold tracking-[0.35em] tabular-nums focus:outline-none focus:border-[#24160E]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAdminStep('email')}
                className="h-11 px-4 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold text-[#5C4A3F] cursor-pointer"
              >
                เปลี่ยนอีเมล
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-[#24160E] hover:bg-[#3A2418] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>ยืนยันและเข้าสู่ระบบ Admin</span>
              </button>
            </div>
          </form>
        )}
      </ModalSheet>
    </div>
  );
};
