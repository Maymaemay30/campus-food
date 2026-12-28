import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  Clock,
  Coffee,
  Flame,
  Leaf,
  LogOut,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Star,
  Store,
  User,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { FOOD_CATEGORIES } from '../../../data/mockData';
import { StallLocatorMap } from '../../maps/StallMap';
import { FoodImage, ModalSheet } from '../../ui/Common';
import { StallFormModal } from '../admin/StallFormModal';

export const CustomerHome: React.FC = () => {
  const {
    stalls,
    orderDay,
    setOrderDay,
    pickupSlots,
    selectedSlotId,
    setSelectedSlotId,
    openStallMenu,
    setActiveCustomerTab,
    logout,
    orders,
    showToast,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [notifOpen, setNotifOpen] = useState<boolean>(false);
  const [mapOpen, setMapOpen] = useState<boolean>(false);
  const [mapStallId, setMapStallId] = useState<string | null>(null);
  const [addStallOpen, setAddStallOpen] = useState<boolean>(false);

  const categoryIcon = (id: string) => {
    switch (id) {
      case 'rice':
        return Utensils;
      case 'noodle':
        return Flame;
      case 'clean':
        return Leaf;
      case 'drink':
        return Coffee;
      default:
        return Store;
    }
  };

  const filteredStalls = useMemo(() => {
    return stalls.filter((stall) => {
      if (orderDay === 'sunday' && !stall.openSunday) return false;
      const matchCat =
        selectedCategory === 'all' || stall.categories.includes(selectedCategory);
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        stall.name.toLowerCase().includes(q) ||
        stall.description.toLowerCase().includes(q) ||
        stall.lockCode.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [stalls, orderDay, selectedCategory, searchQuery]);

  const activeNotifications = useMemo(() => {
    const readyOrders = orders.filter((o) => o.status === 'ready');
    return [
      ...readyOrders.map((o) => ({
        id: o.id,
        title: `คิว ${o.queueNumber} พร้อมรับอาหารแล้ว!`,
        desc: `${o.stallName} (ล็อค ${o.stallLock}) · ${o.fastTrackLane}`,
        tone: 'success' as const,
      })),
      {
        id: 'peak-alert',
        title: 'แจ้งเตือนช่วงพีค 12:00 - 12:30 น.',
        desc: 'โรงอาหารกลางมีคนรอ ~650 คน แนะนำสั่งล่วงหน้าเพื่อรับช่อง Fast Track',
        tone: 'warning' as const,
      },
    ];
  }, [orders]);

  return (
    <div className="space-y-5">
      {/* Top Bar Header matching IMG_3554 */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#FCE6DA] text-[#C85008] flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0284C7] tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
              <span>ORDER HOME</span>
            </div>
            <h1 className="text-base sm:text-xl font-bold text-[#24160E] truncate">
              โรงอาหารกลางมหาวิทยาลัยหอการค้าไทย
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMapStallId(null);
              setMapOpen(true);
            }}
            title="แผนที่พิกัดร้านค้า"
            className="w-10 h-10 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0369A1] hover:bg-[#BAE6FD] transition-colors cursor-pointer"
            aria-label="แผนที่พิกัดร้านค้า"
          >
            <MapPin className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setAddStallOpen(true)}
            title="เพิ่มร้านค้าใหม่"
            className="w-10 h-10 rounded-2xl bg-[#C85008] text-white flex items-center justify-center hover:bg-[#A83E04] transition-colors cursor-pointer"
            aria-label="เพิ่มร้านค้าใหม่"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="w-10 h-10 rounded-2xl bg-white border border-[#F0DFD6] flex items-center justify-center text-[#5C4A3F] hover:border-[#C85008] transition-colors cursor-pointer"
            aria-label="ค้นหาร้านหรือเมนู"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            className="relative w-10 h-10 rounded-2xl bg-white border border-[#F0DFD6] flex items-center justify-center text-[#24160E] hover:border-[#C85008] transition-colors cursor-pointer"
            aria-label="การแจ้งเตือน"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#C85008] ring-2 ring-white" />
          </button>
          <button
            type="button"
            onClick={() => setActiveCustomerTab('profile')}
            className="w-10 h-10 rounded-2xl bg-[#FCEEE8] border border-[#F0DFD6] flex items-center justify-center text-[#9A3903] hover:border-[#C85008] transition-colors cursor-pointer"
            aria-label="โปรไฟล์ของฉัน"
          >
            <User className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={logout}
            title="กลับหน้าเข้าสู่ระบบ"
            className="w-10 h-10 rounded-2xl bg-white border border-[#F0DFD6] flex items-center justify-center text-[#786256] hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
            aria-label="กลับหน้าเข้าสู่ระบบ"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {searchOpen && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#8B766A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อร้าน, ล็อค (เช่น A04) หรือเมนูที่อยากทาน..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#E5D6CE] text-sm text-[#24160E] focus:outline-none focus:border-[#C85008]"
            autoFocus
          />
        </div>
      )}

      {/* Top Desktop Grid: Density Card + Popular Pickup Slots matching IMG_3554 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Canteen Density Card (IMG_3554) */}
        <section className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#FFF4DC] via-[#FDECD8] to-[#FCE3D2] border border-[#F4D5BF] p-5 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#FAD9D5] text-[#DC2626] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#B91C1C] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                    ความหนาแน่นปัจจุบัน: <span className="tabular-nums">82%</span>
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-[#24160E] mt-0.5 tabular-nums">
                    คนรอประมาณ ~650 คน
                  </p>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold shrink-0">
                ช่วงพีค
              </span>
            </div>

            {/* Segmented Gauge */}
            <div className="mt-4">
              <div className="h-2.5 w-full rounded-full bg-white/70 overflow-hidden flex gap-0.5">
                <div className="h-full w-[38%] bg-[#0284C7] rounded-l-full" />
                <div className="h-full w-[24%] bg-[#F4A688]" />
                <div className="h-full w-[20%] bg-[#C85008] rounded-r-full" />
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium mt-1.5">
                <span className="text-[#5C4A3F]">สภาวะปกติ (0-400)</span>
                <span className="text-[#B91C1C] font-semibold">พีคเที่ยง (500-900)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white/85 backdrop-blur-xs px-3.5 py-2.5 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#24160E] flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#C85008] shrink-0" />
              <span>แนะนำสั่งล่วงหน้า หลีกเลี่ยงคิวยาว 20 นาที</span>
            </p>
            <button
              type="button"
              onClick={() => openStallMenu(stalls[0].id)}
              className="text-xs font-bold text-[#C85008] hover:underline whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
            >
              <span>จองด่วน</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Popular Pickup Slots Card (IMG_3554) */}
        <section className="lg:col-span-6 card-elevated p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#24160E]">ช่วงเวลารับอาหารยอดฮิต</h2>
                <p className="text-xs text-[#0284C7] font-medium flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" />
                  ไม่ต้องยืนเบียดในแถว รับที่ช่อง Fast Track
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mt-4">
              {pickupSlots.slice(0, 3).map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                const isFull = slot.remaining <= 0;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isFull}
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      showToast(`เลือกรอบรับอาหาร ${slot.timeRange} น.`, 'info');
                    }}
                    className={`relative rounded-2xl p-3 text-center transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#C85008] text-white border-[#C85008] shadow-md shadow-[#C85008]/20'
                        : 'bg-[#FFF5EC] text-[#24160E] border-[#F5DFCE] hover:border-[#C85008]'
                    } ${isFull ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {slot.badge && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#9A3903] text-white text-[10px] font-bold whitespace-nowrap">
                        ยอดฮิต
                      </span>
                    )}
                    <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                      {slot.timeRange}
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-1 ${
                        isSelected
                          ? 'text-[#FFE7D6]'
                          : slot.id === 'slot-1145'
                          ? 'text-[#0284C7]'
                          : 'text-[#786256]'
                      }`}
                    >
                      {slot.tagText}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-between pt-4 mt-4 border-t border-[#F4E6DE] text-xs text-[#786256]">
            <span>รอบวันรับอาหาร:</span>
            <button
              type="button"
              onClick={() => setOrderDay(orderDay === 'today' ? 'sunday' : 'today')}
              className={`px-3 py-1.5 rounded-full font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                orderDay === 'sunday'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#FCEEE8] text-[#9A3903]'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>{orderDay === 'sunday' ? 'แสดงเฉพาะร้านเปิดวันอาทิตย์' : 'วันนี้ (ทุกร้าน)'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Horizontal Food Categories + Sunday Filter Pill (IMG_3554) */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-base font-bold text-[#24160E]">หมวดหมู่อาหารด่วน</h2>
          <span className="text-xs font-medium text-[#C85008]">เลื่อนดูหมวดอื่น</span>
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {FOOD_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
            const Icon = categoryIcon(cat.id);
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(active ? 'all' : cat.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C85008] text-white shadow-sm'
                    : 'bg-white text-[#3F2E24] border border-[#EFE0D7] hover:border-[#C85008]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const next = orderDay === 'sunday' ? 'today' : 'sunday';
              setOrderDay(next);
              showToast(
                next === 'sunday'
                  ? 'แสดงเฉพาะร้านที่เปิดบริการวันอาทิตย์ (รอบพักสอน)'
                  : 'แสดงร้านที่เปิดให้บริการวันนี้ทั้งหมด',
                'info'
              );
            }}
            className={`min-h-[44px] px-4 py-2 rounded-full flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              orderDay === 'sunday'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-[#059669] border border-emerald-200'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>เปิดวันอาทิตย์</span>
          </button>
        </div>
      </section>

      {/* Popular Stalls & Live Queue Status (IMG_3554) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#24160E]">
              ร้านยอดนิยม & สถานะคิวสด
            </h2>
            <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMapStallId(null);
                setMapOpen(true);
              }}
              className="px-3 py-1.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#BAE6FD] cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>ดูแผนที่ร้าน</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setOrderDay('today');
              }}
              className="text-xs font-semibold text-[#C85008] hover:underline cursor-pointer"
            >
              ดูทั้ง {stalls.length} ร้าน
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStalls.map((stall) => {
            const isOpen = stall.status === 'open' && stall.acceptsPreOrder;
            return (
              <article
                key={stall.id}
                onClick={() => openStallMenu(stall.id)}
                className="card-elevated p-4 flex flex-col justify-between gap-3.5 hover:border-[#C85008]/40 transition-all cursor-pointer"
              >
                <div className="flex gap-3.5">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0">
                    <FoodImage src={stall.image} alt={stall.name} className="w-full h-full" />
                    {stall.heroTag && (
                      <span
                        className={`absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-lg text-white text-[10px] font-bold ${
                          stall.heroTag === 'รสจัดจ้าน' ? 'bg-[#B91C1C]' : 'bg-[#24160E]/85'
                        }`}
                      >
                        {stall.heroTag}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#24160E] leading-snug line-clamp-1">
                        {stall.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#24160E] shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                        {stall.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-xs text-[#786256] mt-1 line-clamp-2 leading-relaxed">
                      {stall.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FCE8E6] text-[#B91C1C] text-[11px] font-semibold tabular-nums">
                        คิวรอ {stall.queueCount} คิว
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#9A3903] text-[11px] font-semibold tabular-nums">
                        <Clock className="w-3 h-3" />~{stall.waitMinutes} นาที
                      </span>
                      {stall.openSunday && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                          เปิดวันอาทิตย์
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F6EAE3] flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-[#786256]">เปิดรับคำสั่งล่วงหน้า: </span>
                    {isOpen ? (
                      <span className="font-bold text-[#0284C7]">พร้อมปรุง</span>
                    ) : (
                      <span className="font-bold text-red-600">พักรับออเดอร์</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {stall.location && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMapStallId(stall.id);
                          setMapOpen(true);
                        }}
                        title="ดูพิกัดร้านบนแผนที่"
                        className="min-h-[40px] w-10 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] inline-flex items-center justify-center cursor-pointer"
                        aria-label={`ดูพิกัดร้าน ${stall.name}`}
                      >
                        <MapPin className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openStallMenu(stall.id);
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                    >
                      <span>สั่งล่วงหน้า</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Notifications Drawer/Modal */}
      <ModalSheet
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="การแจ้งเตือนโรงอาหาร"
        subtitle="อัปเดตสถานะคิวและช่วงเวลาเร่งด่วน"
      >
        <div className="space-y-3">
          {activeNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-2xl border ${
                n.tone === 'success'
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-[#FFF8EB] border-[#FDE68A]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#24160E]">
                <Sparkles className="w-4 h-4 text-[#C85008]" />
                <span>{n.title}</span>
              </div>
              <p className="text-xs text-[#5C4A3F] mt-1">{n.desc}</p>
            </div>
          ))}
        </div>
      </ModalSheet>

      {/* Google Maps Store Locator Modal */}
      <ModalSheet
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        title="แผนที่พิกัดร้านค้า (Google Maps)"
        subtitle="กดหมุดเพื่อดูข้อมูลร้าน เวลาเปิด-ปิด สั่งอาหาร หรือเปิดนำทาง"
      >
        <StallLocatorMap
          stalls={stalls}
          selectedStallId={mapStallId}
          onSelectStall={setMapStallId}
          onOrderStall={(id) => {
            setMapOpen(false);
            openStallMenu(id);
          }}
          heightClassName="h-[380px]"
        />
      </ModalSheet>

      {/* Quick Add Stall Modal */}
      <StallFormModal
        open={addStallOpen}
        onClose={() => setAddStallOpen(false)}
        editingStall={null}
      />
    </div>
  );
};
