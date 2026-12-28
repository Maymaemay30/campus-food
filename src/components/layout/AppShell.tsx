import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Flame,
  Hourglass,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  Package,
  ReceiptText,
  ShieldCheck,
  Store,
  TrendingUp,
  User,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminTab, CustomerTab, MerchantTab } from '../../types';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    session,
    activeCustomerTab,
    setActiveCustomerTab,
    activeMerchantTab,
    setActiveMerchantTab,
    activeAdminTab,
    setActiveAdminTab,
    orders,
    stalls,
    chatThreads,
    walletTransactions,
    goBackPage,
    exitCurrentPage,
    logout,
    switchDemoRole,
  } = useApp();

  if (!session) return null;

  const isMerchant = session.role === 'merchant';
  const isAdmin = session.role === 'admin';
  const isCustomer = session.role === 'customer';

  const activeCustomerOrders = orders.filter(
    (o) =>
      (o.customerId === session.id || o.customerId === 'stu-660101') &&
      (o.status === 'new' || o.status === 'cooking' || o.status === 'ready')
  );
  const readyCustomerOrders = activeCustomerOrders.filter((o) => o.status === 'ready');

  const merchantActiveOrdersCount = orders.filter(
    (o) => o.status === 'new' || o.status === 'cooking'
  ).length;

  const unreadChatCount = chatThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const customerNav: { id: CustomerTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'home', label: 'สั่งอาหาร', icon: Utensils },
    { id: 'queue', label: 'คิวของฉัน', icon: Hourglass, badge: activeCustomerOrders.length },
    { id: 'history', label: 'ประวัติคำสั่ง', icon: ReceiptText },
    { id: 'wallet', label: 'กระเป๋าเงิน', icon: Wallet },
    { id: 'profile', label: 'โปรไฟล์', icon: User },
  ];

  const merchantNav: { id: MerchantTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'orders', label: 'ออเดอร์สด', icon: Flame, badge: merchantActiveOrdersCount },
    { id: 'menu', label: 'เมนู & สต็อก', icon: Package },
    { id: 'chat', label: 'แชทลูกค้า', icon: MessageSquare, badge: unreadChatCount },
    { id: 'reports', label: 'รายงานยอด', icon: BarChart3 },
    { id: 'profile', label: 'โปรไฟล์', icon: Store },
  ];

  const pendingVerificationCount =
    walletTransactions.filter((tx) => tx.status === 'pending' && tx.amount > 0).length +
    orders.filter(
      (o) =>
        o.paymentMethod === 'promptpay' &&
        o.verificationStatus === 'pending_verify' &&
        o.status !== 'cancelled'
    ).length;

  const adminNav: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'ภาพรวม', icon: LayoutDashboard },
    { id: 'finance', label: 'กำไร/ขาดทุน', icon: TrendingUp, badge: pendingVerificationCount },
    { id: 'sheets', label: 'Google Sheets', icon: FileSpreadsheet },
    { id: 'stalls', label: 'ร้านค้า', icon: Store },
    {
      id: 'queues',
      label: 'ติดตามคิว',
      icon: ListChecks,
      badge: orders.filter(
        (o) => o.status === 'new' || o.status === 'cooking' || o.status === 'ready'
      ).length,
    },
  ];

  const currentCustomerTabForNav: CustomerTab =
    activeCustomerTab === 'stall' || activeCustomerTab === 'checkout'
      ? 'home'
      : activeCustomerTab;

  const pageTitleMap: Record<string, string> = {
    'customer:home': 'สั่งอาหาร (หน้าหลัก)',
    'customer:stall': 'เมนูร้านค้า',
    'customer:checkout': 'ชำระเงิน (Instant Pay)',
    'customer:queue': 'คิวของฉัน',
    'customer:history': 'ประวัติคำสั่งซื้อ',
    'customer:wallet': 'กระเป๋าเงิน Campus Wallet',
    'customer:profile': 'โปรไฟล์ผู้รับบริการ',
    'merchant:orders': 'ออเดอร์สด (ร้านค้า)',
    'merchant:menu': 'เมนู & สต็อกวัตถุดิบ',
    'merchant:chat': 'แชทลูกค้า',
    'merchant:reports': 'รายงานยอดขาย',
    'merchant:profile': 'โปรไฟล์ร้านค้า & ตั้งค่า',
    'admin:overview': 'ภาพรวมระบบ (Admin)',
    'admin:finance': 'กำไร / ขาดทุน & ตรวจสลิป',
    'admin:sheets': 'Google Sheets รายงาน',
    'admin:stalls': 'จัดการร้านค้า',
    'admin:queues': 'ติดตามคิวทั้งหมด',
  };

  const currentTabKey = isAdmin
    ? `admin:${activeAdminTab}`
    : isMerchant
    ? `merchant:${activeMerchantTab}`
    : `customer:${activeCustomerTab}`;
  const currentPageTitle = pageTitleMap[currentTabKey] ?? 'ระบบจองคิวโรงอาหาร';
  const isAtRootTab =
    (isCustomer && activeCustomerTab === 'home') ||
    (isMerchant && activeMerchantTab === 'orders') ||
    (isAdmin && activeAdminTab === 'overview');

  return (
    <div className="min-h-dvh bg-[#FDF2ED] flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#F0DFD6] z-30">
        <div className="p-5 border-b border-[#F5E8E1]">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm ${
                isAdmin ? 'bg-[#24160E]' : 'bg-[#C85008]'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="w-5 h-5" />
              ) : isMerchant ? (
                <Store className="w-5 h-5" />
              ) : (
                <Utensils className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#24160E] truncate">
                {isAdmin
                  ? 'ผู้ดูแลระบบโรงอาหาร'
                  : isMerchant
                  ? `ร้าน${(stalls.find((s) => s.id === (session.merchantStallId ?? 'stall-a04')) ?? stalls[0]).name}`
                  : 'โรงอาหารกลาง 1'}
              </div>
              <div className="text-xs text-[#786256] truncate">
                {isAdmin
                  ? 'System Admin Console'
                  : isMerchant
                  ? `แผงควบคุมร้านค้า · ${(stalls.find((s) => s.id === (session.merchantStallId ?? 'stall-a04')) ?? stalls[0]).lockCode}`
                  : 'Campus Food Pre-Order'}
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {isAdmin
            ? adminNav.map((item) => {
                const Icon = item.icon;
                const active = activeAdminTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveAdminTab(item.id)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FCEEE8] text-[#C85008]'
                        : 'text-[#5C4A3F] hover:bg-[#FDF7F4] hover:text-[#24160E]'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#24160E] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })
            : isMerchant
            ? merchantNav.map((item) => {
                const Icon = item.icon;
                const active = activeMerchantTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveMerchantTab(item.id)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FCEEE8] text-[#C85008]'
                        : 'text-[#5C4A3F] hover:bg-[#FDF7F4] hover:text-[#24160E]'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })
            : customerNav.map((item) => {
                const Icon = item.icon;
                const active = currentCustomerTabForNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCustomerTab(item.id)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FCEEE8] text-[#C85008]'
                        : 'text-[#5C4A3F] hover:bg-[#FDF7F4] hover:text-[#24160E]'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#C85008] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
        </nav>

        {/* User Info & 3-Role Switcher for Testing Preview */}
        <div className="p-4 border-t border-[#F5E8E1] space-y-2.5 bg-[#FFFAF7]">
          <button
            type="button"
            onClick={() => {
              if (isCustomer) setActiveCustomerTab('profile');
              else if (isMerchant) setActiveMerchantTab('profile');
            }}
            className={`w-full flex items-center gap-2.5 text-left rounded-xl p-1 -m-1 transition-colors ${
              isCustomer || isMerchant ? 'hover:bg-[#FCEEE8]/60 cursor-pointer' : 'cursor-default'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-[#FCE6DA] text-[#C85008] flex items-center justify-center font-bold text-xs shrink-0">
              {session.name.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#24160E] truncate">{session.name}</div>
              <div className="text-[11px] text-[#786256] truncate">{session.roleLabel}</div>
            </div>
          </button>

          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => switchDemoRole('customer')}
              className={`h-8 rounded-lg text-[11px] font-semibold cursor-pointer ${
                isCustomer
                  ? 'bg-[#C85008] text-white'
                  : 'bg-white border border-[#E5D6CE] text-[#5C4A3F]'
              }`}
            >
              ผู้ซื้อ
            </button>
            <button
              type="button"
              onClick={() => switchDemoRole('merchant')}
              className={`h-8 rounded-lg text-[11px] font-semibold cursor-pointer ${
                isMerchant
                  ? 'bg-[#C85008] text-white'
                  : 'bg-white border border-[#E5D6CE] text-[#5C4A3F]'
              }`}
            >
              ร้านค้า
            </button>
            <button
              type="button"
              onClick={() => switchDemoRole('admin')}
              className={`h-8 rounded-lg text-[11px] font-semibold cursor-pointer ${
                isAdmin
                  ? 'bg-[#24160E] text-white'
                  : 'bg-white border border-[#E5D6CE] text-[#5C4A3F]'
              }`}
            >
              แอดมิน
            </button>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full h-9 px-3 rounded-xl text-xs font-medium text-[#786256] hover:text-red-600 hover:bg-red-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5">
          {/* Universal Back & X (Exit Page) Control Bar across every screen */}
          <div className="mb-3.5 flex items-center justify-between gap-2 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#EFE0D7] px-2.5 py-2 shadow-xs">
            <button
              type="button"
              onClick={goBackPage}
              className="h-9 px-3 rounded-xl bg-[#FDF7F4] hover:bg-[#FCEEE8] border border-[#EFE0D7] text-xs font-bold text-[#24160E] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              aria-label="ย้อนกลับ (Back)"
            >
              <ArrowLeft className="w-4 h-4 text-[#C85008]" />
              <span>ย้อนกลับ</span>
            </button>

            <span className="text-xs font-semibold text-[#786256] truncate text-center px-1">
              {currentPageTitle}
            </span>

            <button
              type="button"
              onClick={exitCurrentPage}
              title={isAtRootTab ? 'ออกจากหน้านี้กลับหน้าเข้าสู่ระบบ' : 'ปิดหน้านี้กลับหน้าหลัก'}
              className="h-9 px-3 rounded-xl bg-[#FDF7F4] hover:bg-red-50 border border-[#EFE0D7] hover:border-red-200 text-xs font-bold text-[#5C4A3F] hover:text-red-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              aria-label="ออกจากหน้า"
            >
              <X className="w-4 h-4" />
              <span>ออกจากหน้า</span>
            </button>
          </div>

          {/* FR6: Prominent Live "Food Ready for Pickup" Banner across Customer views */}
          {isCustomer && session.notifyReady !== false && readyCustomerOrders.length > 0 && (
            <div className="mb-4 rounded-2xl bg-emerald-600 text-white p-3.5 sm:p-4 shadow-md shadow-emerald-600/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-emerald-100">
                    อาหารพร้อมรับแล้ว! (Ready for Pickup)
                  </p>
                  <p className="text-sm font-bold truncate">
                    คิว {readyCustomerOrders[0].queueNumber} · {readyCustomerOrders[0].stallName} (ล็อค{' '}
                    {readyCustomerOrders[0].stallLock}) · {readyCustomerOrders[0].fastTrackLane}
                  </p>
                </div>
              </div>
              {activeCustomerTab !== 'queue' && (
                <button
                  type="button"
                  onClick={() => setActiveCustomerTab('queue')}
                  className="px-4 py-2 rounded-xl bg-white text-emerald-700 text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>ดูบัตรคิว</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      {!(isCustomer && (activeCustomerTab === 'stall' || activeCustomerTab === 'checkout')) ? (
        <nav
          aria-label="เมนูหลัก"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F0DFD6] pb-safe"
        >
          <div className="grid grid-cols-5 h-16 items-center">
            {isAdmin
              ? adminNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeAdminTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveAdminTab(item.id)}
                      className={`relative flex flex-col items-center justify-center h-full px-1 transition-colors ${
                        active ? 'text-[#C85008]' : 'text-[#786256]'
                      }`}
                    >
                      <div className="relative">
                        <Icon className="w-5 h-5" />
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#24160E] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold mt-1 whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })
              : isMerchant
              ? merchantNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeMerchantTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMerchantTab(item.id)}
                      className={`relative flex flex-col items-center justify-center h-full px-1 transition-colors ${
                        active ? 'text-[#C85008]' : 'text-[#786256]'
                      }`}
                    >
                      <div className="relative">
                        <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold mt-1 whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })
              : customerNav.map((item) => {
                  const Icon = item.icon;
                  const active = currentCustomerTabForNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveCustomerTab(item.id)}
                      className={`relative flex flex-col items-center justify-center h-full px-1 transition-colors ${
                        active ? 'text-[#C85008]' : 'text-[#786256]'
                      }`}
                    >
                      <div className="relative">
                        <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C85008] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold mt-1 whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
          </div>
        </nav>
      ) : null}
    </div>
  );
};
