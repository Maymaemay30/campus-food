import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { useApp } from '../../../context/AppContext';
import { CURRENT_MONTH_KEY } from '../../../data/mockData';
import {
  addSheetTabIfMissing,
  clearAndWriteSheetTab,
  createReportSpreadsheet,
  getSheetsAccessToken,
  getSpreadsheetMetadata,
  parseSpreadsheetId,
  readSheetValues,
  SheetMetadata,
  SheetsAuthError,
  signInWithGoogleForSheets,
  signOutGoogleSheets,
  subscribeGoogleAuth,
} from '../../../lib/googleSheetsAuth';
import { downloadCsvFile, getMonthLabel } from '../../../lib/slipUtils';
import { ModalSheet } from '../../ui/Common';

const REPORT_TABS = ['สรุปกำไรขาดทุน', 'ยอดขายรายเมนู', 'รายการออเดอร์'];
const LINKED_SHEET_STORAGE_KEY = 'campus_admin_sheet_id_v1';

interface PendingSyncPlan {
  spreadsheetId: string;
  spreadsheetTitle: string;
  tabs: { title: string; rows: (string | number)[][] }[];
  isCreateNew?: boolean;
}

export const AdminSheetsPanel: React.FC = () => {
  const { orders, menuItems, stalls, expenses, showToast } = useApp();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasAccessToken, setHasAccessToken] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Connected sheet state
  const [sheetInput, setSheetInput] = useState<string>(() => {
    try {
      return localStorage.getItem(LINKED_SHEET_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [connectedSheet, setConnectedSheet] = useState<SheetMetadata | null>(null);
  const [activeSheetTab, setActiveSheetTab] = useState<string>('');
  const [rows, setRows] = useState<string[][]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [loadingRows, setLoadingRows] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);

  // Confirmation Modal before any mutating Google Sheets API call
  const [syncPlan, setSyncPlan] = useState<PendingSyncPlan | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [newSheetTitle, setNewSheetTitle] = useState(
    `รายงานโรงอาหาร ${getMonthLabel(CURRENT_MONTH_KEY)}`
  );

  useEffect(() => {
    const unsub = subscribeGoogleAuth((user, hasTok) => {
      setGoogleUser(user);
      setHasAccessToken(hasTok);
      setIsCheckingAuth(false);
    });
    return () => unsub();
  }, []);

  // Build real report tab arrays from live app state
  const reportPayloads = useMemo(() => {
    const validOrders = orders.filter(
      (o) => o.status !== 'cancelled' && o.status !== 'pending_payment'
    );

    const menuMap = new Map<
      string,
      {
        name: string;
        stallName: string;
        qty: number;
        price: number;
        cost: number;
        revenue: number;
        cogs: number;
      }
    >();

    let totalRevenue = 0;
    let totalCogs = 0;

    for (const m of menuItems) {
      const stall = stalls.find((s) => s.id === m.stallId);
      menuMap.set(m.id, {
        name: m.name,
        stallName: stall?.name ?? '-',
        qty: 0,
        price: m.price,
        cost: m.costPrice ?? Math.round(m.price * 0.55),
        revenue: 0,
        cogs: 0,
      });
    }

    for (const o of validOrders) {
      totalRevenue += o.total;
      for (const item of o.items) {
        const menu = menuItems.find((m) => m.id === item.menuItemId);
        const unitCost = menu?.costPrice ?? Math.round(item.unitPrice * 0.55);
        totalCogs += unitCost * item.quantity;

        const existing = menuMap.get(item.menuItemId);
        if (existing) {
          existing.qty += item.quantity;
          existing.revenue += item.unitPrice * item.quantity;
          existing.cogs += unitCost * item.quantity;
        } else {
          menuMap.set(item.menuItemId, {
            name: item.name,
            stallName: o.stallName,
            qty: item.quantity,
            price: item.unitPrice,
            cost: unitCost,
            revenue: item.unitPrice * item.quantity,
            cogs: unitCost * item.quantity,
          });
        }
      }
    }

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = totalRevenue - totalCogs - totalExpenses;
    const margin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const summaryRows: (string | number)[][] = [
      ['หัวข้อรายงาน', 'ค่า (บาท / รายการ)', 'อัปเดตล่าสุด'],
      ['ยอดขายรวมทั้งหมด', totalRevenue, new Date().toLocaleString('th-TH')],
      ['จำนวนออเดอร์ที่นับรวม', validOrders.length, ''],
      ['ต้นทุนอาหารรวม (COGS)', totalCogs, ''],
      ['ค่าใช้จ่ายดำเนินงานเพิ่มเติม', totalExpenses, ''],
      ['กำไร / ขาดทุนสุทธิ', netProfit, netProfit >= 0 ? 'กำไร' : 'ขาดทุน'],
      ['อัตรากำไรสุทธิ (%)', Number(margin.toFixed(2)), ''],
    ];

    const menuRows: (string | number)[][] = [
      ['เมนูอาหาร', 'ร้านค้า', 'จำนวนที่ขายได้ (จาน)', 'ราคาขาย', 'ต้นทุน/จาน', 'ยอดขายรวม', 'ต้นทุนรวม', 'กำไร/ขาดทุน'],
      ...Array.from(menuMap.values()).map((m) => [
        m.name,
        m.stallName,
        m.qty,
        m.price,
        m.cost,
        m.revenue,
        m.cogs,
        m.revenue - m.cogs,
      ]),
    ];

    const orderRows: (string | number)[][] = [
      ['รหัสออเดอร์', 'เลขคิว', 'เดือน', 'ร้านค้า', 'ลูกค้า', 'วิธีชำระ', 'สถานะตรวจสอบสลิป', 'สถานะคิว', 'ยอดรวม (บาท)'],
      ...orders.map((o) => [
        o.id,
        o.queueNumber,
        o.monthKey ?? CURRENT_MONTH_KEY,
        o.stallName,
        o.customerName,
        o.paymentMethod === 'wallet' ? 'Campus Wallet' : 'Thai QR PromptPay',
        o.verificationStatus === 'pending_verify'
          ? 'รอตรวจสลิป'
          : o.verificationStatus === 'rejected'
          ? 'ปฏิเสธสลิป'
          : 'ยืนยันแล้ว',
        o.status,
        o.total,
      ]),
    ];

    return {
      summaryRows,
      menuRows,
      orderRows,
    };
  }, [orders, menuItems, stalls, expenses]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSheetError(null);
    try {
      setIsSigningIn(true);
      const { user } = await signInWithGoogleForSheets();
      setGoogleUser(user);
      setHasAccessToken(true);
      showToast(`เชื่อมต่อ Google Account (${user.email ?? 'สำเร็จ'}) แล้ว`, 'success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อบัญชี Google ได้ กรุณาลองอีกครั้ง';
      setAuthError(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleSheets();
    setGoogleUser(null);
    setHasAccessToken(false);
    setConnectedSheet(null);
    setActiveSheetTab('');
    setRows([]);
    showToast('ตัดการเชื่อมต่อ Google Sheets แล้ว', 'info');
  };

  const loadTabRows = async (spreadsheetId: string, tabTitle: string) => {
    const token = getSheetsAccessToken();
    if (!token) {
      setHasAccessToken(false);
      setSheetError('กรุณาเชื่อมต่อสิทธิ์ Google Sheets ใหม่เพื่ออ่านข้อมูล');
      return;
    }
    setLoadingRows(true);
    setSheetError(null);
    try {
      const fetched = await readSheetValues(token, spreadsheetId, tabTitle);
      setRows(fetched);
      setActiveSheetTab(tabTitle);
    } catch (err) {
      if (err instanceof SheetsAuthError && err.status === 401) {
        setHasAccessToken(false);
      }
      setSheetError(err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อมูลแท็บนี้ได้');
    } finally {
      setLoadingRows(false);
    }
  };

  const handleConnectExisting = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseSpreadsheetId(sheetInput);
    if (!id) {
      setSheetError('กรุณาวาง URL หรือ Spreadsheet ID ที่ถูกต้องของ Google Sheets');
      return;
    }
    const token = getSheetsAccessToken();
    if (!token) {
      setHasAccessToken(false);
      setSheetError('เซสชัน Google Sheets หมดอายุ กรุณากดเชื่อมต่อใหม่');
      return;
    }

    setLoadingSheet(true);
    setSheetError(null);
    try {
      // Mandatory: Fetch metadata first, never hardcode "Sheet1"
      const meta = await getSpreadsheetMetadata(token, id);
      setConnectedSheet(meta);
      try {
        localStorage.setItem(LINKED_SHEET_STORAGE_KEY, meta.spreadsheetId);
      } catch {
        // Ignore storage error
      }
      if (meta.sheetTitles.length > 0) {
        await loadTabRows(meta.spreadsheetId, meta.sheetTitles[0]);
      } else {
        setRows([]);
      }
      showToast(`เชื่อมต่อไฟล์ "${meta.title}" สำเร็จ`, 'success');
    } catch (err) {
      if (err instanceof SheetsAuthError && err.status === 401) {
        setHasAccessToken(false);
      }
      setSheetError(err instanceof Error ? err.message : 'เชื่อมต่อ Google Sheet ไม่สำเร็จ');
    } finally {
      setLoadingSheet(false);
    }
  };

  const openConfirmCreateAndSync = () => {
    setSyncPlan({
      spreadsheetId: 'NEW',
      spreadsheetTitle: newSheetTitle.trim() || `รายงานโรงอาหาร ${getMonthLabel(CURRENT_MONTH_KEY)}`,
      isCreateNew: true,
      tabs: [
        { title: REPORT_TABS[0], rows: reportPayloads.summaryRows },
        { title: REPORT_TABS[1], rows: reportPayloads.menuRows },
        { title: REPORT_TABS[2], rows: reportPayloads.orderRows },
      ],
    });
  };

  const openConfirmOverwriteSync = () => {
    if (!connectedSheet) return;
    setSyncPlan({
      spreadsheetId: connectedSheet.spreadsheetId,
      spreadsheetTitle: connectedSheet.title,
      isCreateNew: false,
      tabs: [
        { title: REPORT_TABS[0], rows: reportPayloads.summaryRows },
        { title: REPORT_TABS[1], rows: reportPayloads.menuRows },
        { title: REPORT_TABS[2], rows: reportPayloads.orderRows },
      ],
    });
  };

  const handleConfirmSync = async () => {
    if (!syncPlan) return;
    const token = getSheetsAccessToken();
    if (!token) {
      setHasAccessToken(false);
      setSyncPlan(null);
      setSheetError('สิทธิ์การเข้าถึง Google Sheets หมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
      return;
    }

    setIsSyncing(true);
    setSheetError(null);
    try {
      let targetMeta: SheetMetadata;
      if (syncPlan.isCreateNew) {
        targetMeta = await createReportSpreadsheet(
          token,
          syncPlan.spreadsheetTitle,
          syncPlan.tabs.map((t) => t.title)
        );
      } else {
        const refreshed = await getSpreadsheetMetadata(token, syncPlan.spreadsheetId);
        const updatedTitles = await addSheetTabIfMissing(
          token,
          refreshed.spreadsheetId,
          refreshed.sheetTitles,
          syncPlan.tabs.map((t) => t.title)
        );
        targetMeta = { ...refreshed, sheetTitles: updatedTitles };
      }

      for (const tab of syncPlan.tabs) {
        await clearAndWriteSheetTab(token, targetMeta.spreadsheetId, tab.title, tab.rows);
      }

      setConnectedSheet(targetMeta);
      setSheetInput(targetMeta.spreadsheetId);
      try {
        localStorage.setItem(LINKED_SHEET_STORAGE_KEY, targetMeta.spreadsheetId);
      } catch {
        // Ignore storage error
      }
      setSyncPlan(null);
      await loadTabRows(targetMeta.spreadsheetId, syncPlan.tabs[0].title);
      showToast('อัปเดตข้อมูลรายงานลง Google Sheets เรียบร้อยแล้ว!', 'success');
    } catch (err) {
      if (err instanceof SheetsAuthError && err.status === 401) {
        setHasAccessToken(false);
      }
      setSheetError(err instanceof Error ? err.message : 'ไม่สามารถเขียนข้อมูลลง Google Sheets ได้');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleOfflineCsv = () => {
    downloadCsvFile(`campus-report-${CURRENT_MONTH_KEY}.csv`, [
      ...reportPayloads.summaryRows,
      [],
      ...reportPayloads.menuRows,
      [],
      ...reportPayloads.orderRows,
    ]);
    showToast('ดาวน์โหลดไฟล์ CSV สำรองเรียบร้อยแล้ว', 'success');
  };

  if (isCheckingAuth) {
    return (
      <div className="card-elevated p-10 flex flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="w-7 h-7 text-[#C85008] animate-spin" />
        <p className="text-sm font-semibold text-[#5C4A3F]">กำลังตรวจสอบสถานะการเชื่อมต่อ Google...</p>
      </div>
    );
  }

  // Signed-out / missing-token state — NO fake or seeded Google Sheet data shown
  if (!googleUser || !hasAccessToken) {
    return (
      <div className="space-y-4">
        <div className="card-elevated p-6 sm:p-8 text-center max-w-xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <FileSpreadsheet className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#24160E]">
              เชื่อมต่อ Google Sheets สำหรับผู้ดูแลระบบ
            </h2>
            <p className="text-xs sm:text-sm text-[#786256] leading-relaxed">
              ลงชื่อเข้าใช้ด้วยบัญชี Google ของคุณเพื่อสร้างไฟล์รายงานใหม่ เชื่อมต่อชีทเดิม อ่านข้อมูลแบบเรียลไทม์ และซิงก์สรุปกำไร-ขาดทุน ยอดขายรายเมนู และรายการออเดอร์ลง Google Sheets โดยตรง
            </p>
          </div>

          {googleUser && !hasAccessToken && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              เซสชันสิทธิ์ Google Sheets หมดอายุแล้ว กรุณากดปุ่มด้านล่างเพื่อขออนุญาตสิทธิ์ใหม่อีกครั้ง
            </div>
          )}

          {authError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {authError}
            </div>
          )}

          {/* Official-style Sign in with Google button */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleSignIn}
              className="h-12 px-6 rounded-full bg-white border border-[#747775] hover:bg-[#F8FAFD] hover:shadow-sm text-[#1F1F1F] text-sm font-semibold inline-flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-60"
            >
              {isSigningIn ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#4285F4]" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>Sign in with Google</span>
            </button>

            <p className="text-[11px] text-[#786256]">
              ระบบเก็บสิทธิ์การเข้าถึงไว้ในหน่วยความจำชั่วคราวเท่านั้น และจะถามยืนยันก่อนแก้ไขข้อมูลในชีททุกครั้ง
            </p>
          </div>

          <div className="pt-4 border-t border-[#F4E6DE] flex items-center justify-center">
            <button
              type="button"
              onClick={handleOfflineCsv}
              className="h-9 px-4 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-xs font-semibold text-[#5C4A3F] hover:text-[#24160E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>หรือดาวน์โหลดรายงานเป็นไฟล์ CSV</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Connected Google Account Bar */}
      <div className="card-elevated p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-700">เชื่อมต่อ Google Sheets แล้ว</p>
            <p className="text-sm font-semibold text-[#24160E] truncate">
              {googleUser.email ?? googleUser.displayName ?? 'Google Account'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOfflineCsv}
            className="h-9 px-3 rounded-xl bg-[#FDF7F4] border border-[#E5D6CE] text-xs font-semibold text-[#24160E] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="h-9 px-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจาก Google</span>
          </button>
        </div>
      </div>

      {sheetError && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{sheetError}</span>
        </div>
      )}

      {/* Create New / Connect Existing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Create New 3-Tab Report Spreadsheet */}
        <div className="card-elevated p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#24160E]">สร้างไฟล์ Google Sheets รายงานใหม่</h3>
          <p className="text-xs text-[#786256]">
            สร้าง 3 แท็บอัตโนมัติ: <strong>สรุปกำไรขาดทุน</strong>, <strong>ยอดขายรายเมนู</strong>,{' '}
            <strong>รายการออเดอร์</strong>
          </p>
          <input
            type="text"
            value={newSheetTitle}
            onChange={(e) => setNewSheetTitle(e.target.value)}
            placeholder="ชื่อไฟล์ Google Sheet"
            className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-xs font-semibold text-[#24160E]"
          />
          <button
            type="button"
            onClick={openConfirmCreateAndSync}
            className="w-full h-10 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างไฟล์ใหม่ & ซิงก์ข้อมูลทั้งหมด</span>
          </button>
        </div>

        {/* Connect Existing Spreadsheet */}
        <form onSubmit={handleConnectExisting} className="card-elevated p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#24160E]">เชื่อมต่อไฟล์ Google Sheets ที่มีอยู่แล้ว</h3>
          <p className="text-xs text-[#786256]">
            วางลิงก์ URL หรือ Spreadsheet ID เพื่อเปิดดูข้อมูลจริงหรือซิงก์รายงานอัปเดต
          </p>
          <input
            type="text"
            value={sheetInput}
            onChange={(e) => setSheetInput(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/..."
            className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-xs text-[#24160E]"
          />
          <button
            type="submit"
            disabled={loadingSheet}
            className="w-full h-10 rounded-xl bg-[#24160E] hover:bg-[#3A2418] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {loadingSheet ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            <span>เชื่อมต่อและอ่านข้อมูล</span>
          </button>
        </form>
      </div>

      {/* Connected Sheet Viewer */}
      {connectedSheet && (
        <section className="card-elevated p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                {connectedSheet.title}
              </h3>
              <p className="text-[11px] text-[#786256] font-mono">
                ID: {connectedSheet.spreadsheetId}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openConfirmOverwriteSync}
                className="h-9 px-3 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>อัปเดตข้อมูลล่าสุดลงชีท</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  activeSheetTab && loadTabRows(connectedSheet.spreadsheetId, activeSheetTab)
                }
                className="h-9 px-3 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold text-[#24160E] flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>รีเฟรช</span>
              </button>
              <a
                href={connectedSheet.spreadsheetUrl}
                target="_blank"
                rel="noreferrer"
                className="h-9 px-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>เปิดใน Google Sheets</span>
              </a>
            </div>
          </div>

          {/* Sheet Tabs fetched from live metadata */}
          {connectedSheet.sheetTitles.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {connectedSheet.sheetTitles.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => loadTabRows(connectedSheet.spreadsheetId, tab)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                    activeSheetTab === tab
                      ? 'bg-[#24160E] text-white'
                      : 'bg-[#FDF7F4] border border-[#E5D6CE] text-[#5C4A3F]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* Live Rows Table */}
          {loadingRows ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#786256]">
              <Loader2 className="w-4 h-4 animate-spin text-[#C85008]" />
              <span>กำลังอ่านข้อมูลจากแท็บ &ldquo;{activeSheetTab}&rdquo;...</span>
            </div>
          ) : rows.length === 0 ? (
            <div className="py-8 text-center rounded-2xl bg-[#FDF7F4] border border-dashed border-[#E6D5CC] text-xs text-[#786256]">
              แท็บนี้ยังไม่มีข้อมูล กด &ldquo;อัปเดตข้อมูลล่าสุดลงชีท&rdquo; เพื่อนำเข้าข้อมูลจริงจากแอป
            </div>
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full min-w-[600px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#FDF7F4] border-b border-[#EFE0D7]">
                    {rows[0].map((cell, i) => (
                      <th key={i} className="py-2.5 px-3 font-bold text-[#24160E] whitespace-nowrap">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EAE3]">
                  {rows.slice(1).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#FFFAF7]">
                      {rows[0].map((_, cIdx) => (
                        <td
                          key={cIdx}
                          className="py-2 px-3 text-[#5C4A3F] whitespace-nowrap tabular-nums"
                        >
                          {row[cIdx] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Mandatory Explicit Confirmation Modal before writing to Google Sheets */}
      <ModalSheet
        open={Boolean(syncPlan)}
        onClose={() => !isSyncing && setSyncPlan(null)}
        title={
          syncPlan?.isCreateNew
            ? 'ยืนยันการสร้างและบันทึก Google Sheets'
            : 'ยืนยันการเขียนทับข้อมูลใน Google Sheets'
        }
        subtitle="กรุณาตรวจสอบรายละเอียดก่อนส่งข้อมูลไปยังบัญชี Google ของคุณ"
      >
        {syncPlan && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FFF8EB] border border-[#F5D69E] p-3.5 text-xs text-[#6B4214] space-y-1.5">
              <p className="font-bold">
                ไฟล์เป้าหมาย: <span className="text-[#24160E]">{syncPlan.spreadsheetTitle}</span>
              </p>
              <p>
                {syncPlan.isCreateNew
                  ? 'ระบบจะสร้างไฟล์ Google Sheets ใหม่ใน Drive ของคุณและบันทึก 3 แท็บต่อไปนี้:'
                  : 'ระบบจะล้างข้อมูลเดิมและเขียนทับใน 3 แท็บต่อไปนี้ (หากยังไม่มีแท็บจะสร้างเพิ่มให้):'}
              </p>
            </div>

            <div className="space-y-2">
              {syncPlan.tabs.map((t) => (
                <div
                  key={t.title}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FDF7F4] border border-[#EFE0D7] text-xs"
                >
                  <span className="font-bold text-[#24160E]">{t.title}</span>
                  <span className="font-semibold text-[#C85008] tabular-nums">
                    {t.rows.length} แถว
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => setSyncPlan(null)}
                className="h-11 rounded-xl bg-white border border-[#E5D6CE] text-[#5C4A3F] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={isSyncing}
                onClick={handleConfirmSync}
                className="h-11 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSyncing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>ยืนยันและซิงก์ข้อมูล</span>
              </button>
            </div>
          </div>
        )}
      </ModalSheet>
    </div>
  );
};
