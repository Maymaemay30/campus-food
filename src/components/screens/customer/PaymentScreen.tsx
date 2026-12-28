import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ImagePlus,
  QrCode,
  ShieldCheck,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PAYMENT_QR_CONFIG } from '../../../data/mockData';
import { compressImageToDataUrl } from '../../../lib/slipUtils';
import { PaymentMethod } from '../../../types';

export const PaymentScreen: React.FC = () => {
  const {
    pendingOrder,
    setActiveCustomerTab,
    confirmOrderPayment,
    walletBalance,
    showToast,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [secondsLeft, setSecondsLeft] = useState<number>(600); // 10:00 for real QR scan & transfer
  const [expired, setExpired] = useState<boolean>(false);
  const [transferRef, setTransferRef] = useState<string>('');
  const [slipDataUrl, setSlipDataUrl] = useState<string | undefined>(undefined);
  const [slipFileName, setSlipFileName] = useState<string | undefined>(undefined);
  const [uploadingSlip, setUploadingSlip] = useState<boolean>(false);

  useEffect(() => {
    setSecondsLeft(600);
    setExpired(false);
    setTransferRef('');
    setSlipDataUrl(undefined);
    setSlipFileName(undefined);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pendingOrder?.id]);

  if (!pendingOrder) {
    return (
      <div className="card-elevated p-8 text-center max-w-md mx-auto mt-10">
        <p className="text-base font-bold text-[#24160E]">ยังไม่มีรายการที่รอชำระเงิน</p>
        <button
          type="button"
          onClick={() => setActiveCustomerTab('home')}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#C85008] text-white text-sm font-semibold cursor-pointer"
        >
          กลับไปเลือกอาหาร
        </button>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const insufficientWallet = paymentMethod === 'wallet' && walletBalance < pendingOrder.total;

  const handleCopyReference = () => {
    navigator.clipboard?.writeText(PAYMENT_QR_CONFIG.referenceNo);
    showToast(`คัดลอกเลขที่อ้างอิง ${PAYMENT_QR_CONFIG.referenceNo} แล้ว`, 'success');
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingSlip(true);
      const dataUrl = await compressImageToDataUrl(file, 640, 0.72);
      setSlipDataUrl(dataUrl);
      setSlipFileName(file.name);
      showToast('แนบรูปสลิปการโอนเงินเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์รูปสลิปได้ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setUploadingSlip(false);
    }
  };

  const handleConfirm = () => {
    if (paymentMethod === 'promptpay' && !slipDataUrl && !transferRef.trim()) {
      showToast('กรุณาแนบรูปสลิปการโอนเงิน หรือกรอกเลขอ้างอิง/เลขท้ายสลิปก่อนยืนยัน', 'error');
      return;
    }
    confirmOrderPayment(
      pendingOrder.id,
      paymentMethod,
      paymentMethod === 'promptpay'
        ? {
            transferRef: transferRef.trim() || undefined,
            slipDataUrl,
            slipFileName,
          }
        : undefined
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveCustomerTab('stall')}
            className="w-10 h-10 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#24160E] shrink-0 cursor-pointer"
            aria-label="ย้อนกลับ"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[#24160E] truncate">
              สแกนจ่ายเงินจริง (Thai QR PromptPay)
            </h1>
            <p className="text-xs text-[#786256] truncate tabular-nums">
              #{pendingOrder.id} · ร้าน{pendingOrder.stallName}
            </p>
          </div>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#9A3903] text-xs font-bold shrink-0">
          ล็อค {pendingOrder.stallLock}
        </span>
      </header>

      {/* Countdown Strip */}
      <div
        className={`rounded-2xl px-4 py-3 text-white flex items-center justify-between gap-3 ${
          expired ? 'bg-red-600' : 'bg-[#C85008]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-white/90">
              {expired ? 'หมดเวลาชำระเงินสำหรับคิวนี้' : 'กรุณาสแกนโอนเงินและแนบสลิปเพื่อยืนยันคิว'}
            </p>
            <p className="text-sm font-bold">
              {expired ? 'กรุณากดต่อเวลาหรือสั่งใหม่' : 'รับเงินได้จากทุกธนาคาร (K+ PromptPay)'}
            </p>
          </div>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-[#7D2E03] text-white font-mono font-bold text-sm tabular-nums shrink-0">
          {mins}:{secs} นาที
        </div>
      </div>

      {/* Desktop 2-col layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Order Summary Card */}
        <div className="lg:col-span-5 card-elevated p-4 sm:p-5 space-y-4">
          {pendingOrder.items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF8EB] text-[#C85008] flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#24160E] leading-snug">{item.name}</h2>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-base font-bold text-[#C85008]">
                      ฿{(item.unitPrice * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#786256] mt-1">{item.optionsSummary.join(' · ')}</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold tabular-nums">
                  {item.quantity} รายการ x ฿{item.unitPrice.toFixed(2)}
                </span>
              </div>
            </div>
          ))}

          {pendingOrder.containerFee > 0 && (
            <div className="flex items-center justify-between text-xs text-[#5C4A3F] pt-2 border-t border-[#F4E6DE]">
              <span>ค่าบรรจุภัณฑ์ (กล่องชานอ้อย)</span>
              <span className="font-semibold tabular-nums">+฿{pendingOrder.containerFee.toFixed(2)}</span>
            </div>
          )}

          <div className="pt-2 border-t border-[#F4E6DE] flex items-center justify-between">
            <span className="text-sm font-bold text-[#24160E]">ยอดรวมที่ต้องชำระ</span>
            <span className="text-xl font-bold text-[#C85008] tabular-nums">
              ฿{pendingOrder.total.toFixed(2)}
            </span>
          </div>

          <div className="pt-2 border-t border-[#F4E6DE] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#786256] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C85008]" />
              เวลานัดรับ:{' '}
              <strong className="text-[#C85008]">{pendingOrder.pickupSlot}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FFF6EB] border border-[#F5DEC9] text-[#9A3903] font-semibold">
              {pendingOrder.fastTrackLane}
            </span>
          </div>

          {/* Payment Method Selector */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-bold text-[#24160E]">เลือกช่องทางชำระเงิน</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('promptpay')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  paymentMethod === 'promptpay'
                    ? 'bg-[#FFF5EC] border-[#C85008]'
                    : 'bg-white border-[#EDE0D8]'
                }`}
              >
                <QrCode className="w-4 h-4 text-[#C85008] mb-1" />
                <div className="text-xs font-bold text-[#24160E]">PromptPay QR</div>
                <div className="text-[11px] text-emerald-700 font-medium">สแกนจ่ายจริง K+</div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('wallet')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  paymentMethod === 'wallet'
                    ? 'bg-[#FFF5EC] border-[#C85008]'
                    : 'bg-white border-[#EDE0D8]'
                }`}
              >
                <Wallet className="w-4 h-4 text-[#0284C7] mb-1" />
                <div className="text-xs font-bold text-[#24160E]">Campus Wallet</div>
                <div className="text-[11px] font-semibold text-[#0284C7] tabular-nums">
                  ยอดจริง ฿{walletBalance.toFixed(2)}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Real QR Payment Card */}
        <div className="lg:col-span-7 card-elevated p-5 sm:p-6 text-center space-y-4">
          {paymentMethod === 'promptpay' ? (
            <>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#143354] text-white text-xs font-bold">
                  <span>THAI QR PAYMENT</span>
                  <span className="opacity-50">|</span>
                  <span className="font-normal">K+</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  รับเงินได้จากทุกธนาคาร
                </span>
              </div>

              {/* Attached Real QR Image */}
              <div className="mx-auto max-w-[300px] rounded-2xl overflow-hidden border-2 border-[#E8D7CE] bg-white shadow-sm">
                <img
                  src={PAYMENT_QR_CONFIG.imageUrl}
                  alt="Thai QR Payment PromptPay น.ส. พัชร์ลิตา บวรอิสราเกียรติ"
                  className="w-full h-auto block"
                />
              </div>

              <div>
                <p className="text-xs text-[#786256]">กรุณาโอนตามยอดสุทธิ</p>
                <p className="text-3xl font-bold text-[#C85008] tabular-nums mt-0.5">
                  ฿{pendingOrder.total.toFixed(2)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={PAYMENT_QR_CONFIG.imageUrl}
                  download="thai-qr-promptpay.jpg"
                  className="h-11 rounded-xl bg-[#FFF6EC] border border-[#F5DFCE] text-[#9A3903] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FCEEE8] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>บันทึกรูป QR</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyReference}
                  className="h-11 rounded-xl bg-white border border-[#E5D6CE] text-[#24160E] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FDF7F4] cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>คัดลอกเลขอ้างอิง</span>
                </button>
              </div>

              {/* Verified Account Info */}
              <div className="rounded-2xl bg-[#FDFBF9] border border-[#EFE4DC] p-3.5 text-left text-xs space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[#786256]">ชื่อบัญชี:</span>
                  <span className="font-bold text-[#24160E] text-right">
                    {PAYMENT_QR_CONFIG.accountName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#786256]">เลขที่บัญชี:</span>
                  <span className="font-mono font-bold text-[#24160E] tabular-nums">
                    {PAYMENT_QR_CONFIG.accountNumberMasked}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#786256]">เลขที่อ้างอิง QR:</span>
                  <span className="font-mono font-bold text-[#C85008] tabular-nums">
                    {PAYMENT_QR_CONFIG.referenceNo}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#786256]">ธนาคาร:</span>
                  <span className="font-medium text-[#24160E]">{PAYMENT_QR_CONFIG.bankLabel}</span>
                </div>
              </div>

              {/* Slip Upload & Transfer Reference */}
              <div className="rounded-2xl bg-[#FFF8F4] border border-[#F2DDD0] p-4 text-left space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#24160E]">
                    แนบสลิปการโอนเงิน (สำหรับแอดมินตรวจสอบยอดจริง)
                  </p>
                  <span className="text-[11px] font-semibold text-[#C85008]">จำเป็น</span>
                </div>

                <div>
                  <label
                    htmlFor="order-transfer-ref"
                    className="block text-[11px] font-medium text-[#5C4A3F] mb-1"
                  >
                    เลขที่รายการ / เลขท้ายสลิป (หรือเวลาโอน)
                  </label>
                  <input
                    id="order-transfer-ref"
                    type="text"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="เช่น 20261228123456 หรือ โอนเวลา 12:05 น."
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E5D6CE] text-xs text-[#24160E] focus:outline-none focus:border-[#C85008]"
                  />
                </div>

                {slipDataUrl ? (
                  <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-emerald-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={slipDataUrl}
                        alt="ตัวอย่างสลิปที่แนบ"
                        className="w-12 h-12 rounded-lg object-cover border border-[#EFE0D7] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-emerald-700 truncate">
                          แนบสลิปเรียบร้อยแล้ว
                        </p>
                        <p className="text-[11px] text-[#786256] truncate">{slipFileName}</p>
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
                  <label className="flex flex-col items-center justify-center gap-1.5 py-4 px-3 rounded-xl border-2 border-dashed border-[#E6C5B2] bg-white hover:bg-[#FFFBF8] cursor-pointer transition-colors">
                    <ImagePlus className="w-5 h-5 text-[#C85008]" />
                    <span className="text-xs font-semibold text-[#24160E]">
                      {uploadingSlip ? 'กำลังเตรียมรูปสลิป...' : 'อัปโหลดรูปสลิปการโอนเงิน'}
                    </span>
                    <span className="text-[11px] text-[#786256]">รองรับไฟล์ JPG, PNG</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSlipUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </>
          ) : (
            <div className="py-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mx-auto">
                <Wallet className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#24160E]">ชำระด้วย Campus Wallet</h3>
                <p className="text-xs text-[#786256] mt-1">
                  ใช้เฉพาะยอดเงินจริงที่ได้รับการยืนยันสลิปแล้วเท่านั้น
                </p>
              </div>
              <div className="rounded-2xl bg-[#FDF7F4] p-4 max-w-xs mx-auto space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#786256]">ยอดจริงคงเหลือ:</span>
                  <span className="font-bold text-[#24160E] tabular-nums">
                    ฿{walletBalance.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#786256]">ยอดชำระครั้งนี้:</span>
                  <span className="font-bold text-[#C85008] tabular-nums">
                    -฿{pendingOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {insufficientWallet && (
                <div className="max-w-sm mx-auto rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-left space-y-2">
                  <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>ยอดเงินจริงในวอลเล็ทไม่เพียงพอ</span>
                  </p>
                  <p className="text-[11px] text-amber-800">
                    คุณสามารถสลับไปสแกน Thai QR PromptPay ด้านซ้าย หรือไปเติมเงินเข้าวอลเล็ทก่อนได้
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveCustomerTab('wallet')}
                    className="w-full h-9 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
                  >
                    ไปเติมเงินเข้าวอลเล็ท
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Primary Confirm CTA */}
          {expired ? (
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(600);
                setExpired(false);
                showToast('ต่อเวลาชำระเงินอีก 10 นาทีแล้ว', 'info');
              }}
              className="w-full h-12 rounded-2xl bg-[#24160E] text-white font-semibold text-sm cursor-pointer"
            >
              ขอเวลาชำระเงินเพิ่ม
            </button>
          ) : (
            <button
              type="button"
              disabled={insufficientWallet}
              onClick={handleConfirm}
              className="w-full h-12 rounded-2xl bg-[#C85008] hover:bg-[#A83E04] disabled:bg-[#D8C5BA] disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#C85008]/20 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {paymentMethod === 'wallet'
                  ? `ยืนยันชำระเงิน ฿${pendingOrder.total.toFixed(2)} จากวอลเล็ท`
                  : `ยืนยันการโอนเงิน ฿${pendingOrder.total.toFixed(2)} & แนบสลิป`}
              </span>
            </button>
          )}

          <p className="text-[11px] text-[#786256] flex items-center justify-center gap-1 leading-relaxed">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              เมื่อส่งสลิปแล้ว แอดมินจะตรวจสอบยอดโอนเข้าบัญชี {PAYMENT_QR_CONFIG.accountNumberMasked} และอัปเดตสถานะในระบบ
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
