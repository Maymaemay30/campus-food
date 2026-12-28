import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  Phone,
  Search,
  Send,
  ThumbsUp,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ChatThread } from '../../../types';
import { ModalSheet } from '../../ui/Common';
import { MerchantHeader } from './MerchantHeader';

export const MerchantChatScreen: React.FC = () => {
  const {
    chatThreads,
    sendChatMessage,
    markThreadRead,
    resolveExtension,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'current' | 'extension'>('all');
  const [openThreadId, setOpenThreadId] = useState<string | null>(chatThreads[0]?.id ?? null);
  const [mobileRoomOpen, setMobileRoomOpen] = useState(false);
  const [messageInput, setMessageInput] = useState('');

  const unreadTotal = useMemo(
    () => chatThreads.reduce((s, t) => s + t.unreadCount, 0),
    [chatThreads]
  );

  const filteredThreads = useMemo(() => {
    return chatThreads.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.customerName.toLowerCase().includes(q) ||
        t.queueNumber.toLowerCase().includes(q) ||
        t.menuSummary.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (filter === 'unread') return t.unreadCount > 0;
      if (filter === 'current') return t.orderId.startsWith('ORD');
      if (filter === 'extension') return Boolean(t.extensionMinutes);
      return true;
    });
  }, [chatThreads, search, filter]);

  const activeThread: ChatThread | null =
    chatThreads.find((t) => t.id === openThreadId) ?? filteredThreads[0] ?? null;

  const quickReplies = [
    'อาหารเสร็จแล้วครับ มารับที่ช่อง Fast Track ได้เลย',
    'กำลังปรุงครับ อีกประมาณ 5 นาทีเสร็จ',
    'วัตถุดิบหมดขอเปลี่ยนเมนูได้ไหมครับ',
  ];

  const handleOpenRoom = (thread: ChatThread) => {
    setOpenThreadId(thread.id);
    markThreadRead(thread.id);
    if (window.innerWidth < 1024) {
      setMobileRoomOpen(true);
    }
  };

  const handleQuickReply = (threadId: string, text: string) => {
    sendChatMessage(threadId, 'merchant', text);
    markThreadRead(threadId);
    showToast('ส่งข้อความตอบกลับด่วนแล้ว', 'success');
  };

  const renderChatRoom = (thread: ChatThread) => (
    <div className="flex flex-col h-[520px]">
      {/* Room Header */}
      <div className="pb-3 border-b border-[#F3E5DD] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#FCEEE8] text-[#9A3903] font-bold text-sm flex items-center justify-center shrink-0">
            {thread.customerName.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#24160E] truncate">{thread.customerName}</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#9A3903] text-[10px] font-bold">
                {thread.customerRoleLabel}
              </span>
            </div>
            <p className="text-xs text-[#786256] truncate">
              {thread.queueNumber} · {thread.menuSummary}
            </p>
          </div>
        </div>

        <a
          href={`tel:${thread.customerPhone}`}
          onClick={(e) => {
            e.preventDefault();
            showToast(`โทรหา ${thread.customerName} (${thread.customerPhone})`, 'info');
          }}
          className="px-3 py-1.5 rounded-xl bg-[#FCE0CC] text-[#7D2E03] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <Phone className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{thread.customerPhone}</span>
        </a>
      </div>

      {/* Extension Banner Inside Room */}
      {thread.extensionSummary && (
        <div className="my-3 rounded-2xl bg-[#FFF8EB] border border-[#FDE68A] p-3 text-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#9A3903] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {thread.extensionSummary}
            </span>
            {thread.extensionAcknowledged && (
              <span className="px-2 py-0.5 rounded-full bg-white text-[#9A3903] font-bold">
                รับทราบแล้ว
              </span>
            )}
          </div>
          {!thread.extensionAcknowledged && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => resolveExtension(thread.orderId, 'approved')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer"
              >
                อนุมัติขยายเวลา
              </button>
              <button
                type="button"
                onClick={() => resolveExtension(thread.orderId, 'declined')}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5D6CE] text-[#5C4A3F] font-semibold cursor-pointer"
              >
                ปฏิเสธ
              </button>
            </div>
          )}
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto space-y-3 py-2 pr-1">
        {thread.messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.sender === 'merchant'
                ? 'items-end'
                : m.sender === 'system'
                ? 'items-center'
                : 'items-start'
            }`}
          >
            {m.sender === 'system' ? (
              <span className="px-3 py-1 rounded-full bg-[#FDF7F4] text-[11px] text-[#786256]">
                {m.text}
              </span>
            ) : (
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                  m.sender === 'merchant'
                    ? 'bg-[#C85008] text-white rounded-br-sm'
                    : 'bg-[#FFF6EC] border border-[#F3E2D8] text-[#24160E] rounded-bl-sm'
                }`}
              >
                <p className="leading-relaxed">{m.text}</p>
                <p
                  className={`text-[10px] mt-1 ${
                    m.sender === 'merchant' ? 'text-white/75' : 'text-[#8B766A]'
                  }`}
                >
                  {m.sender === 'merchant' ? 'ทางร้าน · ' : `${thread.customerName} · `}
                  {m.timestamp}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Replies */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2">
        {quickReplies.map((qr, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleQuickReply(thread.id, qr)}
            className="px-3 py-1.5 rounded-full bg-[#FFF6EC] border border-[#F5E0CE] hover:border-[#C85008] text-[11px] font-semibold text-[#7D2E03] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Message Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!messageInput.trim()) return;
          sendChatMessage(thread.id, 'merchant', messageInput);
          setMessageInput('');
        }}
        className="pt-2 border-t border-[#F3E5DD] flex gap-2"
      >
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          placeholder="พิมพ์ข้อความตอบกลับลูกค้า..."
          className="flex-1 h-11 px-4 rounded-xl border border-[#E5D6CE] text-sm focus:outline-none focus:border-[#C85008]"
        />
        <button
          type="submit"
          className="w-11 h-11 rounded-xl bg-[#C85008] text-white flex items-center justify-center shrink-0 cursor-pointer"
          aria-label="ส่งข้อความ"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  return (
    <div className="space-y-4">
      <MerchantHeader subtitle="แชทลูกค้า (Customer Chat)" />

      {/* Urgent Peak Chat Alert Banner (IMG_3551) */}
      <section className="rounded-3xl bg-[#FDEBD3] border border-[#F6D3A5] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-[#9A3903] text-white flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#24160E]">
                แจ้งเตือนแชทช่วงพีค
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#9A3903] text-white text-[11px] font-bold">
                ด่วน
              </span>
            </div>
            <p className="text-xs text-[#5C4A3F] mt-0.5 tabular-nums">
              มี {unreadTotal} ข้อความยังไม่ได้ตอบ · ตอบไวภายใน 2 นาที
            </p>
          </div>
        </div>

        <span className="px-3 py-1.5 rounded-full bg-white text-[#9A3903] text-xs font-bold inline-flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#9A3903]" />
          กำลังออนไลน์
        </span>
      </section>

      {/* Search & Filter Row */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8B766A] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อลูกค้า, รหัสออเดอร์ (เช่น #A-042)..."
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-[#EFE0D7] text-sm text-[#24160E] focus:outline-none focus:border-[#C85008]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: 'ทั้งหมด', count: chatThreads.length },
            { id: 'unread', label: 'ยังไม่อ่าน', count: unreadTotal },
            {
              id: 'current',
              label: 'ออเดอร์ปัจจุบัน',
              count: chatThreads.filter((t) => t.orderId.startsWith('ORD')).length,
            },
            {
              id: 'extension',
              label: 'ขอเลื่อนเวลา',
              count: chatThreads.filter((t) => Boolean(t.extensionMinutes)).length,
            },
          ].map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as typeof filter)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#9A3903] text-white'
                    : 'bg-[#FCEEE8] text-[#24160E]'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                    active ? 'bg-white/25 text-white' : 'bg-[#9A3903] text-white'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Split Pane: Left Thread List, Right Chat Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Threads List */}
        <div className="lg:col-span-6 space-y-3">
          {filteredThreads.map((thread) => {
            const selected = activeThread?.id === thread.id;
            return (
              <article
                key={thread.id}
                className={`card-elevated p-4 space-y-3 transition-all ${
                  selected ? 'lg:ring-2 lg:ring-[#C85008]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#FCE6DA] to-[#F4C2A6] text-[#7D2E03] font-bold text-sm flex items-center justify-center shrink-0">
                      {thread.customerName.slice(0, 2)}
                      {thread.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#9A3903] text-white text-[10px] font-bold flex items-center justify-center">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm sm:text-base font-bold text-[#24160E]">
                          {thread.customerName}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#9A3903] text-[10px] font-bold">
                          {thread.customerRoleLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded-md bg-[#0369A1] text-white text-[11px] font-mono font-bold tabular-nums">
                          {thread.queueNumber}
                        </span>
                        <span className="text-xs text-[#5C4A3F] truncate">
                          {thread.menuSummary}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs text-[#786256] tabular-nums">
                      {thread.lastMessageTime}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        thread.statusTone === 'urgent'
                          ? 'bg-[#9A3903] text-white'
                          : thread.statusTone === 'success'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#FEF3C7] text-[#9A3903]'
                      }`}
                    >
                      {thread.statusTone === 'success' && <CheckCircle2 className="w-3 h-3" />}
                      {thread.statusLabel}
                    </span>
                  </div>
                </div>

                {/* Extension Summary or Latest Message */}
                {thread.extensionSummary && (
                  <div className="rounded-xl bg-[#FFF6EC] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#5C4A3F] truncate">{thread.extensionSummary}</span>
                    {thread.extensionAcknowledged && (
                      <span className="px-2 py-0.5 rounded-md bg-[#FCE8C8] text-[#7D2E03] font-bold shrink-0">
                        รับทราบแล้ว
                      </span>
                    )}
                  </div>
                )}

                {thread.messages.length > 0 && (
                  <div className="rounded-xl bg-[#FDFBF9] border border-[#F3E6DF] px-3 py-2 text-xs text-[#24160E] flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#9A3903] shrink-0" />
                    <span className="truncate">
                      {thread.messages[thread.messages.length - 1].sender === 'merchant'
                        ? 'ทางร้าน: '
                        : ''}
                      &ldquo;{thread.messages[thread.messages.length - 1].text}&rdquo;
                    </span>
                  </div>
                )}

                {/* Call & Open Chat Actions (IMG_3551) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${thread.customerPhone}`}
                    onClick={(e) => {
                      e.preventDefault();
                      showToast(`โทรหา ${thread.customerName} (${thread.customerPhone})`, 'info');
                    }}
                    className="h-10 rounded-xl bg-[#F9C6A8] text-[#7D2E03] text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>โทรหา {thread.customerPhone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenRoom(thread)}
                    className="h-10 rounded-xl bg-[#FCE8C8] hover:bg-[#F7DAB0] text-[#24160E] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>เปิดห้องแชท</span>
                  </button>
                </div>

                {/* Quick Reply Chips (IMG_3551) */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickReply(thread.id, 'อาหารเสร็จแล้วครับ มารับที่เคาน์เตอร์ได้เลย')
                    }
                    className="px-2.5 py-1 rounded-full bg-[#FFF6EC] text-[#7D2E03] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    อาหารเสร็จแล้วครับ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickReply(thread.id, 'กำลังปรุงครับ รอสักครู่นะครับ')}
                    className="px-2.5 py-1 rounded-full bg-[#FFF6EC] text-[#7D2E03] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Utensils className="w-3 h-3" />
                    กำลังปรุงครับ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickReply(thread.id, 'วัตถุดิบหมดขอเปลี่ยนเมนูได้ไหมครับ')
                    }
                    className="px-2.5 py-1 rounded-full bg-[#FCEEE8] text-[#B91C1C] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <AlertCircle className="w-3 h-3" />
                    วัตถุดิบหมดขอเปลี่ยนเมนู
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Desktop Embedded Chat Room */}
        <div className="hidden lg:block lg:col-span-6 card-elevated p-5 sticky top-6">
          {activeThread ? (
            renderChatRoom(activeThread)
          ) : (
            <div className="h-[400px] flex items-center justify-center text-sm text-[#786256]">
              เลือกบทสนทนาทางซ้ายเพื่อดูข้อความ
            </div>
          )}
        </div>
      </div>

      {/* Mobile Chat Room Sheet */}
      <ModalSheet
        open={mobileRoomOpen && activeThread !== null}
        onClose={() => setMobileRoomOpen(false)}
        title={`ห้องแชท · ${activeThread?.customerName ?? ''}`}
        subtitle={`คิว ${activeThread?.queueNumber ?? ''}`}
      >
        {activeThread && renderChatRoom(activeThread)}
      </ModalSheet>
    </div>
  );
};
