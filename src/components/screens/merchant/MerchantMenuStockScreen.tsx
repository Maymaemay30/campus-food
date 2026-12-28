import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChefHat,
  Clock,
  Edit3,
  Flame,
  Info,
  Layers,
  PauseCircle,
  Plus,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { MenuItem } from '../../../types';
import { FoodImage, ModalSheet } from '../../ui/Common';
import { MerchantHeader } from './MerchantHeader';

export const MerchantMenuStockScreen: React.FC = () => {
  const {
    stalls,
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
    showToast,
  } = useApp();

  const stall = stalls.find((s) => s.id === 'stall-a04') ?? stalls[0];
  const stallMenus = useMemo(
    () => menuItems.filter((m) => m.stallId === 'stall-a04'),
    [menuItems]
  );

  const [categoryFilter, setCategoryFilter] = useState<string>('ทั้งหมด');
  const [prepStepIndex, setPrepStepIndex] = useState<number>(0);

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newCat, setNewCat] = useState('ผัด / ทอด');
  const [newPrice, setNewPrice] = useState('55');
  const [newStock, setNewStock] = useState('20');

  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editSub, setEditSub] = useState('');
  const [editCat, setEditCat] = useState('ผัด / ทอด');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  const [guideOpen, setGuideOpen] = useState(false);
  const [ingModalOpen, setIngModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);

  const prepReminders = [
    'ตักแกงเขียวหวานเพิ่มหม้อ 2 · หั่นใบกะเพราสำรอง',
    'ตอกไข่เป็ดเตรียมลงถาดเพิ่มอีก 30 ฟอง',
    'ตั้งหม้อน้ำซุปต้มข่าไฟอ่อน เติมเห็ดนางรมสด',
  ];

  const stats = useMemo(() => {
    const total = stallMenus.length;
    const available = stallMenus.filter((m) => m.isAvailable && m.stock > 0).length;
    const low = stallMenus.filter((m) => m.isAvailable && m.stock > 0 && m.stock <= 5).length;
    const out = stallMenus.filter((m) => !m.isAvailable || m.stock === 0).length;
    return { total, available, low, out };
  }, [stallMenus]);

  const categories = useMemo(() => {
    const cats = ['ทั้งหมด', 'ยอดนิยม', 'ต้ม / แกง', 'ผัด / ทอด'];
    return cats.map((c) => ({
      name: c,
      count:
        c === 'ทั้งหมด'
          ? stallMenus.length
          : c === 'ยอดนิยม'
          ? stallMenus.filter((m) => m.tag).length
          : stallMenus.filter((m) => m.category === c).length,
    }));
  }, [stallMenus]);

  const filteredMenus = useMemo(() => {
    if (categoryFilter === 'ทั้งหมด') return stallMenus;
    if (categoryFilter === 'ยอดนิยม') return stallMenus.filter((m) => Boolean(m.tag));
    return stallMenus.filter((m) => m.category === categoryFilter);
  }, [stallMenus, categoryFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast('กรุณากรอกชื่อเมนูอาหาร', 'error');
      return;
    }
    const price = Math.max(10, Number(newPrice) || 50);
    const stock = Math.max(0, Number(newStock) || 15);
    addMenuItem({
      name: newName.trim(),
      subtitle: newSub.trim() || 'เมนูแนะนำวันนี้',
      description: newSub.trim() || 'ปรุงสดใหม่ตามออเดอร์',
      category: newCat,
      price,
      stock,
      maxStock: Math.max(25, stock),
      isAvailable: stock > 0,
      tag: 'เมนูใหม่',
      recipeSpec: {
        badge: 'สูตรร้านเจ๊ดำ',
        proportions: 'วัตถุดิบหลัก 120g · ข้าวสวย 200g · เครื่องปรุงมาตรฐาน',
        chefNote: 'เตรียมตามมาตรฐานร้าน',
        isDemoSample: true,
      },
    });
    setNewName('');
    setNewSub('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-4">
      <MerchantHeader
        subtitle={
          chefMode
            ? 'เมนู & สต็อก (มุมมองเชฟ)'
            : 'เมนู & จัดการสต็อก (Menu & Stock)'
        }
      />

      {/* 4-Column Status KPI Tiles (IMG_3549 / IMG_3550) */}
      <section className="grid grid-cols-4 gap-2 sm:gap-3">
        <div className="rounded-2xl bg-[#FFF6EC] border border-[#F5E0CE] p-3 text-center">
          <div className="text-xl sm:text-2xl font-bold text-[#24160E] tabular-nums">
            {stats.total}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-[#786256]">ทั้งหมด</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EFE0D7] p-3 text-center relative">
          <span className="w-2 h-2 rounded-full bg-[#9A3903] absolute top-2.5 right-2.5" />
          <div className="text-xl sm:text-2xl font-bold text-[#9A3903] tabular-nums">
            {stats.available}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-[#786256]">เปิดขาย</div>
        </div>
        <div className="rounded-2xl bg-[#FCEEE8] border border-[#F6D6C7] p-3 text-center">
          <div className="text-xl sm:text-2xl font-bold text-[#9A3903] tabular-nums">
            {stats.low}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-[#9A3903]">ใกล้หมด</div>
        </div>
        <div className="rounded-2xl bg-[#FDE8E8] border border-[#F8B4B4] p-3 text-center">
          <div className="text-xl sm:text-2xl font-bold text-[#DC2626] tabular-nums">
            {stats.out}
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-[#DC2626]">หมดชั่วคราว</div>
        </div>
      </section>

      {/* Action Buttons Row (IMG_3549) */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="min-h-[44px] px-3 py-2 rounded-full bg-[#9A3903] hover:bg-[#7D2E03] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">เพิ่มเมนูใหม่</span>
        </button>

        <button
          type="button"
          onClick={() => setCatModalOpen(true)}
          className="min-h-[44px] px-3 py-2 rounded-full bg-white border border-[#EFE0D7] text-[#24160E] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Layers className="w-4 h-4 shrink-0 text-[#786256]" />
          <span className="whitespace-nowrap">จัดหมวด</span>
        </button>

        <button
          type="button"
          onClick={() =>
            updateStallStatus(stall.id, stall.status === 'paused' ? 'open' : 'paused')
          }
          className={`min-h-[44px] px-3 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            stall.status === 'paused'
              ? 'bg-emerald-600 text-white'
              : 'bg-[#FCE8C8] text-[#7D2E03]'
          }`}
        >
          <PauseCircle className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">
            {stall.status === 'paused' ? 'กลับมาเปิดรับ' : 'พักรับชั่วคราว'}
          </span>
        </button>
      </section>

      {/* Chef & Sous-Chef Sub-View Card (IMG_3550) */}
      <section
        className={`rounded-3xl p-4 sm:p-5 border transition-colors ${
          chefMode
            ? 'bg-[#FFF5E9] border-[#E7B98A]'
            : 'bg-white border-[#EFE0D7]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-[#9A3903] text-white flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[#24160E]">
                  มุมมองเชฟ & ผู้ช่วยกุ๊ก
                </h2>
                <button
                  type="button"
                  onClick={() => setChefMode(!chefMode)}
                  className={`px-3 py-0.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    chefMode
                      ? 'bg-[#9A3903] text-white'
                      : 'bg-[#FCEEE8] text-[#9A3903] hover:bg-[#F7DCCE]'
                  }`}
                >
                  {chefMode ? 'เปิดใช้งานอยู่ (แตะเพื่อสลับ)' : 'เปิดโหมดเชฟ'}
                </button>
              </div>
              <p className="text-xs text-[#786256] mt-0.5">
                มาตรฐานสูตร · สัดส่วนต่อจาน · สต็อกหน้าเตา (Mise en place)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#E5D6CE] text-xs font-semibold text-[#9A3903] flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>คู่มือร้าน</span>
          </button>
        </div>

        {chefMode && (
          <div className="mt-3.5 rounded-2xl bg-white p-3 flex flex-wrap items-center justify-between gap-2 border border-[#F3DEC7]">
            <div className="flex items-center gap-2 text-xs text-[#24160E]">
              <Clock className="w-4 h-4 text-[#9A3903] shrink-0" />
              <span>
                <strong className="text-[#9A3903]">เตือนเตรียมของรอบพีค:</strong>{' '}
                {prepReminders[prepStepIndex]}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrepStepIndex((prev) => (prev + 1) % prepReminders.length);
                showToast('ทำเครื่องหมายเตรียมเสร็จและเลื่อนรายการถัดไปแล้ว', 'success');
              }}
              className="px-3 py-1 rounded-full bg-[#FCEEE8] text-[#9A3903] text-xs font-bold shrink-0 cursor-pointer"
            >
              เตรียมถัดไป
            </button>
          </div>
        )}
      </section>

      {/* Urgent Raw Ingredient Stock Card (IMG_3549 / IMG_3550) */}
      <section className="card-elevated p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-[#24160E] flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#C85008]" />
            <span>สต็อกวัตถุดิบเร่งด่วน</span>
          </h3>
          <button
            type="button"
            onClick={() => setIngModalOpen(true)}
            className="text-xs font-bold text-[#9A3903] hover:underline cursor-pointer"
          >
            อัปเดต &gt;
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {ingredients.map((ing) => {
            const tone =
              ing.urgency === 'out'
                ? 'bg-[#FDF2F2] text-[#DC2626]'
                : ing.urgency === 'low'
                ? 'bg-[#FCEEE8] text-[#9A3903]'
                : 'bg-[#FFF8F0] text-[#24160E]';
            const barColor =
              ing.urgency === 'out'
                ? 'bg-[#F8B4B4]'
                : ing.urgency === 'low'
                ? 'bg-[#7D2E03]'
                : 'bg-[#9A3903]';

            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => restockIngredient(ing.id, 10)}
                className={`rounded-2xl p-3 text-left transition-transform active:scale-[0.98] cursor-pointer ${tone}`}
                title="แตะเพื่อเติมวัตถุดิบ +10"
              >
                <div className="text-xs text-[#786256]">{ing.name}</div>
                <div className="text-sm font-bold mt-0.5 tabular-nums">{ing.statusText}</div>
                <div className="h-1.5 w-full rounded-full bg-black/10 mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.max(8, ing.percent)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Horizontal Category Filter Tabs */}
      <section className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const active = categoryFilter === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => setCategoryFilter(cat.name)}
              className={`min-h-[42px] px-4 py-2 rounded-full flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#9A3903] text-white'
                  : 'bg-white border border-[#EFE0D7] text-[#24160E]'
              }`}
            >
              {cat.name === 'ยอดนิยม' && <Flame className="w-3.5 h-3.5 text-[#EA580C]" />}
              <span>{cat.name}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-[#FFF5EC] text-[#9A3903]'
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </section>

      {/* Menu Cards + Optional Chef Spec Block (IMG_3549 & IMG_3550) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredMenus.map((item) => {
          const isLow = item.stock > 0 && item.stock <= 5;
          const isOut = item.stock === 0 || !item.isAvailable;

          return (
            <article key={item.id} className="card-elevated p-4 space-y-3.5">
              <div className="flex items-start gap-3.5">
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                  <FoodImage src={item.image} alt={item.name} className="w-full h-full" />
                  {item.tag && (
                    <span
                      className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${
                        isOut || isLow ? 'bg-[#7D2E03]' : 'bg-[#24160E]/80'
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#24160E] leading-snug">
                      {item.name}
                    </h4>

                    {/* Availability Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isAvailable}
                      onClick={() => toggleMenuAvailability(item.id)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                        item.isAvailable ? 'bg-[#9A3903]' : 'bg-[#D4C0B6]'
                      }`}
                      aria-label={`สลับสถานะ ${item.name}`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          item.isAvailable ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-sm font-bold text-[#9A3903] mt-0.5 tabular-nums">
                    ฿{item.price}{' '}
                    <span className="text-xs font-normal text-[#786256]">· {item.subtitle}</span>
                  </p>

                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
                        isOut
                          ? 'bg-red-50 text-red-700'
                          : isLow
                          ? 'bg-[#FCEEE8] text-[#9A3903]'
                          : 'bg-[#FFF6EC] text-[#9A3903]'
                      }`}
                    >
                      {isLow && <AlertTriangle className="w-3 h-3" />}
                      {isOut
                        ? 'หมดชั่วคราว (0 จาน)'
                        : isLow
                        ? `หมูหวาน/วัตถุดิบเหลือ ${item.stock} จาน`
                        : `คงเหลือ ~${item.stock} จาน`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Restock + Edit Row (IMG_3549) */}
              {!chefMode && (
                <div className="pt-2 border-t border-[#F4E6DE] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => restockMenuItem(item.id, 5)}
                      className="h-9 px-3 rounded-xl bg-[#FFF6EC] border border-[#F5E0CE] text-xs font-bold text-[#24160E] cursor-pointer"
                    >
                      + 5 จาน
                    </button>
                    <button
                      type="button"
                      onClick={() => restockMenuItem(item.id, 10)}
                      className="h-9 px-3 rounded-xl bg-[#FFF6EC] border border-[#F5E0CE] text-xs font-bold text-[#24160E] cursor-pointer"
                    >
                      + 10 จาน
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditItem(item);
                        setEditName(item.name);
                        setEditSub(item.subtitle);
                        setEditCat(item.category);
                        setEditPrice(String(item.price));
                        setEditStock(String(item.stock));
                      }}
                      className="w-9 h-9 rounded-xl bg-[#FDF7F4] border border-[#EFE0D7] flex items-center justify-center text-[#5C4A3F] cursor-pointer"
                      aria-label="แก้ไขเมนู"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setChefMode(true)}
                      className="w-9 h-9 rounded-xl bg-[#FDF7F4] border border-[#EFE0D7] flex items-center justify-center text-[#5C4A3F] cursor-pointer"
                      aria-label="ดูสเปกสูตร"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Chef & Sous-Chef Standard Recipe Spec (IMG_3550) */}
              {chefMode && item.recipeSpec && (
                <div className="rounded-2xl bg-[#FFF8F0] border border-[#F3DFC8] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#9A3903] flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5" />
                      สเปกสูตร & สัดส่วนจาน (Standard Spec)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#9A3903] text-[11px] font-bold">
                      {item.recipeSpec.badge}
                    </span>
                  </div>
                  <p className="text-xs text-[#24160E] leading-relaxed">
                    <strong className="font-semibold">สัดส่วน:</strong> {item.recipeSpec.proportions}
                  </p>
                  <div className="rounded-xl bg-[#FEF4E6] p-2.5 text-xs text-[#5C4A3F]">
                    <strong className="text-[#9A3903]">โน้ตหน้าเตา:</strong>{' '}
                    {item.recipeSpec.chefNote}
                  </div>
                  {item.recipeSpec.isDemoSample && (
                    <p className="text-[10px] text-[#8B766A] flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      ข้อมูลสูตรตัวอย่างสำหรับโหมด Preview (พร้อมเชื่อมฐานข้อมูลสูตรจริง)
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Add Menu Modal */}
      <ModalSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="เพิ่มเมนูใหม่"
        subtitle="เมนูใหม่จะแสดงในหน้าร้านของนักศึกษาทันที"
      >
        <form onSubmit={handleAddSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#24160E]">ชื่อเมนู</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="เช่น ข้าวหมูกระเทียมพริกไทยไข่ดาว"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#24160E]">คำอธิบายสั้น / จุดเด่น</label>
            <input
              type="text"
              value={newSub}
              onChange={(e) => setNewSub(e.target.value)}
              placeholder="เช่น หมูหมักนุ่ม กระเทียมเจียวกรอบ"
              className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-bold text-[#24160E]">หมวดหมู่</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                className="w-full h-11 px-2 mt-1 rounded-xl border border-[#E5D6CE] text-xs bg-white"
              >
                <option>ผัด / ทอด</option>
                <option>ต้ม / แกง</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#24160E]">ราคา (฿)</label>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full h-11 px-3 mt-1 rounded-xl border border-[#E5D6CE] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#24160E]">สต็อก (จาน)</label>
              <input
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="w-full h-11 px-3 mt-1 rounded-xl border border-[#E5D6CE] text-sm tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#C85008] text-white font-semibold text-sm cursor-pointer"
          >
            บันทึกเพิ่มเมนู
          </button>
        </form>
      </ModalSheet>

      {/* Edit Menu Modal */}
      <ModalSheet
        open={editItem !== null}
        onClose={() => setEditItem(null)}
        title={`จัดการเมนูและราคา`}
        subtitle={editItem?.name}
      >
        {editItem && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#24160E]">ชื่อเมนู</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#24160E]">รายละเอียดสั้น</label>
              <input
                type="text"
                value={editSub}
                onChange={(e) => setEditSub(e.target.value)}
                className="w-full h-11 px-3.5 mt-1 rounded-xl border border-[#E5D6CE] text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-bold text-[#24160E]">หมวดหมู่</label>
                <select
                  value={editCat}
                  onChange={(e) => setEditCat(e.target.value)}
                  className="w-full h-11 px-2 mt-1 rounded-xl border border-[#E5D6CE] text-xs bg-white"
                >
                  <option>ผัด / ทอด</option>
                  <option>ต้ม / แกง</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#24160E]">ราคาขาย (฿)</label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full h-11 px-3 mt-1 rounded-xl border border-[#E5D6CE] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#24160E]">พร้อมขาย (จาน)</label>
                <input
                  type="number"
                  value={editStock}
                  onChange={(e) => setEditStock(e.target.value)}
                  className="w-full h-11 px-3 mt-1 rounded-xl border border-[#E5D6CE] text-sm tabular-nums"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  updateMenuItem(editItem.id, {
                    name: editName.trim() || editItem.name,
                    subtitle: editSub.trim() || editItem.subtitle,
                    category: editCat,
                    price: Math.max(10, Number(editPrice) || editItem.price),
                    stock: Math.max(0, Number(editStock) || 0),
                    isAvailable: Number(editStock) > 0,
                  });
                  setEditItem(null);
                }}
                className="flex-1 h-11 rounded-xl bg-[#C85008] text-white font-semibold text-sm cursor-pointer"
              >
                บันทึกการเปลี่ยนแปลง
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMenuItem(editItem.id);
                  setEditItem(null);
                }}
                className="h-11 px-4 rounded-xl bg-red-50 text-red-700 font-semibold text-xs cursor-pointer"
              >
                ลบเมนู
              </button>
            </div>
          </div>
        )}
      </ModalSheet>

      {/* Kitchen Guide SOP Modal */}
      <ModalSheet
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="คู่มือมาตรฐานครัวร้านข้าวแกงเจ๊ดำ"
        subtitle="สำหรับเชฟและผู้ช่วยกุ๊กช่วงชั่วโมงเร่งด่วน"
      >
        <div className="space-y-2.5 text-xs sm:text-sm text-[#5C4A3F]">
          <div className="p-3 rounded-xl bg-[#FFF8F0]">
            <strong className="text-[#9A3903]">1. ลำดับการปรุง:</strong> ยึดเวลาตามรอบรับอาหาร (Pick-up Slot) เพื่อให้อาหารร้อนพอดีเมื่อลูกค้ามาถึงช่อง Fast Track
          </div>
          <div className="p-3 rounded-xl bg-[#FFF8F0]">
            <strong className="text-[#9A3903]">2. ภาชนะกล่องชานอ้อย:</strong> ตรวจสอบป้ายคำสั่ง “ใส่กล่อง (+5 ฿)” และแนบช้อนส้อมตามหมายเหตุลูกค้าเสมอ
          </div>
          <div className="p-3 rounded-xl bg-[#FFF8F0]">
            <strong className="text-[#9A3903]">3. สต็อกใกล้หมด:</strong> หากวัตถุดิบเหลือต่ำกว่า 5 ที่ ให้แจ้งผู้ช่วยกดปิดรับชั่วคราวหรือเติมสต็อกหน้าเตาทันที
          </div>
        </div>
      </ModalSheet>

      {/* Ingredient Update Modal */}
      <ModalSheet
        open={ingModalOpen}
        onClose={() => setIngModalOpen(false)}
        title="อัปเดตสต็อกวัตถุดิบเร่งด่วน"
      >
        <div className="space-y-2.5">
          {ingredients.map((ing) => (
            <div
              key={ing.id}
              className="flex items-center justify-between p-3 rounded-xl bg-[#FDF7F4]"
            >
              <div>
                <div className="text-sm font-bold text-[#24160E]">{ing.name}</div>
                <div className="text-xs text-[#786256]">คงเหลือ: {ing.statusText}</div>
              </div>
              <button
                type="button"
                onClick={() => restockIngredient(ing.id, 10)}
                className="px-3.5 py-2 rounded-xl bg-[#C85008] text-white text-xs font-semibold cursor-pointer"
              >
                +10 {ing.unit}
              </button>
            </div>
          ))}
        </div>
      </ModalSheet>

      {/* Category Info Modal */}
      <ModalSheet
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="จัดหมวดหมู่เมนู"
      >
        <div className="space-y-2 text-xs sm:text-sm text-[#5C4A3F]">
          {categories.map((c) => (
            <div
              key={c.name}
              className="flex items-center justify-between p-3 rounded-xl bg-[#FFF8F3]"
            >
              <span className="font-semibold text-[#24160E]">{c.name}</span>
              <span className="font-bold text-[#9A3903] tabular-nums">{c.count} เมนู</span>
            </div>
          ))}
        </div>
      </ModalSheet>
    </div>
  );
};
