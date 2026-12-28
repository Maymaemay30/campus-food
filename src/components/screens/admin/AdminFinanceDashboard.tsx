import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Plus,
  ReceiptText,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { CURRENT_MONTH_KEY } from '../../../data/mockData';
import { downloadCsvFile, getMonthLabel } from '../../../lib/slipUtils';
import { ExpenseEntry } from '../../../types';
import { ModalSheet } from '../../ui/Common';

type SortField = 'qty' | 'revenue' | 'profit';

export const AdminFinanceDashboard: React.FC = () => {
  const {
    orders,
    menuItems,
    stalls,
    expenses,
    walletTransactions,
    addExpense,
    deleteExpense,
    updateMenuCostPrice,
    approveWalletTopUp,
    rejectWalletTopUp,
    verifyOrderPayment,
    showToast,
  } = useApp();

  const [selectedMonth, setSelectedMonth] = useState<string>(CURRENT_MONTH_KEY);
  const [sortBy, setSortBy] = useState<SortField>('qty');
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [editingCostValue, setEditingCostValue] = useState<string>('');
  const [previewSlipUrl, setPreviewSlipUrl] = useState<{ url: string; title: string } | null>(null);

  // Add expense modal
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expCategory, setExpCategory] =
    useState<ExpenseEntry['category']>('ค่าวัตถุดิบเสริม');
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  const availableMonths = useMemo(() => {
    const set = new Set<string>([CURRENT_MONTH_KEY, '2026-11']);
    orders.forEach((o) => set.add(o.monthKey ?? CURRENT_MONTH_KEY));
    expenses.forEach((e) => set.add(e.monthKey));
    return Array.from(set).sort().reverse();
  }, [orders, expenses]);

  const finance = useMemo(() => {
    const validOrders = orders.filter((o) => {
      if (o.status === 'cancelled' || o.status === 'pending_payment') return false;
      if (selectedMonth === 'all') return true;
      return (o.monthKey ?? CURRENT_MONTH_KEY) === selectedMonth;
    });

    const filteredExpenses = expenses.filter((e) =>
      selectedMonth === 'all' ? true : e.monthKey === selectedMonth
    );

    const menuStatsMap = new Map<
      string,
      {
        menuId: string;
        name: string;
        stallName: string;
        price: number;
        costPrice: number;
        qty: number;
        revenue: number;
        cogs: number;
        profit: number;
      }
    >();

    // Seed all known menu items so Admin can inspect & edit cost even if 0 sold
    for (const m of menuItems) {
      const stall = stalls.find((s) => s.id === m.stallId);
      menuStatsMap.set(m.id, {
        menuId: m.id,
        name: m.name,
        stallName: stall?.name ?? '-',
        price: m.price,
        costPrice: m.costPrice ?? Math.round(m.price * 0.55),
        qty: 0,
        revenue: 0,
        cogs: 0,
        profit: 0,
      });
    }

    let totalRevenue = 0;
    let totalContainerFees = 0;
    let totalCogs = 0;

    for (const o of validOrders) {
      totalRevenue += o.total;
      totalContainerFees += o.containerFee;

      for (const item of o.items) {
        const menu = menuItems.find((m) => m.id === item.menuItemId);
        const unitCost = menu?.costPrice ?? Math.round(item.unitPrice * 0.55);
        const itemRevenue = item.unitPrice * item.quantity;
        const itemCogs = unitCost * item.quantity;
        totalCogs += itemCogs;

        const existing = menuStatsMap.get(item.menuItemId);
        if (existing) {
          existing.qty += item.quantity;
          existing.revenue += itemRevenue;
          existing.cogs += itemCogs;
          existing.profit = existing.revenue - existing.cogs;
        } else {
          menuStatsMap.set(item.menuItemId, {
            menuId: item.menuItemId,
            name: item.name,
            stallName: o.stallName,
            price: item.unitPrice,
            costPrice: unitCost,
            qty: item.quantity,
            revenue: itemRevenue,
            cogs: itemCogs,
            profit: itemRevenue - itemCogs,
          });
        }
      }
    }

    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalAllCost = totalCogs + totalExpenses;
    const netProfit = totalRevenue - totalAllCost;
    const marginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const menuRows = Array.from(menuStatsMap.values()).sort((a, b) => {
      if (sortBy === 'revenue') return b.revenue - a.revenue;
      if (sortBy === 'profit') return b.profit - a.profit;
      return b.qty - a.qty;
    });

    return {
      orderCount: validOrders.length,
      totalRevenue,
      totalContainerFees,
      totalCogs,
      totalExpenses,
      totalAllCost,
      netProfit,
      marginPercent,
      menuRows,
      filteredExpenses,
    };
  }, [orders, menuItems, stalls, expenses, selectedMonth, sortBy]);

  const pendingTopUps = useMemo(
    () => walletTransactions.filter((tx) => tx.status === 'pending' && tx.amount > 0),
    [walletTransactions]
  );

  const pendingOrderSlips = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.paymentMethod === 'promptpay' &&
          o.verificationStatus === 'pending_verify' &&
          o.status !== 'cancelled'
      ),
    [orders]
  );

  const maxChartValue = Math.max(
    1,
    finance.totalRevenue,
    finance.totalAllCost,
    Math.abs(finance.netProfit)
  );

  const handleSaveCost = (menuId: string) => {
    const val = Number(editingCostValue);
    if (!Number.isFinite(val) || val < 0) {
      showToast('กรุณากรอกต้นทุนเป็นตัวเลขที่ถูกต้อง', 'error');
      return;
    }
    updateMenuCostPrice(menuId, val);
    setEditingCostId(null);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      showToast('กรุณากรอกชื่อรายการและจำนวนเงินที่ถูกต้อง', 'error');
      return;
    }
    addExpense({
      monthKey: selectedMonth === 'all' ? CURRENT_MONTH_KEY : selectedMonth,
      category: expCategory,
      title: expTitle.trim(),
      amount: amt,
      dateLabel: new Date().toLocaleDateString('th-TH', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      note: expNote.trim() || undefined,
    });
    setExpTitle('');
    setExpAmount('');
    setExpNote('');
    setExpenseModalOpen(false);
  };

  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      ['รายงานยอดขายและกำไร-ขาดทุนรายเมนู', getMonthLabel(selectedMonth)],
      ['ยอดขายรวม', finance.totalRevenue],
      ['ต้นทุนอาหาร (COGS)', finance.totalCogs],
      ['ค่าใช้จ่ายเพิ่มเติม', finance.totalExpenses],
      ['กำไร/ขาดทุนสุทธิ', finance.netProfit],
      ['อัตรากำไร (%)', Number(finance.marginPercent.toFixed(2))],
      [],
      ['เมนู', 'ร้านค้า', 'จำนวนที่ขายได้ (จาน)', 'ราคาขาย', 'ต้นทุน/จาน', 'ยอดขายรวม', 'ต้นทุนรวม', 'กำไร/ขาดทุน', 'Margin (%)'],
      ...finance.menuRows.map((m) => [
        m.name,
        m.stallName,
        m.qty,
        m.price,
        m.costPrice,
        m.revenue,
        m.cogs,
        m.profit,
        m.revenue > 0 ? Number(((m.profit / m.revenue) * 100).toFixed(1)) : 0,
      ]),
    ];
    downloadCsvFile(`campus-finance-${selectedMonth}.csv`, rows);
    showToast('ดาวน์โหลดรายงาน CSV เรียบร้อยแล้ว', 'success');
  };

  const isProfit = finance.netProfit >= 0;

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#24160E]">
            แดชบอร์ดยอดขาย กำไร / ขาดทุน รายเดือน
          </h2>
          <p className="text-xs text-[#786256]">
            คำนวณจากยอดขายจริง ต้นทุนอาหารแต่ละเมนู และค่าใช้จ่ายดำเนินงานรายเดือน
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-10 px-3 rounded-xl bg-white border border-[#E5D6CE] text-xs font-bold text-[#24160E]"
            aria-label="เลือกเดือนที่ต้องการดูรายงาน"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {getMonthLabel(m)}
              </option>
            ))}
            <option value="all">รวมทุกเดือน</option>
          </select>

          <button
            type="button"
            onClick={() => setExpenseModalOpen(true)}
            className="h-10 px-3.5 rounded-xl bg-[#24160E] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกค่าใช้จ่าย</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#E5D6CE] text-[#24160E] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Pending Slip Verification Queue */}
      {(pendingTopUps.length > 0 || pendingOrderSlips.length > 0) && (
        <section className="rounded-3xl bg-[#FFF8EB] border-2 border-[#F5C56B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#9A3903] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D97706]" />
              <span>
                คิวรอตรวจสอบสลิปโอนเงิน ({pendingTopUps.length + pendingOrderSlips.length} รายการ)
              </span>
            </h3>
            <span className="text-[11px] font-semibold text-[#9A3903]">
              ตรวจยอดเงินเข้าบัญชี K+ ก่อนกดอนุมัติ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingTopUps.map((tx) => (
              <div
                key={tx.id}
                className="rounded-2xl bg-white border border-[#F2DFBE] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold mb-1">
                      เติมเงินวอลเล็ท
                    </span>
                    <p className="text-sm font-bold text-[#24160E] truncate">
                      {tx.userName ?? 'ผู้ใช้งาน'} · +฿{tx.amount.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-[#786256] truncate">
                      {tx.transferRef ? `Ref: ${tx.transferRef}` : 'ไม่ได้กรอกเลขอ้างอิง'} ·{' '}
                      {tx.timestamp}
                    </p>
                  </div>
                  {tx.slipDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewSlipUrl({
                          url: tx.slipDataUrl!,
                          title: `สลิปเติมเงิน ฿${tx.amount.toFixed(2)} (${tx.userName ?? ''})`,
                        })
                      }
                      className="h-9 px-2.5 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-xs font-semibold text-[#24160E] flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      ดูสลิป
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => approveWalletTopUp(tx.id)}
                    className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    อนุมัติเติมเงิน
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectWalletTopUp(tx.id)}
                    className="h-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    ปฏิเสธ
                  </button>
                </div>
              </div>
            ))}

            {pendingOrderSlips.map((o) => (
              <div
                key={o.id}
                className="rounded-2xl bg-white border border-[#F2DFBE] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#FCEEE8] text-[#C85008] text-[10px] font-bold mb-1">
                      สลิปออเดอร์ {o.queueNumber}
                    </span>
                    <p className="text-sm font-bold text-[#24160E] truncate">
                      {o.customerName} · ฿{o.total.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-[#786256] truncate">
                      {o.stallName} · {o.transferRef ? `Ref: ${o.transferRef}` : o.createdAt}
                    </p>
                  </div>
                  {o.slipDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewSlipUrl({
                          url: o.slipDataUrl!,
                          title: `สลิปออเดอร์ ${o.queueNumber} (฿${o.total.toFixed(2)})`,
                        })
                      }
                      className="h-9 px-2.5 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-xs font-semibold text-[#24160E] flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      ดูสลิป
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => verifyOrderPayment(o.id, 'verified')}
                    className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ยืนยันยอดเข้า
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyOrderPayment(o.id, 'rejected')}
                    className="h-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    ปฏิเสธ & ยกเลิกคิว
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card-elevated p-4">
          <p className="text-xs text-[#786256]">ยอดขายรวม ({getMonthLabel(selectedMonth)})</p>
          <p className="text-2xl font-bold text-[#24160E] mt-1 tabular-nums">
            ฿{finance.totalRevenue.toFixed(2)}
          </p>
          <p className="text-[11px] text-[#786256] mt-1 tabular-nums">
            จาก {finance.orderCount} ออเดอร์ (ค่ากล่อง ฿{finance.totalContainerFees})
          </p>
        </div>

        <div className="card-elevated p-4">
          <p className="text-xs text-[#786256]">ต้นทุนอาหาร (COGS)</p>
          <p className="text-2xl font-bold text-[#C85008] mt-1 tabular-nums">
            ฿{finance.totalCogs.toFixed(2)}
          </p>
          <p className="text-[11px] text-[#786256] mt-1">คำนวณตามต้นทุน/จานแต่ละเมนู</p>
        </div>

        <div className="card-elevated p-4">
          <p className="text-xs text-[#786256]">ค่าใช้จ่ายเพิ่มเติม</p>
          <p className="text-2xl font-bold text-[#786256] mt-1 tabular-nums">
            ฿{finance.totalExpenses.toFixed(2)}
          </p>
          <p className="text-[11px] text-[#786256] mt-1 tabular-nums">
            {finance.filteredExpenses.length} รายการบันทึก
          </p>
        </div>

        <div
          className={`card-elevated p-4 border-2 ${
            isProfit ? 'border-emerald-200 bg-emerald-50/40' : 'border-red-200 bg-red-50/40'
          }`}
        >
          <p className="text-xs font-semibold text-[#5C4A3F] flex items-center gap-1">
            {isProfit ? (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span>{isProfit ? 'กำไรสุทธิ' : 'ขาดทุนสุทธิ'}</span>
          </p>
          <p
            className={`text-2xl font-bold mt-1 tabular-nums ${
              isProfit ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {isProfit ? '+' : '-'}฿{Math.abs(finance.netProfit).toFixed(2)}
          </p>
          <p
            className={`text-[11px] font-bold mt-1 tabular-nums ${
              isProfit ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            Margin {finance.marginPercent.toFixed(1)}%
          </p>
        </div>
      </section>

      {/* P&L Visual Bar Comparison + Wallet Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 card-elevated p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#24160E]">
            โครงสร้างรายได้ ต้นทุน และกำไร/ขาดทุน
          </h3>
          <div className="space-y-3">
            {[
              {
                label: 'ยอดขายรวม (Revenue)',
                amount: finance.totalRevenue,
                color: 'bg-[#24160E]',
                textColor: 'text-[#24160E]',
              },
              {
                label: 'ต้นทุนอาหาร + ค่าใช้จ่ายรวม',
                amount: finance.totalAllCost,
                color: 'bg-[#C85008]',
                textColor: 'text-[#C85008]',
              },
              {
                label: isProfit ? 'กำไรสุทธิ (Net Profit)' : 'ขาดทุนสุทธิ (Net Loss)',
                amount: Math.abs(finance.netProfit),
                color: isProfit ? 'bg-emerald-600' : 'bg-red-600',
                textColor: isProfit ? 'text-emerald-700' : 'text-red-700',
              },
            ].map((bar) => {
              const pct = Math.max(2, Math.round((bar.amount / maxChartValue) * 100));
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#5C4A3F]">{bar.label}</span>
                    <span className={`font-bold tabular-nums ${bar.textColor}`}>
                      ฿{bar.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-[#F5EAE3] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                      style={{ width: `${bar.amount > 0 ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operating Expenses Quick List */}
        <div className="lg:col-span-5 card-elevated p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#24160E] flex items-center gap-1.5">
              <ReceiptText className="w-4 h-4 text-[#C85008]" />
              <span>ค่าใช้จ่ายเพิ่มเติม</span>
            </h3>
            <button
              type="button"
              onClick={() => setExpenseModalOpen(true)}
              className="text-xs font-bold text-[#C85008] hover:underline cursor-pointer"
            >
              + เพิ่มรายการ
            </button>
          </div>

          {finance.filteredExpenses.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#786256] bg-[#FDF7F4] rounded-2xl border border-dashed border-[#E6D5CC]">
              ยังไม่มีค่าใช้จ่ายในเดือนนี้
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {finance.filteredExpenses.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFF9F6] border border-[#F4E6DE]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#24160E] truncate">{exp.title}</p>
                    <p className="text-[11px] text-[#786256] truncate">
                      {exp.category} · {exp.dateLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-red-600 tabular-nums">
                      -฿{exp.amount.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteExpense(exp.id)}
                      className="p-1.5 rounded-lg text-[#9C877B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="ลบค่าใช้จ่าย"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Confirmed Wallet Summary */}
          <div className="pt-2 border-t border-[#F4E6DE] flex items-center justify-between text-xs">
            <span className="text-[#786256] flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-[#0284C7]" />
              ยอดเติมวอลเล็ทยืนยันแล้ว:
            </span>
            <span className="font-bold text-[#0284C7] tabular-nums">
              ฿
              {walletTransactions
                .filter((tx) => tx.status === 'confirmed' && tx.amount > 0)
                .reduce((s, tx) => s + tx.amount, 0)
                .toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Per-Menu Monthly Sales & Profit Table */}
      <section className="card-elevated p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
              ยอดขายและกำไรรายเมนู ({getMonthLabel(selectedMonth)})
            </h3>
            <p className="text-[11px] text-[#786256]">
              คลิกที่ตัวเลขต้นทุนต่อจานเพื่อแก้ไข ระบบจะคำนวณกำไร/ขาดทุนใหม่อัตโนมัติทันที
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#786256]" />
            {([
              { id: 'qty', label: 'จำนวนขาย' },
              { id: 'revenue', label: 'ยอดขาย' },
              { id: 'profit', label: 'กำไร' },
            ] as { id: SortField; label: string }[]).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`h-8 px-2.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  sortBy === s.id
                    ? 'bg-[#C85008] text-white'
                    : 'bg-[#FDF7F4] text-[#5C4A3F] border border-[#E5D6CE]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#EFE0D7] text-[#786256]">
                <th className="py-2.5 pr-3 font-semibold">เมนูอาหาร</th>
                <th className="py-2.5 px-2 font-semibold">ร้านค้า</th>
                <th className="py-2.5 px-2 text-right font-semibold">ขายได้ (จาน)</th>
                <th className="py-2.5 px-2 text-right font-semibold">ราคาขาย</th>
                <th className="py-2.5 px-2 text-right font-semibold">ต้นทุน/จาน</th>
                <th className="py-2.5 px-2 text-right font-semibold">ยอดขายรวม</th>
                <th className="py-2.5 px-2 text-right font-semibold">ต้นทุนรวม</th>
                <th className="py-2.5 pl-2 text-right font-semibold">กำไร / ขาดทุน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EAE3]">
              {finance.menuRows.map((row) => {
                const margin = row.revenue > 0 ? (row.profit / row.revenue) * 100 : 0;
                const isEditing = editingCostId === row.menuId;
                return (
                  <tr key={row.menuId} className="hover:bg-[#FFFAF7]">
                    <td className="py-3 pr-3 font-bold text-[#24160E]">{row.name}</td>
                    <td className="py-3 px-2 text-[#786256]">{row.stallName}</td>
                    <td className="py-3 px-2 text-right font-bold tabular-nums text-[#24160E]">
                      {row.qty}
                    </td>
                    <td className="py-3 px-2 text-right tabular-nums text-[#5C4A3F]">
                      ฿{row.price}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1 justify-end">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={editingCostValue}
                            onChange={(e) => setEditingCostValue(e.target.value)}
                            className="w-16 h-7 px-2 rounded-lg border border-[#C85008] text-right tabular-nums text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCost(row.menuId)}
                            className="h-7 px-2 rounded-lg bg-[#C85008] text-white text-[10px] font-bold cursor-pointer"
                          >
                            บันทึก
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCostId(row.menuId);
                            setEditingCostValue(String(row.costPrice));
                          }}
                          className="px-2 py-1 rounded-lg bg-[#FDF7F4] border border-[#E5D6CE] hover:border-[#C85008] text-[#C85008] font-bold tabular-nums cursor-pointer"
                          title="คลิกเพื่อแก้ไขต้นทุนต่อจาน"
                        >
                          ฿{row.costPrice}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right font-semibold tabular-nums text-[#24160E]">
                      ฿{row.revenue.toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-right tabular-nums text-[#786256]">
                      ฿{row.cogs.toFixed(2)}
                    </td>
                    <td className="py-3 pl-2 text-right tabular-nums">
                      <span
                        className={`font-bold ${
                          row.profit >= 0 ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {row.profit >= 0 ? '+' : '-'}฿{Math.abs(row.profit).toFixed(2)}
                      </span>
                      {row.revenue > 0 && (
                        <span className="block text-[10px] text-[#786256]">
                          ({margin.toFixed(0)}%)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Expense Modal */}
      <ModalSheet
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title="บันทึกค่าใช้จ่ายรายเดือน"
        subtitle={`ประจำเดือน ${getMonthLabel(
          selectedMonth === 'all' ? CURRENT_MONTH_KEY : selectedMonth
        )}`}
      >
        <form onSubmit={handleAddExpenseSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="exp-cat" className="block text-xs font-bold text-[#24160E] mb-1">
              หมวดหมู่ค่าใช้จ่าย
            </label>
            <select
              id="exp-cat"
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as ExpenseEntry['category'])}
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-xs font-semibold text-[#24160E]"
            >
              <option value="ค่าวัตถุดิบเสริม">ค่าวัตถุดิบเสริม</option>
              <option value="ค่าเช่าล็อค/น้ำไฟ">ค่าเช่าล็อค/น้ำไฟ</option>
              <option value="ค่าบรรจุภัณฑ์">ค่าบรรจุภัณฑ์</option>
              <option value="ค่าแรง">ค่าแรง</option>
              <option value="อื่นๆ">อื่นๆ</option>
            </select>
          </div>
          <div>
            <label htmlFor="exp-title" className="block text-xs font-bold text-[#24160E] mb-1">
              ชื่อรายการ
            </label>
            <input
              id="exp-title"
              type="text"
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="เช่น ค่าน้ำมันทอด / ค่าแก๊สหุงต้ม"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label htmlFor="exp-amount" className="block text-xs font-bold text-[#24160E] mb-1">
              จำนวนเงิน (บาท)
            </label>
            <input
              id="exp-amount"
              type="number"
              min="1"
              step="0.01"
              required
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="เช่น 250"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs font-bold tabular-nums text-[#24160E]"
            />
          </div>
          <div>
            <label htmlFor="exp-note" className="block text-xs font-bold text-[#24160E] mb-1">
              หมายเหตุ (ไม่บังคับ)
            </label>
            <input
              id="exp-note"
              type="text"
              value={expNote}
              onChange={(e) => setExpNote(e.target.value)}
              placeholder="รายละเอียดเพิ่มเติม"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-2xl bg-[#C85008] hover:bg-[#A83E04] text-white text-sm font-bold cursor-pointer"
          >
            บันทึกค่าใช้จ่าย
          </button>
        </form>
      </ModalSheet>

      {/* Slip Zoom Modal */}
      <ModalSheet
        open={Boolean(previewSlipUrl)}
        onClose={() => setPreviewSlipUrl(null)}
        title={previewSlipUrl?.title ?? 'หลักฐานสลิปโอนเงิน'}
      >
        {previewSlipUrl && (
          <img
            src={previewSlipUrl.url}
            alt={previewSlipUrl.title}
            className="w-full max-h-[65dvh] object-contain rounded-2xl bg-[#FDF7F4]"
          />
        )}
      </ModalSheet>
    </div>
  );
};
