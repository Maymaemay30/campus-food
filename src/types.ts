export type UserRole = 'customer' | 'merchant' | 'admin';

export type CustomerTab = 'home' | 'stall' | 'checkout' | 'queue' | 'history' | 'wallet' | 'profile';
export type MerchantTab = 'orders' | 'menu' | 'chat' | 'reports' | 'profile';
export type AdminTab = 'overview' | 'finance' | 'sheets' | 'stalls' | 'queues';

export type StoreStatus = 'open' | 'paused' | 'closed';
export type OrderStatus = 'pending_payment' | 'new' | 'cooking' | 'ready' | 'completed' | 'cancelled';
export type ContainerType = 'dine_in' | 'takeaway';
export type PaymentMethod = 'promptpay' | 'wallet';
export type OrderDay = 'today' | 'sunday';

export interface UserSession {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string; // e.g., 'อาจารย์ผู้สอนวันอาทิตย์', 'นศ. ปี 2', 'เจ้าของร้าน', 'ผู้ดูแลระบบ'
  studentOrStaffId: string;
  phone: string;
  email?: string;
  faculty?: string;
  defaultContainer?: ContainerType;
  defaultSpiceLevel?: string;
  defaultOrderDay?: OrderDay;
  allergies?: string;
  notifyReady?: boolean;
  notifyPeak?: boolean;
  merchantStallId?: string;
  merchantRole?: 'owner' | 'chef';
  isGuest?: boolean;
  authMethod: 'password' | 'sso_demo' | 'guest';
}

export interface RecipeSpec {
  badge: string;
  proportions: string;
  chefNote: string;
  isDemoSample?: boolean;
}

export interface MenuItem {
  id: string;
  stallId: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  price: number;
  costPrice?: number;
  image: string;
  stock: number;
  maxStock: number;
  isAvailable: boolean;
  tag?: string;
  spiceOptions?: string[];
  addonOptions?: { id: string; label: string; price: number }[];
  recipeSpec?: RecipeSpec;
}

export interface IngredientStock {
  id: string;
  name: string;
  statusText: string;
  remainingLabel: string;
  percent: number;
  urgency: 'ok' | 'low' | 'out';
  unit: string;
  amount: number;
}

export interface PickupSlot {
  id: string;
  timeRange: string;
  badge?: string;
  remaining: number;
  maxCapacity: number;
  tagText: string;
}

export interface Stall {
  id: string;
  name: string;
  lockCode: string;
  canteenName: string;
  categories: string[];
  rating: number;
  reviewCount: number;
  queueCount: number;
  waitMinutes: number;
  hours: string;
  operatingDays: string;
  openSunday: boolean;
  sundayHours?: string;
  description: string;
  heroTag?: string;
  image: string;
  status: StoreStatus;
  acceptsPreOrder: boolean;
  paymentMethods: string[];
  phone: string;
  promptPayId: string;
  promptPayAccountName: string;
  isVerified: boolean;
  slotDurationMinutes: number;
  maxOrdersPerSlot: number;
  location?: { lat: number; lng: number };
  locationNote?: string;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  stallId: string;
  name: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  spiceLevel: string;
  eggOption?: string;
  note?: string;
  image: string;
}

export interface ExtensionRequest {
  requestedMinutes: number;
  newDeadline: string;
  reason: string;
  attemptCount: number;
  maxAttempts: number;
  status: 'pending' | 'approved' | 'declined';
}

export interface Order {
  id: string; // e.g., ORD-90214
  queueNumber: string; // e.g., #A-042
  stallId: string;
  stallName: string;
  stallLock: string;
  customerId: string;
  customerName: string;
  customerRoleLabel: string;
  customerPhone: string;
  items: {
    menuItemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    optionsSummary: string[];
    note?: string;
  }[];
  containerType: ContainerType;
  containerFee: number;
  subtotal: number;
  total: number;
  orderDay?: OrderDay;
  pickupSlot: string;
  fastTrackLane: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending';
  verificationStatus?: 'verified' | 'pending_verify' | 'rejected';
  transferRef?: string;
  slipDataUrl?: string;
  slipFileName?: string;
  monthKey?: string;
  status: OrderStatus;
  createdAt: string;
  overdueMinutes?: number;
  nearTimeout?: boolean;
  extensionRequest?: ExtensionRequest;
  ratingGiven?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'merchant' | 'system';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  orderId: string;
  queueNumber: string;
  customerName: string;
  customerRoleLabel: string;
  customerPhone: string;
  menuSummary: string;
  statusLabel: string;
  statusTone: 'urgent' | 'success' | 'info' | 'warning';
  extensionMinutes?: number;
  extensionSummary?: string;
  extensionAcknowledged?: boolean;
  unreadCount: number;
  lastMessageTime: string;
  messages: ChatMessage[];
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number; // positive = topup, negative = payment
  timestamp: string;
  status: 'confirmed' | 'pending' | 'rejected';
  transferRef?: string;
  slipDataUrl?: string;
  slipFileName?: string;
  userId?: string;
  userName?: string;
}

export interface ExpenseEntry {
  id: string;
  monthKey: string; // e.g., '2026-12'
  category: 'ค่าวัตถุดิบเสริม' | 'ค่าเช่าล็อค/น้ำไฟ' | 'ค่าบรรจุภัณฑ์' | 'ค่าแรง' | 'อื่นๆ';
  title: string;
  amount: number;
  dateLabel: string;
  note?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
