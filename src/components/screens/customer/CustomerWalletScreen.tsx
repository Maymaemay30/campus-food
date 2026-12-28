import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ImagePlus,
  Info,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  Trash2,
  User,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PAYMENT_QR_CONFIG } from '../../../data/mockData';
import { compressImageToDataUrl } from '../../../lib/slipUtils';
import { ModalSheet } from '../../ui/Common';

export const CustomerWalletScreen: React.FC = () => {
  const {
    session,
    walletBalance,
    pendingTopUpTotal,
    walletTransactions,
    requestWalletTopUp,
    setActiveCustomerTab,
    switchDemoRole,
    resetDemoData,
    logout,
    showToast,
  } = useApp();

  const [topUpOpen, setTopUpOpen] = useState(false);
  const [amountInput, setAmountInput] = useState<string>('100');
  const [transferRef, setTransferRef] = useState<string>('');
  const [slipDataUrl, setSlipDataUrl] = useState<string | undefined>(undefined);
  const [slipFileName, setSlipFileName] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const openTopUpModal = (presetAmount?: number) => {
    if (presetAmount) setAmountInput(String(presetAmount));
    setTransferRef('');
    setSlipDataUrl(undefined);
    setSlipFileName(undefined);
    setTopUpOpen(true);
  };

  const handleCopyRef = () => {
    navigator.clipboard?.writeText(PAYMENT_QR_CONFIG.referenceNo);
    showToast(`คัดลอกเลขที่อ้างอิง ${PAYMENT_QR_CONFIG.referenceNo} แล้ว`, 'success');
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await compressImageToDataUrl(file, 640, 0.72);
      setSlipDataUrl(dataUrl);
      setSlipFileName(file.name);
      showToast('แนบสลิปเติมเงินเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์รูปสลิปได้ กรุณาลองอีกครั้ง', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      showToast('กรุณาระบุจำนวนเงินที่ต้องการเติมให้ถูกต้อง', 'error');
      return;
    }
    if (!slipDataUrl && !transferRef.trim()) {
      showToast('กรุณาแนบรูปสลิปการโอน หรือกรอกเลขอ้างอิงสลิปก่อนส่งคำขอ', 'error');
      return;
    }
    requestWalletTopUp({
      amount: numeric,
      transferRef: transferRef.trim() || undefined,
      slipDataUrl,
      slipFileName,
    });
    setTopUpOpen(false);
  };

  const statusBadge = (status: 'confirmed' | 'pending' | 'rejected') => {
    if (status === 'confirmed') {
      return {
        label: 'ยืนยันแล้ว',
        cls: 'bg-emerald-50 text-emerald-700',
        Icon: CheckCircle2,
      };
    }
    if (status === 'pending') {
      return {
        label: 'รอตรวจสอบ',
        cls: 'bg-amber-50 text-amber-800',
        Icon: Clock,
      };
    }
    return {
      label: 'ปฏิเสธ',
      cls: 'bg-red-50 text-red-700',
      Icon: XCircle,
    };
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-[#24160E]">กระเป๋าเงินจริง & บัญชีผู้ใช้</h1>
        <p className="text-xs text-[#786256] mt-0.5">
          แสดงเฉพาะยอดเงินจริงที่โอนเข้าและได้รับการยืนยันสลิปแล้วในระบบ
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Wallet Hero Card */}
        <section className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#C85008] to-[#8C3302] text-white p-5 sm:p-6 shadow-lg shadow-[#C85008]/20 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-white/80">Campus Wallet</p>
                <p className="text-sm font-bold">ยอดเงินจริงในระบบ</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
              Verified Ledger
            </span>
          </div>

          <div>
            <p className="text-xs text-white/80">ยอดเงินจริงคงเหลือ (ยืนยันแล้ว)</p>
            <p className="text-3xl sm:text-4xl font-bold tabular-nums mt-1">
              ฿{walletBalance.toFixed(2)}
            </p>
            {pendingTopUpTotal > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/15 text-xs font-semibold tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                รอแอดมินยืนยันสลิป +฿{pendingTopUpTotal.toFixed(2)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-2">
              {[50, 100, 300, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => openTopUpModal(amt)}
                  className="h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center justify-center gap-0.5 transition-colors cursor-pointer tabular-nums"
                >
                  <Plus className="w-3 h-3" />
                  <span>฿{amt}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openTopUpModal()}
              className="w-full h-11 rounded-xl bg-white text-[#9A3903] hover:bg-[#FFF5EC] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>สแกน QR เติมเงินจริง / แนบสลิป</span>
            </button>
          </div>
        </section>

        {/* Profile & Ledger */}
        <section className="lg:col-span-7 space-y-4">
          {/* Transparency Notice about personal bank API */}
          <div className="rounded-2xl bg-[#FFF8EB] border border-[#F5D69E] p-3.5 flex items-start gap-2.5 text-xs text-[#6B4214] leading-relaxed">
            <Info className="w-4 h-4 text-[#C85008] shrink-0 mt-0.5" />
            <p>
              <strong>หมายเหตุยอดเงินจริง:</strong> ระบบไม่สามารถดึงยอดคงเหลือจากแอปธนาคาร K+ ส่วนตัวโดยอัตโนมัติได้เนื่องจากไม่มี API/Webhook ของธนาคาร ยอดเงินในวอลเล็ทนี้จึงคำนวณจาก<strong>รายการเติมเงินและชำระเงินที่ยืนยันสลิปจริงแล้วเท่านั้น</strong> (เริ่มต้น ฿0.00)
            </p>
          </div>

          <div className="card-elevated p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FCEEE8] text-[#C85008] flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#24160E] truncate">
                    {session?.name ?? 'ผู้ใช้งาน'}
                  </h2>
                  <p className="text-xs text-[#786256] truncate">
                    {session?.roleLabel} · รหัส {session?.studentOrStaffId} · โทร {session?.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCustomerTab('profile')}
                className="px-3 py-1.5 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-bold shrink-0 cursor-pointer"
              >
                แก้ไขโปรไฟล์
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#F4E6DE]">
              <button
                type="button"
                onClick={() => switchDemoRole('merchant')}
                className="h-11 px-3 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>ฝั่งร้านค้า</span>
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('admin')}
                className="h-11 px-3 rounded-xl bg-[#24160E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>ฝั่งแอดมิน</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="h-11 px-3 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-[#5C4A3F] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>รีเซ็ตข้อมูล</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="h-11 px-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>

          {/* Transaction History */}
          <div className="card-elevated p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#24160E]">ประวัติรายการเงินจริง</h3>
              <span className="text-[11px] font-semibold text-[#786256] tabular-nums">
                {walletTransactions.length} รายการ
              </span>
            </div>

            {walletTransactions.length === 0 ? (
              <div className="py-8 text-center space-y-2 rounded-2xl bg-[#FDF7F4] border border-dashed border-[#E6D5CC]">
                <Wallet className="w-8 h-8 text-[#C8A896] mx-auto" />
                <p className="text-sm font-bold text-[#24160E]">ยังไม่มีรายการเงินจริงในวอลเล็ท</p>
                <p className="text-xs text-[#786256]">
                  กดปุ่ม &ldquo;สแกน QR เติมเงินจริง / แนบสลิป&rdquo; เพื่อเติมเงินเข้าบัญชี
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F5EAE3]">
                {walletTransactions.map((tx) => {
                  const isTopUp = tx.amount > 0;
                  const badge = statusBadge(tx.status);
                  const BadgeIcon = badge.Icon;
                  return (
                    <div
                      key={tx.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isTopUp
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-[#FCEEE8] text-[#C85008]'
                          }`}
                        >
                          {isTopUp ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-xs sm:text-sm font-semibold text-[#24160E] truncate">
                              {tx.title}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge.cls}`}
                            >
                              <BadgeIcon className="w-3 h-3" />
                              {badge.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#786256] truncate">
                            {tx.subtitle} · {tx.timestamp}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-bold tabular-nums shrink-0 ${
                          tx.status === 'rejected'
                            ? 'text-[#9C877B] line-through'
                            : isTopUp
                            ? 'text-emerald-600'
                            : 'text-[#24160E]'
                        }`}
                      >
                        {isTopUp ? `+฿${tx.amount.toFixed(2)}` : `-฿${Math.abs(tx.amount).toFixed(2)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Real QR Top-Up Modal */}
      <ModalSheet
        open={topUpOpen}
        onClose={() => setTopUpOpen(false)}
        title="สแกน Thai QR เพื่อเติมเงินจริง"
        subtitle="โอนเข้าบัญชีและแนบสลิปเพื่อให้แอดมินยืนยันยอดเงินเข้า"
      >
        <form onSubmit={handleSubmitTopUp} className="space-y-4">
          {/* Amount Input */}
          <div className="space-y-2">
            <label htmlFor="topup-amount" className="block text-xs font-bold text-[#24160E]">
              จำนวนเงินที่โอน (บาท)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[50, 100, 300, 500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmountInput(String(preset))}
                  className={`h-9 rounded-xl text-xs font-bold border cursor-pointer tabular-nums ${
                    Number(amountInput) === preset
                      ? 'bg-[#C85008] text-white border-[#C85008]'
                      : 'bg-white text-[#5C4A3F] border-[#E5D6CE]'
                  }`}
                >
                  ฿{preset}
                </button>
              ))}
            </div>
            <input
              id="topup-amount"
              type="number"
              min="1"
              step="0.01"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="ระบุจำนวนเงิน เช่น 150"
              className="w-full h-11 px-3.5 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-sm font-bold text-[#24160E] tabular-nums focus:outline-none focus:border-[#C85008]"
            />
          </div>

          {/* Real Attached QR */}
          <div className="rounded-2xl border border-[#E8D7CE] bg-white p-3 space-y-2.5 text-center">
            <img
              src={PAYMENT_QR_CONFIG.imageUrl}
              alt="Thai QR Payment PromptPay"
              className="w-full max-w-[230px] mx-auto rounded-xl"
            />
            <div className="text-[11px] text-[#5C4A3F] space-y-0.5">
              <p className="font-bold text-[#24160E]">{PAYMENT_QR_CONFIG.accountName}</p>
              <p className="font-mono">บัญชี: {PAYMENT_QR_CONFIG.accountNumberMasked}</p>
              <p className="font-mono text-[#C85008]">อ้างอิง: {PAYMENT_QR_CONFIG.referenceNo}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={PAYMENT_QR_CONFIG.imageUrl}
                download="thai-qr-promptpay.jpg"
                className="h-9 rounded-xl bg-[#FFF6EC] border border-[#F5DFCE] text-[#9A3903] text-xs font-semibold flex items-center justify-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>บันทึกรูป QR</span>
              </a>
              <button
                type="button"
                onClick={handleCopyRef}
                className="h-9 rounded-xl bg-white border border-[#E5D6CE] text-[#24160E] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>คัดลอกอ้างอิง</span>
              </button>
            </div>
          </div>

          {/* Slip Proof */}
          <div className="space-y-2.5">
            <div>
              <label htmlFor="topup-ref" className="block text-xs font-bold text-[#24160E] mb-1">
                เลขที่รายการ / เวลาโอนจากสลิป
              </label>
              <input
                id="topup-ref"
                type="text"
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                placeholder="เช่น 20261228123456 หรือ โอนเวลา 12:15 น."
                className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E] focus:outline-none focus:border-[#C85008]"
              />
            </div>

            {slipDataUrl ? (
              <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={slipDataUrl}
                    alt="สลิปเติมเงิน"
                    className="w-12 h-12 rounded-lg object-cover border border-emerald-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800 truncate">แนบสลิปแล้ว</p>
                    <p className="text-[11px] text-emerald-700 truncate">{slipFileName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSlipDataUrl(undefined);
                    setSlipFileName(undefined);
                  }}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                  aria-label="ลบสลิป"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-1 py-3.5 px-3 rounded-xl border-2 border-dashed border-[#E6C5B2] bg-[#FFF8F4] hover:bg-[#FCEEE8]/50 cursor-pointer transition-colors">
                <ImagePlus className="w-5 h-5 text-[#C85008]" />
                <span className="text-xs font-semibold text-[#24160E]">
                  {uploading ? 'กำลังโหลดรูปสลิป...' : 'อัปโหลดรูปสลิปการโอน'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSlipUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#C85008] hover:bg-[#A83E04] text-white font-bold text-sm cursor-pointer shadow-md shadow-[#C85008]/20"
          >
            ส่งสลิปเพื่อเติมเงินจริง ฿{Number(amountInput || 0).toFixed(2)}
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};
