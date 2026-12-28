import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  Link2,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { FOOD_CATEGORIES, IMAGES } from '../../../data/mockData';
import { compressImageToDataUrl } from '../../../lib/slipUtils';
import { Stall, StoreStatus } from '../../../types';
import { StallLocationPicker } from '../../maps/StallMap';
import { FoodImage, ModalSheet } from '../../ui/Common';

const PRESET_IMAGES = [
  { label: 'ข้าวแกง', src: IMAGES.stallKaokaeng },
  { label: 'อาหารใต้', src: IMAGES.stallSouthern },
  { label: 'ก๋วยเตี๋ยว', src: IMAGES.stallNoodle },
  { label: 'กะเพรา', src: IMAGES.dishKaprao },
  { label: 'พะแนง/น้ำ', src: IMAGES.dishPanang },
];

interface StallFormModalProps {
  open: boolean;
  onClose: () => void;
  editingStall: Stall | null; // null = create new stall
  allowDelete?: boolean;
}

export const StallFormModal: React.FC<StallFormModalProps> = ({
  open,
  onClose,
  editingStall,
  allowDelete = false,
}) => {
  const { addStall, updateStallSettings, deleteStall, showToast } = useApp();

  const [name, setName] = useState('');
  const [lockCode, setLockCode] = useState('');
  const [canteenName, setCanteenName] = useState('โรงอาหารกลาง 1 (Canteen A)');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<string[]>(['rice']);
  const [heroTag, setHeroTag] = useState('');
  const [hours, setHours] = useState('08:00 - 14:30 น.');
  const [operatingDays, setOperatingDays] = useState('จันทร์ - เสาร์');
  const [openSunday, setOpenSunday] = useState(false);
  const [sundayHours, setSundayHours] = useState('08:30 - 13:30 น.');
  const [phone, setPhone] = useState('');
  const [promptPayId, setPromptPayId] = useState('');
  const [promptPayAccountName, setPromptPayAccountName] = useState('');
  const [status, setStatus] = useState<StoreStatus>('open');
  const [acceptsPreOrder, setAcceptsPreOrder] = useState(true);
  const [waitMinutes, setWaitMinutes] = useState('10');
  const [slotDurationMinutes, setSlotDurationMinutes] = useState('15');
  const [maxOrdersPerSlot, setMaxOrdersPerSlot] = useState('15');
  const [image, setImage] = useState<string>(IMAGES.stallKaokaeng);
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number }>({
    lat: 13.7798,
    lng: 100.5597,
  });
  const [locationNote, setLocationNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    setShowUrlInput(false);
    setImageUrlDraft('');
    if (editingStall) {
      setName(editingStall.name);
      setLockCode(editingStall.lockCode);
      setCanteenName(editingStall.canteenName);
      setDescription(editingStall.description);
      setCategories(editingStall.categories.length ? editingStall.categories : ['rice']);
      setHeroTag(editingStall.heroTag ?? '');
      setHours(editingStall.hours);
      setOperatingDays(editingStall.operatingDays);
      setOpenSunday(editingStall.openSunday);
      setSundayHours(editingStall.sundayHours ?? '08:30 - 13:30 น.');
      setPhone(editingStall.phone);
      setPromptPayId(editingStall.promptPayId);
      setPromptPayAccountName(editingStall.promptPayAccountName);
      setStatus(editingStall.status);
      setAcceptsPreOrder(editingStall.acceptsPreOrder);
      setWaitMinutes(String(editingStall.waitMinutes));
      setSlotDurationMinutes(String(editingStall.slotDurationMinutes));
      setMaxOrdersPerSlot(String(editingStall.maxOrdersPerSlot));
      setImage(editingStall.image);
      setLocation(editingStall.location ?? { lat: 13.7798, lng: 100.5597 });
      setLocationNote(editingStall.locationNote ?? '');
    } else {
      setName('');
      setLockCode('');
      setCanteenName('โรงอาหารกลาง 1 (Canteen A)');
      setDescription('');
      setCategories(['rice']);
      setHeroTag('ร้านใหม่');
      setHours('08:00 - 14:30 น.');
      setOperatingDays('จันทร์ - เสาร์');
      setOpenSunday(false);
      setSundayHours('08:30 - 13:30 น.');
      setPhone('');
      setPromptPayId('');
      setPromptPayAccountName('');
      setStatus('open');
      setAcceptsPreOrder(true);
      setWaitMinutes('10');
      setSlotDurationMinutes('15');
      setMaxOrdersPerSlot('15');
      setImage(IMAGES.stallKaokaeng);
      setLocation({ lat: 13.7798, lng: 100.5597 });
      setLocationNote('');
    }
  }, [open, editingStall]);

  const toggleCategory = (catId: string) => {
    setCategories((prev) => {
      if (prev.includes(catId)) {
        return prev.length > 1 ? prev.filter((c) => c !== catId) : prev;
      }
      return [...prev, catId];
    });
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingImg(true);
      const dataUrl = await compressImageToDataUrl(file, 800, 0.78);
      setImage(dataUrl);
      showToast('อัปโหลดรูปหน้าร้านเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์รูปภาพได้ กรุณาลองไฟล์ JPG/PNG อื่น', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = imageUrlDraft.trim();
    if (!trimmed) return;
    setImage(trimmed);
    setShowUrlInput(false);
    setImageUrlDraft('');
    showToast('เปลี่ยนรูปหน้าร้านจาก URL เรียบร้อยแล้ว', 'success');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !lockCode.trim()) {
      showToast('กรุณากรอกชื่อร้านและรหัสล็อค (เช่น A09)', 'error');
      return;
    }

    const payload = {
      name: name.trim(),
      lockCode: lockCode.trim().toUpperCase(),
      canteenName: canteenName.trim() || 'โรงอาหารกลาง 1 (Canteen A)',
      description: description.trim() || 'อาหารปรุงสดใหม่ พร้อมบริการสั่งล่วงหน้า',
      categories,
      heroTag: heroTag.trim() || undefined,
      hours: hours.trim() || '08:00 - 14:30 น.',
      operatingDays: openSunday
        ? 'จันทร์ - อาทิตย์ (เปิดวันอาทิตย์)'
        : operatingDays.trim() || 'จันทร์ - เสาร์',
      openSunday,
      sundayHours: openSunday ? sundayHours.trim() || hours.trim() : undefined,
      phone: phone.trim() || '-',
      promptPayId: promptPayId.trim() || phone.trim() || '-',
      promptPayAccountName: promptPayAccountName.trim() || name.trim(),
      paymentMethods: ['พร้อมเพย์', 'Campus Wallet'],
      status,
      acceptsPreOrder,
      isVerified: true,
      waitMinutes: Math.max(1, Number(waitMinutes) || 10),
      slotDurationMinutes: Math.max(5, Number(slotDurationMinutes) || 15),
      maxOrdersPerSlot: Math.max(1, Number(maxOrdersPerSlot) || 15),
      image: image || IMAGES.stallKaokaeng,
      location,
      locationNote: locationNote.trim() || undefined,
    };

    if (editingStall) {
      updateStallSettings(editingStall.id, payload);
    } else {
      addStall(payload);
    }
    onClose();
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editingStall ? `ปรับแต่งร้านค้า · ${editingStall.name}` : 'เพิ่มร้านค้าใหม่'}
      subtitle="ใส่/เปลี่ยนรูปร้าน ปรับแต่งรายละเอียด และปักหมุดพิกัดบนแผนที่ Google Maps"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Stall Image Uploader / Customizer */}
        <div className="rounded-2xl bg-[#FFF8F4] border border-[#F2DDD0] p-3.5 space-y-3">
          <div className="flex items-center gap-3.5">
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0 border border-[#E6D5CC] bg-white">
              <FoodImage src={image} alt={name || 'รูปหน้าร้าน'} className="w-full h-full" />
              <label
                title="เปลี่ยนรูปหน้าร้าน"
                className="absolute inset-x-0 bottom-0 py-1 bg-[#24160E]/75 hover:bg-[#24160E] text-white text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Camera className="w-3 h-3" />
                <span>{uploadingImg ? '...' : 'เปลี่ยนรูป'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <p className="text-xs font-bold text-[#24160E]">รูปหน้าร้าน / โลโก้ร้าน</p>
              <div className="flex flex-wrap gap-1.5">
                <label className="h-8 px-2.5 rounded-xl bg-[#C85008] hover:bg-[#A83E04] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{uploadingImg ? 'กำลังโหลด...' : 'อัปโหลดรูป'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="h-8 px-2.5 rounded-xl bg-white border border-[#E5D6CE] text-[#24160E] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>ใส่ลิงก์รูป</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImage(preset.src)}
                    className={`relative w-8 h-8 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      image === preset.src ? 'border-[#C85008]' : 'border-transparent'
                    }`}
                    title={`ใช้รูปตัวอย่าง: ${preset.label}`}
                  >
                    <img src={preset.src} alt={preset.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {showUrlInput && (
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlDraft}
                onChange={(e) => setImageUrlDraft(e.target.value)}
                placeholder="https://example.com/shop-photo.jpg"
                className="flex-1 h-9 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className="h-9 px-3 rounded-xl bg-[#24160E] text-white text-xs font-bold cursor-pointer"
              >
                ใช้รูปนี้
              </button>
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#24160E] mb-1">ชื่อร้านค้า *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ร้านข้าวมันไก่เจ๊เล็ก"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">รหัสล็อค *</label>
            <input
              type="text"
              required
              value={lockCode}
              onChange={(e) => setLockCode(e.target.value)}
              placeholder="เช่น B05"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs font-bold uppercase text-[#24160E]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#24160E] mb-1">รายละเอียดเมนูเด่นของร้าน</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="เช่น ข้าวมันไก่ตอนเนื้อนุ่ม, ข้าวมันไก่ทอดกรอบ น้ำจิ้มเต้าเจี้ยวรสเด็ด"
            className="w-full p-2.5 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
          />
        </div>

        {/* Categories */}
        <div>
          <p className="text-xs font-bold text-[#24160E] mb-1.5">หมวดหมู่ร้านค้า</p>
          <div className="flex flex-wrap gap-1.5">
            {FOOD_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
              const active = categories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 border cursor-pointer ${
                    active
                      ? 'bg-[#C85008] text-white border-[#C85008]'
                      : 'bg-white text-[#5C4A3F] border-[#E5D6CE]'
                  }`}
                >
                  {active && <Check className="w-3 h-3" />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hours, Tag, Zone, Status */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">โซน / อาคารโรงอาหาร</label>
            <input
              type="text"
              value={canteenName}
              onChange={(e) => setCanteenName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">ป้ายเด่นบนรูป (Tag)</label>
            <input
              type="text"
              value={heroTag}
              onChange={(e) => setHeroTag(e.target.value)}
              placeholder="เช่น ร้านใหม่, #1 ขายดี"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">เวลาเปิด-ปิด</label>
            <input
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="08:00 - 14:30 น."
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">สถานะร้านค้า</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StoreStatus)}
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-[#FDF7F4] text-xs font-bold text-[#24160E]"
            >
              <option value="open">เปิดรับออเดอร์</option>
              <option value="paused">พักรับชั่วคราว</option>
              <option value="closed">ปิดร้าน</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FDF7F4] px-3 py-2.5 border border-[#EFE0D7]">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24160E] cursor-pointer">
            <input
              type="checkbox"
              checked={openSunday}
              onChange={(e) => setOpenSunday(e.target.checked)}
              className="w-4 h-4 accent-[#C85008]"
            />
            <span>เปิดให้บริการวันอาทิตย์</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24160E] cursor-pointer">
            <input
              type="checkbox"
              checked={acceptsPreOrder}
              onChange={(e) => setAcceptsPreOrder(e.target.checked)}
              className="w-4 h-4 accent-[#C85008]"
            />
            <span>เปิดรับสั่งล่วงหน้าออนไลน์</span>
          </label>
        </div>

        {openSunday && (
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">เวลาเปิดวันอาทิตย์</label>
            <input
              type="text"
              value={sundayHours}
              onChange={(e) => setSundayHours(e.target.value)}
              placeholder="08:30 - 13:30 น."
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
        )}

        {/* Contact & Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">เบอร์ติดต่อ</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081-xxx-xxxx"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#24160E] mb-1">พร้อมเพย์รับเงิน</label>
            <input
              type="text"
              value={promptPayId}
              onChange={(e) => setPromptPayId(e.target.value)}
              placeholder="081-xxx-xxxx"
              className="w-full h-10 px-3 rounded-xl border border-[#E5D6CE] bg-white text-xs text-[#24160E]"
            />
          </div>
        </div>

        {/* Google Maps Pin Picker */}
        <div className="rounded-2xl bg-[#F4F9FF] border border-[#CFE4FB] p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0369A1]">
            <MapPin className="w-4 h-4" />
            <span>ปักหมุดพิกัดร้านค้าบนแผนที่ (Google Maps)</span>
          </div>

          <StallLocationPicker value={location} onChange={setLocation} heightClassName="h-[240px]" />

          <div>
            <label className="block text-[11px] font-semibold text-[#5C4A3F] mb-1">
              จุดสังเกต / ตำแหน่งล็อคเพิ่มเติม
            </label>
            <input
              type="text"
              value={locationNote}
              onChange={(e) => setLocationNote(e.target.value)}
              placeholder="เช่น ชั้น 1 ฝั่งทิศเหนือ ข้างบันไดเลื่อน"
              className="w-full h-9 px-3 rounded-xl border border-[#CFE4FB] bg-white text-xs text-[#24160E]"
            />
          </div>
        </div>

        {/* Save & Optional Delete */}
        <div className="space-y-2.5 pt-1">
          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#C85008] hover:bg-[#A83E04] text-white text-sm font-bold shadow-md shadow-[#C85008]/20 cursor-pointer"
          >
            {editingStall ? 'บันทึกการปรับแต่งร้านค้า' : 'เพิ่มร้านค้าใหม่'}
          </button>

          {editingStall && allowDelete && (
            confirmDelete ? (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-red-800">ยืนยันลบร้านนี้?</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="h-8 px-3 rounded-lg bg-white border border-red-200 text-xs font-semibold text-[#5C4A3F] cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteStall(editingStall.id);
                      onClose();
                    }}
                    className="h-8 px-3 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    ลบร้านค้า
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full h-10 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบร้านค้านี้</span>
              </button>
            )
          )}
        </div>
      </form>
    </ModalSheet>
  );
};
