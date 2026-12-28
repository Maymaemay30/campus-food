import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { OrderStatus, Stall, StoreStatus } from '../../../types';
import { StallLocatorMap } from '../../maps/StallMap';
import { FoodImage } from '../../ui/Common';
import { AdminFinanceDashboard } from './AdminFinanceDashboard';
import { AdminSheetsPanel } from './AdminSheetsPanel';
import { StallFormModal } from './StallFormModal';

export const AdminDashboardScreen: React.FC = () => {
  const {
    activeAdminTab,
    setActiveAdminTab,
    stalls,
    orders,
    menuItems,
    expenses,
    walletTransactions,
    updateStallStatus,
    updateStallSettings,
    advanceOrderStatus,
    simulateRushOrders,
    resetDemoData,
  } = useApp();

  const [queueFilter, setQueueFilter] = useState<'all' | OrderStatus>('all');
  const [stallModalOpen, setStallModalOpen] = useState(false);
  const [editingStall, setEditingStall] = useState<Stall | null>(null);
  const [mapSelectedStallId, setMapSelectedStallId] = useState<string | null>(null);
  const [showStallsMap, setShowStallsMap] = useState(true);

  const openAddStall = () => {
    setEditingStall(null);
    setStallModalOpen(true);
  };

  const openEditStall = (stall: Stall) => {
    setEditingStall(stall);
    setStallModalOpen(true);
  };

  const stats = useMemo(() => {
    const openStalls = stalls.filter((s) => s.status === 'open').length;
    const sundayStalls = stalls.filter((s) => s.openSunday).length;
    const activeQueues = orders.filter(
      (o) => o.status === 'new' || o.status === 'cooking' || o.status === 'ready'
    ).length;
    const readyCount = orders.filter((o) => o.status === 'ready').length;
    const outOfStockMenus = menuItems.filter((m) => !m.isAvailable || m.stock === 0).length;

    const validOrders = orders.filter(
      (o) => o.status !== 'cancelled' && o.status !== 'pending_payment'
    );
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const totalCogs = validOrders.reduce((sum, o) => {
      return (
        sum +
        o.items.reduce((itemSum, item) => {
          const menu = menuItems.find((m) => m.id === item.menuItemId);
          const cost = menu?.costPrice ?? Math.round(item.unitPrice * 0.55);
          return itemSum + cost * item.quantity;
        }, 0)
      );
    }, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = totalRevenue - totalCogs - totalExpenses;
    const pendingSlips =
      walletTransactions.filter((tx) => tx.status === 'pending' && tx.amount > 0).length +
      orders.filter(
        (o) =>
          o.paymentMethod === 'promptpay' &&
          o.verificationStatus === 'pending_verify' &&
          o.status !== 'cancelled'
      ).length;

    return {
      openStalls,
      sundayStalls,
      activeQueues,
      readyCount,
      outOfStockMenus,
      totalRevenue,
      netProfit,
      pendingSlips,
    };
  }, [stalls, orders, menuItems, expenses, walletTransactions]);

  const filteredOrders = useMemo(() => {
    if (queueFilter === 'all') return orders;
    return orders.filter((o) => o.status === queueFilter);
  }, [orders, queueFilter]);

  const statusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'new':
        return { label: 'คิวใหม่', cls: 'bg-[#FEF3C7] text-[#9A3903]' };
      case 'cooking':
        return { label: 'กำลังปรุง', cls: 'bg-[#FCEEE8] text-[#C85008]' };
      case 'ready':
        return { label: 'พร้อมรับแล้ว', cls: 'bg-emerald-100 text-emerald-800' };
      case 'completed':
        return { label: 'รับสำเร็จ', cls: 'bg-slate-100 text-slate-700' };
      case 'cancelled':
        return { label: 'ยกเลิก', cls: 'bg-red-100 text-red-700' };
      default:
        return { label: 'รอชำระ', cls: 'bg-slate-100 text-slate-600' };
    }
  };

  return (
    <div className="space-y-5">
      {/* Admin Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#24160E] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#24160E]">
              ศูนย์ควบคุมผู้ดูแลระบบ (System Admin)
            </h1>
            <p className="text-xs text-[#786256]">
              ดูแลความถูกต้องของคิว ร้านค้าเปิดวันอาทิตย์ และรองรับคำสั่งซื้อหนาแน่น
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAddStall}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#24160E] hover:bg-[#3A2418] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มร้านค้า</span>
          </button>
          <button
            type="button"
            onClick={simulateRushOrders}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span className="hidden sm:inline">จำลองสั่งซื้อหนาแน่น (+5 คิว)</span>
            <span className="sm:hidden">+5 คิว</span>
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-white border border-[#E5D6CE] text-[#5C4A3F] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">รีเซ็ตข้อมูล</span>
          </button>
        </div>
      </header>

      {/* Top Sub-tabs on Mobile/Tablet */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-2xl bg-[#FCEEE8] lg:hidden">
        {[
          { id: 'overview', label: 'ภาพรวม' },
          {
            id: 'finance',
            label: stats.pendingSlips > 0 ? `กำไร/ขาดทุน (${stats.pendingSlips})` : 'กำไร/ขาดทุน',
          },
          { id: 'sheets', label: 'Google Sheets' },
          { id: 'stalls', label: 'ร้านค้า' },
          { id: 'queues', label: 'คิวทั้งหมด' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveAdminTab(t.id as typeof activeAdminTab)}
            className={`h-9 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
              activeAdminTab === t.id ? 'bg-white text-[#C85008] shadow-xs' : 'text-[#5C4A3F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-4">
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="card-elevated p-4">
              <p className="text-xs text-[#786256]">ร้านค้าเปิดให้บริการ</p>
              <p className="text-2xl font-bold text-[#24160E] mt-1 tabular-nums">
                {stats.openStalls} / {stalls.length} ร้าน
              </p>
              <p className="text-xs text-emerald-700 font-semibold mt-1">พร้อมรับออเดอร์ล่วงหน้า</p>
            </div>

            <div className="card-elevated p-4">
              <p className="text-xs text-[#786256]">เปิดบริการวันอาทิตย์</p>
              <p className="text-2xl font-bold text-[#C85008] mt-1 tabular-nums">
                {stats.sundayStalls} ร้าน
              </p>
              <p className="text-xs text-[#786256] mt-1">รองรับอาจารย์/นศ.วันอาทิตย์</p>
            </div>

            <div className="card-elevated p-4">
              <p className="text-xs text-[#786256]">คิวกำลังดำเนินการ</p>
              <p className="text-2xl font-bold text-[#0284C7] mt-1 tabular-nums">
                {stats.activeQueues} คิว
              </p>
              <p className="text-xs text-emerald-700 font-semibold mt-1 tabular-nums">
                พร้อมรับที่ช่องแล้ว {stats.readyCount} คิว
              </p>
            </div>

            <div className="card-elevated p-4">
              <p className="text-xs text-[#786256]">เมนูหมดชั่วคราว</p>
              <p className="text-2xl font-bold text-red-600 mt-1 tabular-nums">
                {stats.outOfStockMenus} เมนู
              </p>
              <p className="text-xs text-[#786256] mt-1">แจ้งเตือนร้านเติมสต็อก</p>
            </div>
          </section>

          {/* Quick Links to Financial P&L Dashboard & Google Sheets */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveAdminTab('finance')}
              className="card-elevated p-5 text-left hover:border-[#C85008]/40 border border-transparent transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#24160E]">
                    แดชบอร์ดยอดขาย กำไร / ขาดทุน
                  </p>
                  <p className="text-xs text-[#786256] mt-0.5 tabular-nums">
                    ยอดขาย ฿{stats.totalRevenue.toFixed(0)} · สุทธิ{' '}
                    <strong
                      className={stats.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}
                    >
                      {stats.netProfit >= 0 ? '+' : '-'}฿{Math.abs(stats.netProfit).toFixed(0)}
                    </strong>
                    {stats.pendingSlips > 0 && ` · รอตรวจสลิป ${stats.pendingSlips} รายการ`}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#C85008] shrink-0">เปิดดู &gt;</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('sheets')}
              className="card-elevated p-5 text-left hover:border-emerald-300 border border-transparent transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#24160E]">เชื่อมต่อ Google Sheets</p>
                  <p className="text-xs text-[#786256] mt-0.5">
                    สร้างไฟล์รายงาน 3 แท็บ และซิงก์ข้อมูลจริงขึ้นบัญชี Google
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700 shrink-0">เชื่อมต่อ &gt;</span>
            </button>
          </section>

          {/* System Rules & Limitations Notice (from PDF) */}
          <section className="rounded-3xl bg-[#FFF8EB] border border-[#FCD34D] p-5 space-y-2.5">
            <h2 className="text-sm sm:text-base font-bold text-[#9A3903] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#D97706]" />
              <span>ข้อกำหนดความถูกต้องของคิวและข้อจำกัดของระบบ</span>
            </h2>
            <ul className="text-xs sm:text-sm text-[#5C4A3F] space-y-1.5 list-disc pl-5 leading-relaxed">
              <li>
                ระบบออกหมายเลขคิวแบบเรียงลำดับอัตโนมัติ (เช่น #A-047, #A-048) และตรวจสอบสต็อกก่อนยืนยันคำสั่งซื้อเพื่อป้องกันคิวซ้ำหรือสั่งเกินสต็อก
              </li>
              <li>
                <strong>ข้อจำกัดสำคัญ:</strong> ร้านค้าต้องอัปเดตเมนูและจำนวนจานที่พร้อมขายอยู่เสมอ ระบบช่วยวางแผนการจองล่วงหน้าได้ แต่ไม่สามารถรับประกันว่าอาหารจะเพียงพอหากวัตถุดิบหน้าเตาหมดกะทันหัน
              </li>
            </ul>
          </section>

          {/* Quick Preview of Sunday Stalls & Active Queues */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card-elevated p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#24160E] flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-[#C85008]" />
                  <span>ร้านที่เปิดบริการวันอาทิตย์ (รอบพักสอน)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveAdminTab('stalls')}
                  className="text-xs font-semibold text-[#C85008] hover:underline cursor-pointer"
                >
                  จัดการร้านค้า &gt;
                </button>
              </div>
              <div className="space-y-2">
                {stalls.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF9F6] border border-[#F4E6DE]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#24160E]">
                        {s.name} (ล็อค {s.lockCode})
                      </div>
                      <div className="text-xs text-[#786256]">
                        {s.openSunday ? `เปิดวันอาทิตย์ ${s.sundayHours ?? s.hours}` : 'ปิดวันอาทิตย์'}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        s.openSunday
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.openSunday ? 'เปิดวันอาทิตย์' : 'จันทร์-เสาร์'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-elevated p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#24160E] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0284C7]" />
                  <span>คิวล่าสุดในระบบ ({orders.length} รายการ)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveAdminTab('queues')}
                  className="text-xs font-semibold text-[#C85008] hover:underline cursor-pointer"
                >
                  ดูทั้งหมด &gt;
                </button>
              </div>
              <div className="space-y-2">
                {orders.slice(0, 5).map((o) => {
                  const b = statusBadge(o.status);
                  return (
                    <div
                      key={o.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF9F6] border border-[#F4E6DE]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#C85008] tabular-nums">
                            {o.queueNumber}
                          </span>
                          <span className="text-xs font-bold text-[#24160E] truncate">
                            {o.customerName}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#786256] truncate">
                          {o.stallName} · {o.pickupSlot}
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${b.cls}`}>
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Finance Profit & Loss Dashboard Tab */}
      {activeAdminTab === 'finance' && <AdminFinanceDashboard />}

      {/* Google Sheets Integration Tab */}
      {activeAdminTab === 'sheets' && <AdminSheetsPanel />}

      {/* Stalls Tab */}
      {activeAdminTab === 'stalls' && (
        <div className="space-y-4">
          {/* Toolbar with Add Stall + Map Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#C85008]" />
              <h2 className="text-base font-bold text-[#24160E]">
                จัดการร้านค้า & พิกัดบนแผนที่ ({stalls.length} ร้าน)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowStallsMap((v) => !v)}
                className="h-10 px-3.5 rounded-xl bg-white border border-[#E5D6CE] text-[#24160E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#0284C7]"
              >
                <MapPin className="w-4 h-4 text-[#0284C7]" />
                <span>{showStallsMap ? 'ซ่อนแผนที่' : 'แสดงแผนที่พิกัด'}</span>
              </button>
              <button
                type="button"
                onClick={openAddStall}
                className="h-10 px-4 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มร้านค้าใหม่</span>
              </button>
            </div>
          </div>

          {/* Live Google Maps Store Locator */}
          {showStallsMap && (
            <div className="card-elevated p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#24160E] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>แผนที่พิกัดร้านค้าทั้งหมด (Google Maps)</span>
                </p>
                <span className="text-[11px] text-[#786256]">
                  คลิกปุ่มแก้ไขบนการ์ดร้านค้าเพื่อเปลี่ยนรูปหรือปักหมุดพิกัดใหม่
                </span>
              </div>
              <StallLocatorMap
                stalls={stalls}
                selectedStallId={mapSelectedStallId}
                onSelectStall={setMapSelectedStallId}
                heightClassName="h-[320px]"
              />
            </div>
          )}

          {/* Stall Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stalls.map((stall) => (
              <article key={stall.id} className="card-elevated p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => openEditStall(stall)}
                    title="คลิกเพื่อเปลี่ยนรูปและปรับแต่งร้าน"
                    className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 group cursor-pointer"
                  >
                    <FoodImage src={stall.image} alt={stall.name} className="w-full h-full" />
                    <span className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <Pencil className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#24160E] truncate">{stall.name}</h3>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FCEEE8] text-[#9A3903] text-xs font-bold shrink-0">
                        {stall.lockCode}
                      </span>
                    </div>
                    <p className="text-xs text-[#786256] mt-0.5">{stall.operatingDays}</p>
                    <p className="text-xs text-[#786256] flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {stall.hours}
                    </p>
                    <p className="text-[11px] text-[#0369A1] flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {stall.location
                        ? `${stall.locationNote ? `${stall.locationNote} · ` : ''}${stall.location.lat.toFixed(4)}, ${stall.location.lng.toFixed(4)}`
                        : 'ยังไม่ได้ปักหมุดพิกัด'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F4E6DE] flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24160E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stall.openSunday}
                      onChange={(e) =>
                        updateStallSettings(stall.id, {
                          openSunday: e.target.checked,
                          operatingDays: e.target.checked
                            ? 'จันทร์ - อาทิตย์ (เปิดวันอาทิตย์)'
                            : 'จันทร์ - เสาร์',
                        })
                      }
                      className="w-4 h-4 accent-[#C85008]"
                    />
                    <span>เปิดวันอาทิตย์</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    {stall.location && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowStallsMap(true);
                          setMapSelectedStallId(stall.id);
                        }}
                        title="ดูพิกัดบนแผนที่"
                        className="h-9 w-9 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] flex items-center justify-center cursor-pointer"
                        aria-label="ดูพิกัดบนแผนที่"
                      >
                        <MapPin className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditStall(stall)}
                      title="ปรับแต่งร้านค้า / เปลี่ยนรูป / ปักหมุด"
                      className="h-9 px-3 rounded-xl bg-[#FCEEE8] hover:bg-[#F9DDD0] text-[#9A3903] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>ปรับแต่ง</span>
                    </button>
                    <select
                      value={stall.status}
                      onChange={(e) => updateStallStatus(stall.id, e.target.value as StoreStatus)}
                      className="h-9 px-2.5 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-xs font-bold text-[#24160E]"
                    >
                      <option value="open">เปิดรับออเดอร์</option>
                      <option value="paused">พักรับชั่วคราว</option>
                      <option value="closed">ปิดร้าน</option>
                    </select>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Queues Audit Tab */}
      {activeAdminTab === 'queues' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'new', label: 'คิวใหม่' },
              { id: 'cooking', label: 'กำลังปรุง' },
              { id: 'ready', label: 'พร้อมรับแล้ว' },
              { id: 'completed', label: 'รับสำเร็จ' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQueueFilter(f.id as typeof queueFilter)}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  queueFilter === f.id
                    ? 'bg-[#24160E] text-white'
                    : 'bg-white border border-[#EFE0D7] text-[#5C4A3F]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredOrders.map((o) => {
              const b = statusBadge(o.status);
              return (
                <div
                  key={o.id}
                  className="card-elevated p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-3 py-2 rounded-xl bg-[#FCEEE8] text-[#9A3903] font-mono text-sm font-bold tabular-nums shrink-0">
                      {o.queueNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#24160E]">{o.customerName}</span>
                        <span className="text-xs text-[#786256]">({o.customerRoleLabel})</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${b.cls}`}>
                          {b.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#786256] truncate mt-0.5">
                        {o.stallName} · {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')} ·{' '}
                        <strong className="text-[#C85008] tabular-nums">฿{o.total}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {o.status === 'new' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(o.id, 'cooking')}
                        className="px-3 py-1.5 rounded-xl bg-[#FCEEE8] text-[#9A3903] text-xs font-semibold cursor-pointer"
                      >
                        ส่งครัวปรุง
                      </button>
                    )}
                    {o.status === 'cooking' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(o.id, 'ready')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        แจ้งพร้อมรับ
                      </button>
                    )}
                    {o.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(o.id, 'completed')}
                        className="px-3 py-1.5 rounded-xl bg-[#24160E] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        ปิดคิวสำเร็จ
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Customize Stall Modal */}
      <StallFormModal
        open={stallModalOpen}
        onClose={() => setStallModalOpen(false)}
        editingStall={editingStall}
        allowDelete
      />
    </div>
  );
};
