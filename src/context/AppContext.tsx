import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AdminTab,
  CartItem,
  ChatThread,
  ContainerType,
  CustomerTab,
  ExpenseEntry,
  IngredientStock,
  MenuItem,
  MerchantTab,
  Order,
  OrderDay,
  OrderStatus,
  PaymentMethod,
  PickupSlot,
  Stall,
  StoreStatus,
  ToastMessage,
  UserRole,
  UserSession,
  WalletTransaction,
} from '../types';
import {
  CURRENT_MONTH_KEY,
  IMAGES,
  INITIAL_CHAT_THREADS,
  INITIAL_EXPENSES,
  INITIAL_INGREDIENTS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_PICKUP_SLOTS,
  INITIAL_STALLS,
  INITIAL_WALLET_TRANSACTIONS,
} from '../data/mockData';

interface AppContextValue {
  // Auth & Navigation
  session: UserSession | null;
  activeCustomerTab: CustomerTab;
  setActiveCustomerTab: (tab: CustomerTab) => void;
  activeMerchantTab: MerchantTab;
  setActiveMerchantTab: (tab: MerchantTab) => void;
  activeAdminTab: AdminTab;
  setActiveAdminTab: (tab: AdminTab) => void;
  goBackPage: () => void;
  exitCurrentPage: () => void;
  lastLoginPortal: 'customer' | 'merchant';
  setLastLoginPortal: (portal: 'customer' | 'merchant') => void;
  login: (params: {
    role: UserRole;
    identifier: string;
    rememberMe?: boolean;
    persona?: 'student' | 'lecturer';
    stallId?: string;
    merchantRole?: 'owner' | 'chef';
  }) => void;
  loginDemoSSO: (role: UserRole) => void;
  guestBrowse: () => void;
  registerDemo: (name: string, studentId: string, phone: string, roleType?: string) => void;
  updateCustomerProfile: (patch: Partial<UserSession>) => void;
  logout: () => void;
  switchDemoRole: (role: UserRole) => void;

  // Customer Browse & Cart
  stalls: Stall[];
  selectedStallId: string;
  openStallMenu: (stallId: string) => void;
  orderDay: OrderDay;
  setOrderDay: (day: OrderDay) => void;
  pickupSlots: PickupSlot[];
  selectedSlotId: string;
  setSelectedSlotId: (slotId: string) => void;
  containerType: ContainerType;
  setContainerType: (type: ContainerType) => void;
  cart: CartItem[];
  addToCart: (
    item: MenuItem,
    options?: { spiceLevel?: string; eggOption?: string; extraPrice?: number; note?: string }
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;

  // Checkout & Orders
  pendingOrder: Order | null;
  orders: Order[];
  createPendingOrder: () => Order | null;
  confirmOrderPayment: (
    orderId: string,
    method: PaymentMethod,
    proof?: { transferRef?: string; slipDataUrl?: string; slipFileName?: string }
  ) => boolean;
  verifyOrderPayment: (orderId: string, decision: 'verified' | 'rejected') => void;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  batchAcceptNewOrders: () => void;
  cancelOrder: (orderId: string) => void;
  requestExtension: (orderId: string, minutes: number, reason: string) => void;
  resolveExtension: (orderId: string, decision: 'approved' | 'declined') => void;
  reorderToCart: (order: Order) => void;
  simulateRushOrders: () => void;

  // Real Wallet Ledger (verified entries only)
  walletBalance: number;
  pendingTopUpTotal: number;
  walletTransactions: WalletTransaction[];
  requestWalletTopUp: (params: {
    amount: number;
    transferRef?: string;
    slipDataUrl?: string;
    slipFileName?: string;
  }) => void;
  approveWalletTopUp: (txId: string) => void;
  rejectWalletTopUp: (txId: string) => void;

  // Admin Expenses & COGS
  expenses: ExpenseEntry[];
  addExpense: (entry: Omit<ExpenseEntry, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateMenuCostPrice: (menuId: string, costPrice: number) => void;

  // Merchant & Admin Menu, Ingredients, Stalls
  menuItems: MenuItem[];
  ingredients: IngredientStock[];
  chefMode: boolean;
  setChefMode: (v: boolean) => void;
  toggleMenuAvailability: (menuId: string) => void;
  restockMenuItem: (menuId: string, delta: number) => void;
  addMenuItem: (item: Omit<MenuItem, 'id' | 'stallId' | 'image'>) => void;
  updateMenuItem: (menuId: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (menuId: string) => void;
  restockIngredient: (ingId: string, deltaAmount: number) => void;
  updateStallStatus: (stallId: string, status: StoreStatus) => void;
  updateStallSettings: (stallId: string, patch: Partial<Stall>) => void;
  addStall: (
    stall: Omit<Stall, 'id' | 'rating' | 'reviewCount' | 'queueCount'>
  ) => Stall;
  deleteStall: (stallId: string) => void;

  // Chat
  chatThreads: ChatThread[];
  sendChatMessage: (threadId: string, sender: 'customer' | 'merchant', text: string) => void;
  markThreadRead: (threadId: string) => void;
  openOrCreateChatForOrder: (order: Order) => string;

  // Notifications & Toasts
  toasts: ToastMessage[];
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEY = 'campus_food_preorder_v3';
const AUTH_STORAGE_KEY = 'campus_food_auth_v4';
const WALLET_LEDGER_KEY = 'campus_food_wallet_ledger_v5';
const EXPENSES_STORAGE_KEY = 'campus_food_expenses_v5';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function loadSavedWalletLedger(): WalletTransaction[] {
  try {
    const raw = localStorage.getItem(WALLET_LEDGER_KEY);
    if (!raw) return INITIAL_WALLET_TRANSACTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_WALLET_TRANSACTIONS;
  } catch {
    return INITIAL_WALLET_TRANSACTIONS;
  }
}

function loadSavedExpenses(): ExpenseEntry[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return INITIAL_EXPENSES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_EXPENSES;
  } catch {
    return INITIAL_EXPENSES;
  }
}

function loadSavedSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getNextOrderIdentifiers(existingOrders: Order[]) {
  const maxOrd = existingOrders.reduce((max, o) => {
    const num = parseInt(o.id.replace(/\D/g, ''), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 90213);

  const maxQueue = existingOrders.reduce((max, o) => {
    const num = parseInt(o.queueNumber.replace(/\D/g, ''), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 46);

  const nextOrd = maxOrd + 1;
  const nextQ = maxQueue + 1;
  return {
    orderId: `ORD-${nextOrd}`,
    queueNumber: `#A-${String(nextQ).padStart(3, '0')}`,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = loadSavedState();

  const [session, setSession] = useState<UserSession | null>(() => loadSavedSession());
  const [rememberSession, setRememberSession] = useState<boolean>(() => loadSavedSession() !== null);
  const [lastLoginPortal, setLastLoginPortal] = useState<'customer' | 'merchant'>(
    saved?.lastLoginPortal ?? 'customer'
  );
  const [activeCustomerTab, setActiveCustomerTabRaw] = useState<CustomerTab>(
    saved?.activeCustomerTab ?? 'home'
  );
  const [activeMerchantTab, setActiveMerchantTabRaw] = useState<MerchantTab>(
    saved?.activeMerchantTab ?? 'orders'
  );
  const [activeAdminTab, setActiveAdminTabRaw] = useState<AdminTab>(
    saved?.activeAdminTab ?? 'overview'
  );
  const [customerNavHistory, setCustomerNavHistory] = useState<CustomerTab[]>([]);
  const [merchantNavHistory, setMerchantNavHistory] = useState<MerchantTab[]>([]);
  const [adminNavHistory, setAdminNavHistory] = useState<AdminTab[]>([]);

  const setActiveCustomerTab = (tab: CustomerTab) => {
    if (tab !== activeCustomerTab) {
      setCustomerNavHistory((prev) => [...prev.slice(-10), activeCustomerTab]);
    }
    setActiveCustomerTabRaw(tab);
  };

  const setActiveMerchantTab = (tab: MerchantTab) => {
    if (tab !== activeMerchantTab) {
      setMerchantNavHistory((prev) => [...prev.slice(-10), activeMerchantTab]);
    }
    setActiveMerchantTabRaw(tab);
  };

  const setActiveAdminTab = (tab: AdminTab) => {
    if (tab !== activeAdminTab) {
      setAdminNavHistory((prev) => [...prev.slice(-10), activeAdminTab]);
    }
    setActiveAdminTabRaw(tab);
  };

  const [stalls, setStalls] = useState<Stall[]>(saved?.stalls ?? INITIAL_STALLS);
  const [selectedStallId, setSelectedStallId] = useState<string>(
    saved?.selectedStallId ?? 'stall-a04'
  );
  const [orderDay, setOrderDay] = useState<OrderDay>(saved?.orderDay ?? 'today');
  const [pickupSlots, setPickupSlots] = useState<PickupSlot[]>(
    saved?.pickupSlots ?? INITIAL_PICKUP_SLOTS
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    saved?.selectedSlotId ?? 'slot-1200'
  );
  const [containerType, setContainerType] = useState<ContainerType>(
    saved?.containerType ?? 'takeaway'
  );
  const [cart, setCart] = useState<CartItem[]>(saved?.cart ?? []);

  const [orders, setOrders] = useState<Order[]>(saved?.orders ?? INITIAL_ORDERS);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(saved?.pendingOrder ?? null);

  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(() =>
    loadSavedWalletLedger()
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() => loadSavedExpenses());

  // Derived strictly from verified/confirmed ledger entries (starts at ฿0.00)
  const walletBalance = walletTransactions
    .filter((tx) => tx.status === 'confirmed')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const pendingTopUpTotal = walletTransactions
    .filter((tx) => tx.status === 'pending' && tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    saved?.menuItems ?? INITIAL_MENU_ITEMS
  );
  const [ingredients, setIngredients] = useState<IngredientStock[]>(
    saved?.ingredients ?? INITIAL_INGREDIENTS
  );
  const [chefMode, setChefMode] = useState<boolean>(saved?.chefMode ?? false);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(
    saved?.chatThreads ?? INITIAL_CHAT_THREADS
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      if (session && rememberSession) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [session, rememberSession]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lastLoginPortal,
          activeCustomerTab,
          activeMerchantTab,
          activeAdminTab,
          stalls,
          selectedStallId,
          orderDay,
          pickupSlots,
          selectedSlotId,
          containerType,
          cart,
          orders,
          pendingOrder,
          menuItems,
          ingredients,
          chefMode,
          chatThreads,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    lastLoginPortal,
    activeCustomerTab,
    activeMerchantTab,
    activeAdminTab,
    stalls,
    selectedStallId,
    orderDay,
    pickupSlots,
    selectedSlotId,
    containerType,
    cart,
    orders,
    pendingOrder,
    menuItems,
    ingredients,
    chefMode,
    chatThreads,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(WALLET_LEDGER_KEY, JSON.stringify(walletTransactions));
    } catch {
      // Ignore storage quota issues (e.g. very large slip data)
    }
  }, [walletTransactions]);

  useEffect(() => {
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage quota issues
    }
  }, [expenses]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const login = ({
    role,
    identifier,
    rememberMe = false,
    persona = 'student',
    stallId,
    merchantRole = 'owner',
  }: {
    role: UserRole;
    identifier: string;
    rememberMe?: boolean;
    persona?: 'student' | 'lecturer';
    stallId?: string;
    merchantRole?: 'owner' | 'chef';
  }) => {
    setRememberSession(Boolean(rememberMe));
    if (role === 'admin') {
      const adminMail = identifier.includes('@') ? identifier : 'admin@utcc.ac.th';
      setSession({
        id: 'admin-001',
        name: 'พัชร์ลิตา (ผู้ดูแลระบบโรงอาหาร)',
        role: 'admin',
        roleLabel: `ผู้ดูแลระบบ · ${adminMail}`,
        studentOrStaffId: adminMail,
        email: adminMail,
        phone: '02-697-6000',
        authMethod: 'password',
      });
      setActiveAdminTab('overview');
      showToast(`ยืนยันอีเมล ${adminMail} และเข้าสู่ระบบผู้ดูแลระบบสำเร็จ`, 'success');
    } else if (role === 'merchant') {
      const matchedStall =
        stalls.find((s) => s.id === stallId) ??
        stalls.find((s) => identifier.toUpperCase().includes(s.lockCode.toUpperCase())) ??
        stalls[0];
      const isChef = merchantRole === 'chef';
      setLastLoginPortal('merchant');
      setSession({
        id: `merchant-${matchedStall.lockCode.toLowerCase()}`,
        name: isChef
          ? `เชฟหน้าเตา · ร้าน${matchedStall.name}`
          : `ผู้จัดการร้าน${matchedStall.name}`,
        role: 'merchant',
        roleLabel: `${isChef ? 'เชฟ / ผู้ช่วยกุ๊ก' : 'เจ้าของร้าน'} · ล็อค ${matchedStall.lockCode}`,
        studentOrStaffId: identifier || `STALL-${matchedStall.lockCode}`,
        phone: matchedStall.phone,
        merchantStallId: matchedStall.id,
        merchantRole,
        authMethod: 'password',
      });
      setChefMode(isChef);
      setActiveMerchantTab(isChef ? 'menu' : 'orders');
      showToast(
        isChef
          ? `เข้าสู่ระบบครัว (โหมดเชฟ) ร้าน${matchedStall.name} สำเร็จ`
          : `เข้าสู่ระบบร้าน${matchedStall.name} (ล็อค ${matchedStall.lockCode}) สำเร็จ`,
        'success'
      );
    } else if (persona === 'lecturer' || identifier.toLowerCase().includes('prof') || identifier.toLowerCase().includes('aj')) {
      setLastLoginPortal('customer');
      setSession({
        id: 'stu-660101',
        name: 'อ.วิภาดา (ผู้สอนวันอาทิตย์)',
        role: 'customer',
        roleLabel: 'อาจารย์ผู้สอนวันอาทิตย์',
        studentOrStaffId: identifier || 'PROF-SUN01',
        phone: '089-882-1190',
        email: 'wipada.s@utcc.ac.th',
        faculty: 'คณะบริหารธุรกิจ',
        defaultContainer: 'takeaway',
        defaultSpiceLevel: 'เผ็ดน้อย',
        defaultOrderDay: 'sunday',
        allergies: '',
        notifyReady: true,
        notifyPeak: true,
        authMethod: 'password',
      });
      setOrderDay('sunday');
      setActiveCustomerTab('home');
      showToast('เข้าสู่ระบบอาจารย์ผู้สอนสำเร็จ (แสดงร้านเปิดวันอาทิตย์)', 'success');
    } else {
      setLastLoginPortal('customer');
      setSession({
        id: 'stu-660101',
        name: 'น้องสมชาย ใจดี',
        role: 'customer',
        roleLabel: 'นศ. ปี 2',
        studentOrStaffId: identifier || '66010123',
        phone: '081-987-6543',
        email: '66010123@utcc.ac.th',
        faculty: 'คณะวิทยาศาสตร์และเทคโนโลยี',
        defaultContainer: 'takeaway',
        defaultSpiceLevel: 'เผ็ดปกติ',
        defaultOrderDay: 'today',
        allergies: '',
        notifyReady: true,
        notifyPeak: true,
        authMethod: 'password',
      });
      setActiveCustomerTab('home');
      showToast('เข้าสู่ระบบผู้รับบริการสำเร็จ', 'success');
    }
  };

  const loginDemoSSO = (role: UserRole) => {
    if (role === 'admin') {
      setSession({
        id: 'admin-001',
        name: 'พัชร์ลิตา (ผู้ดูแลระบบ)',
        role: 'admin',
        roleLabel: 'ผู้ดูแลระบบ (Admin)',
        studentOrStaffId: 'SSO-ADMIN-01',
        phone: '02-697-6000',
        authMethod: 'sso_demo',
      });
      setActiveAdminTab('overview');
      showToast('เข้าสู่ระบบผู้ดูแลระบบผ่าน SSO (เดโม) สำเร็จ', 'info');
    } else if (role === 'merchant') {
      setSession({
        id: 'merchant-a04',
        name: 'เจ๊ดำ (ร้านข้าวแกงเจ๊ดำ)',
        role: 'merchant',
        roleLabel: 'ร้านค้าล็อค A04',
        studentOrStaffId: 'SSO-MERCHANT-A04',
        phone: '089-123-8921',
        authMethod: 'sso_demo',
      });
      setActiveMerchantTab('orders');
      showToast('เข้าสู่ระบบร้านค้าผ่าน SSO (เดโม) สำเร็จ', 'info');
    } else {
      setSession({
        id: 'stu-660101',
        name: 'น้องสมชาย ใจดี',
        role: 'customer',
        roleLabel: 'นศ. ปี 2',
        studentOrStaffId: '66010123@utcc.ac.th',
        phone: '081-987-6543',
        email: '66010123@utcc.ac.th',
        faculty: 'คณะวิทยาศาสตร์และเทคโนโลยี',
        defaultContainer: 'takeaway',
        defaultSpiceLevel: 'เผ็ดปกติ',
        defaultOrderDay: 'today',
        allergies: '',
        notifyReady: true,
        notifyPeak: true,
        authMethod: 'sso_demo',
      });
      setActiveCustomerTab('home');
      showToast('เข้าสู่ระบบด้วย CMU / UTCC Plus+ SSO (เดโม) สำเร็จ', 'info');
    }
  };

  const guestBrowse = () => {
    setSession({
      id: 'guest-user',
      name: 'ผู้เยี่ยมชม (Guest)',
      role: 'customer',
      roleLabel: 'ทดลองดูเมนู',
      studentOrStaffId: 'GUEST',
      phone: '-',
      email: '-',
      faculty: 'ผู้เยี่ยมชมทั่วไป',
      defaultContainer: 'dine_in',
      defaultSpiceLevel: 'เผ็ดปกติ',
      defaultOrderDay: 'today',
      allergies: '',
      notifyReady: true,
      notifyPeak: false,
      isGuest: true,
      authMethod: 'guest',
    });
    setActiveCustomerTab('home');
    showToast('เข้าชมร้านค้าและเมนูในโหมดทดลองใช้งาน', 'info');
  };

  const registerDemo = (name: string, studentId: string, phone: string, roleType = 'นศ. ใหม่') => {
    setSession({
      id: `stu-${Date.now()}`,
      name: name || 'ผู้ใช้งานใหม่',
      role: 'customer',
      roleLabel: roleType,
      studentOrStaffId: studentId || '67010999',
      phone: phone || '089-000-0000',
      email: `${studentId || '67010999'}@utcc.ac.th`,
      faculty: 'คณะบริหารธุรกิจ',
      defaultContainer: 'takeaway',
      defaultSpiceLevel: 'เผ็ดปกติ',
      defaultOrderDay: 'today',
      allergies: '',
      notifyReady: true,
      notifyPeak: true,
      authMethod: 'password',
    });
    setActiveCustomerTab('home');
    showToast('ลงทะเบียนและเข้าสู่ระบบสำเร็จ (โหมดเดโม)', 'success');
  };

  const updateCustomerProfile = (patch: Partial<UserSession>) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        ...patch,
        isGuest: patch.isGuest !== undefined ? patch.isGuest : prev.isGuest,
      };
    });
    if (patch.defaultContainer) {
      setContainerType(patch.defaultContainer);
    }
    if (patch.defaultOrderDay) {
      setOrderDay(patch.defaultOrderDay);
    }
    showToast('บันทึกข้อมูลโปรไฟล์ผู้รับบริการเรียบร้อย', 'success');
  };

  const logout = () => {
    if (session?.role === 'merchant') {
      setLastLoginPortal('merchant');
    } else if (session?.role === 'customer') {
      setLastLoginPortal('customer');
    }
    setCustomerNavHistory([]);
    setMerchantNavHistory([]);
    setAdminNavHistory([]);
    setRememberSession(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const goBackPage = () => {
    if (!session) return;
    if (session.role === 'customer') {
      if (customerNavHistory.length > 0) {
        const prev = customerNavHistory[customerNavHistory.length - 1];
        setCustomerNavHistory((h) => h.slice(0, -1));
        setActiveCustomerTabRaw(prev);
      } else if (activeCustomerTab !== 'home') {
        setActiveCustomerTabRaw('home');
      } else {
        logout();
      }
    } else if (session.role === 'merchant') {
      if (merchantNavHistory.length > 0) {
        const prev = merchantNavHistory[merchantNavHistory.length - 1];
        setMerchantNavHistory((h) => h.slice(0, -1));
        setActiveMerchantTabRaw(prev);
      } else if (activeMerchantTab !== 'orders') {
        setActiveMerchantTabRaw('orders');
      } else {
        logout();
      }
    } else if (session.role === 'admin') {
      if (adminNavHistory.length > 0) {
        const prev = adminNavHistory[adminNavHistory.length - 1];
        setAdminNavHistory((h) => h.slice(0, -1));
        setActiveAdminTabRaw(prev);
      } else if (activeAdminTab !== 'overview') {
        setActiveAdminTabRaw('overview');
      } else {
        logout();
      }
    }
  };

  const exitCurrentPage = () => {
    if (!session) return;
    if (session.role === 'customer') {
      if (activeCustomerTab !== 'home') {
        if (activeCustomerTab === 'checkout') {
          setPendingOrder(null);
        }
        setCustomerNavHistory([]);
        setActiveCustomerTabRaw('home');
        showToast('ออกจากหน้าปัจจุบันกลับสู่หน้าหลักแล้ว', 'info');
      } else {
        logout();
      }
    } else if (session.role === 'merchant') {
      if (activeMerchantTab !== 'orders') {
        setMerchantNavHistory([]);
        setActiveMerchantTabRaw('orders');
        showToast('ออกจากหน้าปัจจุบันกลับสู่หน้าออเดอร์สดแล้ว', 'info');
      } else {
        logout();
      }
    } else if (session.role === 'admin') {
      if (activeAdminTab !== 'overview') {
        setAdminNavHistory([]);
        setActiveAdminTabRaw('overview');
        showToast('ออกจากหน้าปัจจุบันกลับสู่ภาพรวมระบบแล้ว', 'info');
      } else {
        logout();
      }
    }
  };

  const switchDemoRole = (role: UserRole) => {
    if (role === 'admin') {
      setSession({
        id: 'admin-001',
        name: 'พัชร์ลิตา (ผู้ดูแลระบบ)',
        role: 'admin',
        roleLabel: 'ผู้ดูแลระบบ (Admin)',
        studentOrStaffId: 'ADMIN-01',
        phone: '02-697-6000',
        authMethod: 'password',
      });
      setActiveAdminTab('overview');
      showToast('สลับเป็นมุมมองผู้ดูแลระบบ (System Admin)', 'info');
    } else if (role === 'merchant') {
      setSession({
        id: 'merchant-a04',
        name: 'เจ๊ดำ (ร้านข้าวแกงเจ๊ดำ)',
        role: 'merchant',
        roleLabel: 'ร้านค้าล็อค A04',
        studentOrStaffId: 'STALL-A04',
        phone: '089-123-8921',
        authMethod: 'password',
      });
      setActiveMerchantTab('orders');
      showToast('สลับเป็นมุมมองร้านค้า (ร้านข้าวแกงเจ๊ดำ)', 'info');
    } else {
      setSession({
        id: 'stu-660101',
        name: 'น้องสมชาย ใจดี',
        role: 'customer',
        roleLabel: 'นศ. ปี 2',
        studentOrStaffId: '66010123',
        phone: '081-987-6543',
        email: '66010123@utcc.ac.th',
        faculty: 'คณะวิทยาศาสตร์และเทคโนโลยี',
        defaultContainer: 'takeaway',
        defaultSpiceLevel: 'เผ็ดปกติ',
        defaultOrderDay: 'today',
        allergies: '',
        notifyReady: true,
        notifyPeak: true,
        authMethod: 'password',
      });
      setActiveCustomerTab('home');
      showToast('สลับเป็นมุมมองผู้รับบริการ (นักศึกษา/อาจารย์)', 'info');
    }
  };

  const openStallMenu = (stallId: string) => {
    if (cart.length > 0 && cart[0].stallId !== stallId) {
      setCart([]);
      showToast('เปลี่ยนร้านใหม่ ระบบล้างตะกร้าร้านเดิมแล้ว', 'info');
    }
    setSelectedStallId(stallId);
    setActiveCustomerTab('stall');
  };

  const addToCart = (
    item: MenuItem,
    options?: { spiceLevel?: string; eggOption?: string; extraPrice?: number; note?: string }
  ) => {
    if (!item.isAvailable || item.stock <= 0) {
      showToast('เมนูนี้หมดชั่วคราว', 'error');
      return;
    }
    const stall = stalls.find((s) => s.id === item.stallId);
    if (stall && stall.status !== 'open') {
      showToast('ร้านค้าพักรับออเดอร์ชั่วคราว', 'error');
      return;
    }

    const currentQtyOfItem = cart
      .filter((c) => c.menuItemId === item.id)
      .reduce((s, c) => s + c.quantity, 0);

    if (currentQtyOfItem >= item.stock) {
      showToast(`ไม่สามารถสั่งเกินจำนวนคงเหลือ (${item.stock} จาน) ของร้านได้`, 'error');
      return;
    }

    if (cart.length > 0 && cart[0].stallId !== item.stallId) {
      setCart([]);
    }
    const spiceLevel = options?.spiceLevel ?? item.spiceOptions?.[0] ?? 'ปกติ';
    const eggOption = options?.eggOption;
    const note = options?.note?.trim() || undefined;
    const unitPrice = item.price + (options?.extraPrice ?? 0);

    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.menuItemId === item.id &&
          c.spiceLevel === spiceLevel &&
          c.eggOption === eggOption &&
          c.note === note
      );
      if (existing) {
        return prev.map((c) =>
          c.cartItemId === existing.cartItemId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          menuItemId: item.id,
          stallId: item.stallId,
          name: item.name,
          basePrice: item.price,
          unitPrice,
          quantity: 1,
          spiceLevel,
          eggOption,
          note,
          image: item.image,
        },
      ];
    });
    showToast(`เพิ่ม "${item.name}" ลงตะกร้าแล้ว`, 'success');
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    if (delta > 0) {
      const target = cart.find((c) => c.cartItemId === cartItemId);
      if (target) {
        const menu = menuItems.find((m) => m.id === target.menuItemId);
        const totalInCart = cart
          .filter((c) => c.menuItemId === target.menuItemId)
          .reduce((s, c) => s + c.quantity, 0);
        if (menu && totalInCart >= menu.stock) {
          showToast(`เมนูนี้คงเหลือสูงสุด ${menu.stock} จาน`, 'error');
          return;
        }
      }
    }
    setCart((prev) =>
      prev
        .map((c) => (c.cartItemId === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const createPendingOrder = (): Order | null => {
    if (cart.length === 0) {
      showToast('กรุณาเลือกอาหารอย่างน้อย 1 รายการ', 'error');
      return null;
    }

    // Validate stock accuracy (NFR3)
    for (const c of cart) {
      const menu = menuItems.find((m) => m.id === c.menuItemId);
      const totalRequested = cart
        .filter((x) => x.menuItemId === c.menuItemId)
        .reduce((s, x) => s + x.quantity, 0);
      if (!menu || !menu.isAvailable || totalRequested > menu.stock) {
        showToast(`"${c.name}" มีสต็อกไม่เพียงพอ กรุณาปรับจำนวนใหม่`, 'error');
        return null;
      }
    }

    const slot = pickupSlots.find((s) => s.id === selectedSlotId);
    if (!slot || slot.remaining <= 0) {
      showToast('รอบรับอาหารนี้เต็มแล้ว กรุณาเลือกรอบอื่น', 'error');
      return null;
    }
    const stall = stalls.find((s) => s.id === cart[0].stallId) ?? stalls[0];
    if (orderDay === 'sunday' && !stall.openSunday) {
      showToast('ร้านนี้ปิดให้บริการในวันอาทิตย์ กรุณาเลือกร้านที่เปิดวันอาทิตย์', 'error');
      return null;
    }

    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const containerFee = containerType === 'takeaway' ? 5 : 0;
    const total = subtotal + containerFee;
    const { orderId, queueNumber } = getNextOrderIdentifiers(orders);

    const newOrder: Order = {
      id: orderId,
      queueNumber,
      stallId: stall.id,
      stallName: stall.name,
      stallLock: stall.lockCode,
      customerId: session?.id ?? 'stu-660101',
      customerName: session?.isGuest ? 'ผู้เยี่ยมชม (เดโม)' : session?.name ?? 'น้องสมชาย ใจดี',
      customerRoleLabel: session?.roleLabel ?? 'นศ. ปี 2',
      customerPhone: session?.phone && session.phone !== '-' ? session.phone : '081-987-6543',
      items: cart.map((c) => ({
        menuItemId: c.menuItemId,
        name: c.name,
        quantity: c.quantity,
        unitPrice: c.unitPrice,
        optionsSummary: [
          `รสชาติ: ${c.spiceLevel}`,
          ...(c.eggOption ? [c.eggOption] : []),
          containerType === 'takeaway' ? 'รูปแบบ: กล่องชานอ้อย (+5 ฿)' : 'รูปแบบ: ทานที่โรงอาหาร (ฟรี)',
        ],
        note: c.note,
      })),
      containerType,
      containerFee,
      subtotal,
      total,
      orderDay,
      pickupSlot: `${orderDay === 'sunday' ? 'วันอาทิตย์ ' : ''}${slot.timeRange} น.`,
      fastTrackLane: 'Fast Track ช่อง 2',
      paymentMethod: 'promptpay',
      paymentStatus: 'pending',
      status: 'pending_payment',
      createdAt:
        new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.',
    };
    setPendingOrder(newOrder);
    setActiveCustomerTab('checkout');
    return newOrder;
  };

  const confirmOrderPayment = (
    orderId: string,
    method: PaymentMethod,
    proof?: { transferRef?: string; slipDataUrl?: string; slipFileName?: string }
  ): boolean => {
    const target = pendingOrder && pendingOrder.id === orderId ? pendingOrder : null;
    if (!target) return false;

    if (method === 'wallet' && walletBalance < target.total) {
      showToast('ยอดเงินจริงใน Campus Wallet ไม่เพียงพอ กรุณาเติมเงินหรือสแกน QR PromptPay', 'error');
      return false;
    }

    if (method === 'wallet') {
      setWalletTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          title: `สั่งอาหาร ${target.queueNumber} · ${target.stallName}`,
          subtitle: 'ตัดยอดจริงจาก Campus Wallet',
          amount: -target.total,
          timestamp: new Date().toLocaleString('th-TH', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          status: 'confirmed',
          userId: session?.id,
          userName: session?.name,
        },
        ...prev,
      ]);
    }

    const paidOrder: Order = {
      ...target,
      paymentMethod: method,
      paymentStatus: 'paid',
      verificationStatus: method === 'wallet' ? 'verified' : 'pending_verify',
      transferRef: proof?.transferRef?.trim() || undefined,
      slipDataUrl: proof?.slipDataUrl,
      slipFileName: proof?.slipFileName,
      monthKey: CURRENT_MONTH_KEY,
      status: 'new',
    };

    setOrders((prev) => [paidOrder, ...prev]);
    setPendingOrder(null);
    setCart([]);

    setMenuItems((prev) =>
      prev.map((m) => {
        const orderedQty = paidOrder.items
          .filter((i) => i.menuItemId === m.id)
          .reduce((s, i) => s + i.quantity, 0);
        if (!orderedQty) return m;
        const nextStock = Math.max(0, m.stock - orderedQty);
        return { ...m, stock: nextStock, isAvailable: nextStock > 0 ? m.isAvailable : false };
      })
    );

    setPickupSlots((prev) =>
      prev.map((s) =>
        paidOrder.pickupSlot.includes(s.timeRange)
          ? { ...s, remaining: Math.max(0, s.remaining - 1) }
          : s
      )
    );

    setStalls((prev) =>
      prev.map((st) =>
        st.id === paidOrder.stallId ? { ...st, queueCount: st.queueCount + 1 } : st
      )
    );

    setActiveCustomerTab('queue');
    showToast(
      method === 'wallet'
        ? `ชำระเงินสำเร็จ! ได้รับบัตรคิว ${paidOrder.queueNumber}`
        : `ส่งหลักฐานการโอนเรียบร้อย! ได้รับบัตรคิว ${paidOrder.queueNumber} (รอแอดมินตรวจสอบสลิป)`,
      'success'
    );
    return true;
  };

  const verifyOrderPayment = (orderId: string, decision: 'verified' | 'rejected') => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              verificationStatus: decision,
              status: decision === 'rejected' && o.status === 'new' ? 'cancelled' : o.status,
            }
          : o
      )
    );
    showToast(
      decision === 'verified' ? 'ยืนยันยอดสลิปออเดอร์สำเร็จแล้ว' : 'ปฏิเสธสลิปและยกเลิกคิวแล้ว',
      decision === 'verified' ? 'success' : 'info'
    );
  };

  const advanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    const labelMap: Record<OrderStatus, string> = {
      pending_payment: 'รอชำระเงิน',
      new: 'คิวใหม่',
      cooking: 'เริ่มปรุงอาหารแล้ว',
      ready: 'แจ้งลูกค้าว่าอาหารพร้อมรับแล้ว!',
      completed: 'ส่งมอบอาหารสำเร็จ',
      cancelled: 'ยกเลิกออเดอร์แล้ว',
    };
    showToast(labelMap[nextStatus], 'success');
  };

  const batchAcceptNewOrders = () => {
    const count = orders.filter((o) => o.status === 'new').length;
    if (count === 0) return;
    setOrders((prev) =>
      prev.map((o) => (o.status === 'new' ? { ...o, status: 'cooking' } : o))
    );
    showToast(`รับคิวใหม่ทั้งหมด ${count} ออเดอร์เข้าสู่คิวกำลังปรุงแล้ว`, 'success');
  };

  const simulateRushOrders = () => {
    setOrders((prev) => {
      const nextOrders = [...prev];
      const names = ['อ.กมล (สอนวันอาทิตย์)', 'น.ส.สุนิสา', 'นายธนกฤต', 'อ.ปกรณ์', 'น.ส.กัญญา'];
      const roles = ['อาจารย์', 'นศ. ปี 1', 'นศ. ปี 3', 'อาจารย์', 'นศ. ปี 2'];
      for (let i = 0; i < 5; i++) {
        const { orderId, queueNumber } = getNextOrderIdentifiers(nextOrders);
        nextOrders.unshift({
          id: orderId,
          queueNumber,
          stallId: 'stall-a04',
          stallName: 'ข้าวแกงเจ๊ดำ',
          stallLock: 'A04',
          customerId: `rush-${Date.now()}-${i}`,
          customerName: names[i],
          customerRoleLabel: roles[i],
          customerPhone: '081-555-010' + i,
          items: [
            {
              menuItemId: 'menu-1',
              name: i % 2 === 0 ? 'ข้าวราดกะเพราไก่โบราณไข่ดาวกรอบ' : 'แกงเขียวหวานไก่ + ไข่พะโล้โบราณ',
              quantity: 1,
              unitPrice: i % 2 === 0 ? 60 : 55,
              optionsSummary: ['เผ็ดปกติ', 'รูปแบบ: ใส่กล่อง (+5 ฿)'],
            },
          ],
          containerType: 'takeaway',
          containerFee: 5,
          subtotal: i % 2 === 0 ? 60 : 55,
          total: i % 2 === 0 ? 65 : 60,
          pickupSlot: '12:00 - 12:15 น.',
          fastTrackLane: 'Fast Track ช่อง 2',
          paymentMethod: i % 2 === 0 ? 'wallet' : 'promptpay',
          paymentStatus: 'paid',
          verificationStatus: 'verified',
          monthKey: CURRENT_MONTH_KEY,
          status: 'new',
          createdAt: 'เมื่อสักครู่',
        });
      }
      return nextOrders;
    });
    showToast('จำลองคำสั่งซื้อเร่งด่วน +5 คิวใหม่เรียบร้อย (เลขคิวเรียงลำดับอัตโนมัติ)', 'info');
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
    );
    showToast('ยกเลิกออเดอร์เรียบร้อย', 'info');
  };

  const requestExtension = (orderId: string, minutes: number, reason: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const currentAttempt = order.extensionRequest?.attemptCount ?? 0;
    if (currentAttempt >= 3) {
      showToast('ขอขยายเวลาครบสิทธิ์สูงสุด 3 ครั้งแล้ว', 'error');
      return;
    }

    const newDeadline = minutes === 10 ? '12:25 น.' : '12:30 น.';
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              nearTimeout: true,
              extensionRequest: {
                requestedMinutes: minutes,
                newDeadline,
                reason: reason || 'ติดเรียน/ติดสอนคาบก่อนหน้า',
                attemptCount: currentAttempt + 1,
                maxAttempts: 3,
                status: 'pending',
              },
            }
          : o
      )
    );

    const existingThread = chatThreads.find((t) => t.orderId === orderId);
    const msgText = `ขอขยายเวลารับอาหาร +${minutes} นาที (เป็น ${newDeadline}) เหตุผล: ${reason || 'ติดสอน/ติดเรียน'}`;
    if (existingThread) {
      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === existingThread.id
            ? {
                ...t,
                unreadCount: t.unreadCount + 1,
                extensionMinutes: minutes,
                extensionSummary: msgText,
                extensionAcknowledged: false,
                statusLabel: `+${minutes} นาที`,
                statusTone: 'urgent',
                lastMessageTime: 'เมื่อสักครู่',
                messages: [
                  ...t.messages,
                  { id: `msg-${Date.now()}`, sender: 'customer', text: msgText, timestamp: 'เมื่อสักครู่' },
                ],
              }
            : t
        )
      );
    } else {
      setChatThreads((prev) => [
        {
          id: `chat-${Date.now()}`,
          orderId: order.id,
          queueNumber: order.queueNumber,
          customerName: order.customerName,
          customerRoleLabel: order.customerRoleLabel,
          customerPhone: order.customerPhone,
          menuSummary: order.items[0]?.name ?? 'รายการอาหาร',
          statusLabel: `+${minutes} นาที`,
          statusTone: 'urgent',
          extensionMinutes: minutes,
          extensionSummary: msgText,
          extensionAcknowledged: false,
          unreadCount: 1,
          lastMessageTime: 'เมื่อสักครู่',
          messages: [
            { id: `msg-${Date.now()}`, sender: 'customer', text: msgText, timestamp: 'เมื่อสักครู่' },
          ],
        },
        ...prev,
      ]);
    }
    showToast(`ส่งคำขอขยายเวลารับ +${minutes} นาทีไปยังร้านแล้ว`, 'success');
  };

  const resolveExtension = (orderId: string, decision: 'approved' | 'declined') => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId && o.extensionRequest
          ? {
              ...o,
              nearTimeout: decision === 'declined',
              overdueMinutes: decision === 'approved' ? undefined : o.overdueMinutes,
              extensionRequest: { ...o.extensionRequest, status: decision },
            }
          : o
      )
    );
    setChatThreads((prev) =>
      prev.map((t) =>
        t.orderId === orderId
          ? {
              ...t,
              extensionAcknowledged: true,
              statusLabel: decision === 'approved' ? 'อนุมัติขยายเวลา' : 'ปฏิเสธขยายเวลา',
              statusTone: decision === 'approved' ? 'success' : 'warning',
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'merchant',
                  text:
                    decision === 'approved'
                      ? 'รับทราบครับ ทางร้านอนุมัติขยายเวลารับอาหารให้เรียบร้อยแล้ว'
                      : 'ขออภัยครับ รอบนี้คิวแน่นมาก รบกวนมารับตามเวลานัดเดิมนะครับ',
                  timestamp: 'เมื่อสักครู่',
                },
              ],
            }
          : t
      )
    );
    showToast(
      decision === 'approved' ? 'อนุมัติขยายเวลารับอาหารให้ลูกค้าแล้ว' : 'แจ้งปฏิเสธคำขอขยายเวลาแล้ว',
      decision === 'approved' ? 'success' : 'info'
    );
  };

  const reorderToCart = (order: Order) => {
    const newCartItems: CartItem[] = order.items.map((item, idx) => {
      const menu = menuItems.find((m) => m.id === item.menuItemId);
      return {
        cartItemId: `ci-reorder-${Date.now()}-${idx}`,
        menuItemId: item.menuItemId,
        stallId: order.stallId,
        name: item.name,
        basePrice: item.unitPrice,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        spiceLevel: 'เผ็ดปกติ',
        note: item.note,
        image: menu?.image ?? IMAGES.dishKaprao,
      };
    });
    setCart(newCartItems);
    setSelectedStallId(order.stallId);
    setActiveCustomerTab('stall');
    showToast(`นำรายการจาก ${order.queueNumber} ใส่ตะกร้าแล้ว`, 'success');
  };

  const requestWalletTopUp = ({
    amount,
    transferRef,
    slipDataUrl,
    slipFileName,
  }: {
    amount: number;
    transferRef?: string;
    slipDataUrl?: string;
    slipFileName?: string;
  }) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('กรุณาระบุจำนวนเงินเติมที่ถูกต้อง', 'error');
      return;
    }
    const nowLabel = new Date().toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    setWalletTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `เติมเงินผ่าน Thai QR (+฿${amount.toFixed(2)})`,
        subtitle: transferRef
          ? `อ้างอิงสลิป: ${transferRef} · รอแอดมินยืนยัน`
          : 'แนบสลิปแล้ว · รอแอดมินยืนยันยอดเงินเข้า',
        amount,
        timestamp: nowLabel,
        status: 'pending',
        transferRef: transferRef?.trim() || undefined,
        slipDataUrl,
        slipFileName,
        userId: session?.id,
        userName: session?.name ?? 'ผู้ใช้งาน',
      },
      ...prev,
    ]);
    showToast(`ส่งคำขอเติมเงิน ฿${amount.toFixed(2)} แล้ว รอแอดมินตรวจสอบสลิปเพื่อปรับยอดจริง`, 'info');
  };

  const approveWalletTopUp = (txId: string) => {
    setWalletTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: 'confirmed',
              subtitle: tx.transferRef
                ? `ยืนยันแล้ว · อ้างอิง ${tx.transferRef}`
                : 'ยืนยันยอดเงินเข้าเรียบร้อยแล้ว',
            }
          : tx
      )
    );
    showToast('อนุมัติเติมเงินเรียบร้อย ยอดเงินจริงในวอลเล็ทอัปเดตแล้ว', 'success');
  };

  const rejectWalletTopUp = (txId: string) => {
    setWalletTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: 'rejected',
              subtitle: 'ไม่พบยอดโอน / สลิปไม่ถูกต้อง',
            }
          : tx
      )
    );
    showToast('ปฏิเสธรายการเติมเงินเรียบร้อยแล้ว', 'info');
  };

  const addExpense = (entry: Omit<ExpenseEntry, 'id'>) => {
    setExpenses((prev) => [{ ...entry, id: `exp-${Date.now()}` }, ...prev]);
    showToast(`บันทึกค่าใช้จ่าย "${entry.title}" ฿${entry.amount.toFixed(2)} แล้ว`, 'success');
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('ลบรายการค่าใช้จ่ายแล้ว', 'info');
  };

  const updateMenuCostPrice = (menuId: string, costPrice: number) => {
    const safeCost = Math.max(0, Number.isFinite(costPrice) ? costPrice : 0);
    setMenuItems((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, costPrice: safeCost } : m))
    );
    showToast('อัปเดตต้นทุนต่อจานเรียบร้อยแล้ว', 'success');
  };

  const toggleMenuAvailability = (menuId: string) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, isAvailable: !m.isAvailable } : m))
    );
    showToast('อัปเดตสถานะเปิดขายเมนูแล้ว', 'success');
  };

  const restockMenuItem = (menuId: string, delta: number) => {
    setMenuItems((prev) =>
      prev.map((m) => {
        if (m.id !== menuId) return m;
        const nextStock = Math.max(0, m.stock + delta);
        return { ...m, stock: nextStock, isAvailable: nextStock > 0 ? true : m.isAvailable };
      })
    );
    showToast(`เติมสต็อก +${delta} จานเรียบร้อย`, 'success');
  };

  const addMenuItem = (item: Omit<MenuItem, 'id' | 'stallId' | 'image'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `menu-${Date.now()}`,
      stallId: 'stall-a04',
      image: IMAGES.dishKaprao,
      spiceOptions: ['ไม่เผ็ด', 'เผ็ดปกติ', 'เผ็ดมาก'],
    };
    setMenuItems((prev) => [newItem, ...prev]);
    showToast(`เพิ่มเมนู "${item.name}" เรียบร้อยแล้ว`, 'success');
  };

  const updateMenuItem = (menuId: string, patch: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === menuId ? { ...m, ...patch } : m)));
    showToast('บันทึกการแก้ไขเมนูและราคาแล้ว', 'success');
  };

  const deleteMenuItem = (menuId: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== menuId));
    showToast('ลบเมนูออกจากรายการร้านแล้ว', 'info');
  };

  const restockIngredient = (ingId: string, deltaAmount: number) => {
    setIngredients((prev) =>
      prev.map((ing) => {
        if (ing.id !== ingId) return ing;
        const nextAmount = ing.amount + deltaAmount;
        const nextPercent = Math.min(100, Math.max(15, ing.percent + 45));
        return {
          ...ing,
          amount: nextAmount,
          percent: nextPercent,
          urgency: nextPercent >= 50 ? 'ok' : 'low',
          statusText: `${nextAmount} ${ing.unit}`,
          remainingLabel: `${nextAmount} ${ing.unit}`,
        };
      })
    );
    showToast('อัปเดตสต็อกวัตถุดิบเรียบร้อย', 'success');
  };

  const updateStallStatus = (stallId: string, status: StoreStatus) => {
    setStalls((prev) => prev.map((s) => (s.id === stallId ? { ...s, status } : s)));
    const text =
      status === 'open'
        ? 'เปิดรับออเดอร์ตามปกติแล้ว'
        : status === 'paused'
        ? 'พักรับออเดอร์ชั่วคราวแล้ว'
        : 'ปิดหน้าร้านออนไลน์แล้ว';
    showToast(text, status === 'open' ? 'success' : 'info');
  };

  const updateStallSettings = (stallId: string, patch: Partial<Stall>) => {
    setStalls((prev) => prev.map((s) => (s.id === stallId ? { ...s, ...patch } : s)));
    if (patch.maxOrdersPerSlot !== undefined) {
      setPickupSlots((prev) =>
        prev.map((slot) => ({
          ...slot,
          maxCapacity: patch.maxOrdersPerSlot!,
          remaining: Math.min(patch.maxOrdersPerSlot!, slot.remaining),
        }))
      );
    }
    showToast('บันทึกการตั้งค่าร้านค้าเรียบร้อย', 'success');
  };

  const addStall = (
    input: Omit<Stall, 'id' | 'rating' | 'reviewCount' | 'queueCount'>
  ): Stall => {
    const newStall: Stall = {
      ...input,
      id: `stall-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      queueCount: 0,
    };
    setStalls((prev) => [newStall, ...prev]);
    showToast(`เพิ่มร้านค้า "${newStall.name}" (ล็อค ${newStall.lockCode}) สำเร็จแล้ว`, 'success');
    return newStall;
  };

  const deleteStall = (stallId: string) => {
    setStalls((prev) => {
      if (prev.length <= 1) {
        showToast('ต้องมีร้านค้าอย่างน้อย 1 ร้านในระบบ', 'error');
        return prev;
      }
      const next = prev.filter((s) => s.id !== stallId);
      if (selectedStallId === stallId && next[0]) {
        setSelectedStallId(next[0].id);
      }
      showToast('ลบร้านค้าออกจากระบบแล้ว', 'info');
      return next;
    });
  };

  const sendChatMessage = (threadId: string, sender: 'customer' | 'merchant', text: string) => {
    if (!text.trim()) return;
    const now =
      new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: sender === 'merchant' ? 0 : t.unreadCount + 1,
              lastMessageTime: now,
              messages: [
                ...t.messages,
                { id: `msg-${Date.now()}`, sender, text: text.trim(), timestamp: now },
              ],
            }
          : t
      )
    );
  };

  const markThreadRead = (threadId: string) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  };

  const openOrCreateChatForOrder = (order: Order): string => {
    const existing = chatThreads.find((t) => t.orderId === order.id);
    if (existing) return existing.id;
    const newId = `chat-${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      orderId: order.id,
      queueNumber: order.queueNumber,
      customerName: order.customerName,
      customerRoleLabel: order.customerRoleLabel,
      customerPhone: order.customerPhone,
      menuSummary: order.items[0]?.name ?? 'ออเดอร์อาหาร',
      statusLabel: 'ออเดอร์ปัจจุบัน',
      statusTone: 'info',
      unreadCount: 0,
      lastMessageTime: 'ตอนนี้',
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'system',
          text: `เริ่มห้องสนทนาสำหรับคิว ${order.queueNumber} · ${order.stallName}`,
          timestamp: 'ตอนนี้',
        },
      ],
    };
    setChatThreads((prev) => [newThread, ...prev]);
    return newId;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(WALLET_LEDGER_KEY);
    localStorage.removeItem(EXPENSES_STORAGE_KEY);
    setStalls(INITIAL_STALLS);
    setPickupSlots(INITIAL_PICKUP_SLOTS);
    setMenuItems(INITIAL_MENU_ITEMS);
    setIngredients(INITIAL_INGREDIENTS);
    setOrders(INITIAL_ORDERS);
    setChatThreads(INITIAL_CHAT_THREADS);
    setWalletTransactions(INITIAL_WALLET_TRANSACTIONS);
    setExpenses(INITIAL_EXPENSES);
    setCart([]);
    setPendingOrder(null);
    setOrderDay('today');
    showToast('รีเซ็ตข้อมูลเดโมเป็นค่าเริ่มต้นแล้ว (วอลเล็ทเริ่มที่ ฿0.00)', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        session,
        lastLoginPortal,
        setLastLoginPortal,
        activeCustomerTab,
        setActiveCustomerTab,
        activeMerchantTab,
        setActiveMerchantTab,
        activeAdminTab,
        setActiveAdminTab,
        goBackPage,
        exitCurrentPage,
        login,
        loginDemoSSO,
        guestBrowse,
        registerDemo,
        updateCustomerProfile,
        logout,
        switchDemoRole,
        stalls,
        selectedStallId,
        openStallMenu,
        orderDay,
        setOrderDay,
        pickupSlots,
        selectedSlotId,
        setSelectedSlotId,
        containerType,
        setContainerType,
        cart,
        addToCart,
        updateCartQuantity,
        clearCart,
        pendingOrder,
        orders,
        createPendingOrder,
        confirmOrderPayment,
        verifyOrderPayment,
        advanceOrderStatus,
        batchAcceptNewOrders,
        cancelOrder,
        requestExtension,
        resolveExtension,
        reorderToCart,
        simulateRushOrders,
        walletBalance,
        pendingTopUpTotal,
        walletTransactions,
        requestWalletTopUp,
        approveWalletTopUp,
        rejectWalletTopUp,
        expenses,
        addExpense,
        deleteExpense,
        updateMenuCostPrice,
        menuItems,
        ingredients,
        chefMode,
        setChefMode,
        toggleMenuAvailability,
        restockMenuItem,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        restockIngredient,
        updateStallStatus,
        updateStallSettings,
        addStall,
        deleteStall,
        chatThreads,
        sendChatMessage,
        markThreadRead,
        openOrCreateChatForOrder,
        toasts,
        showToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
