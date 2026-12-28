import React, { useState } from 'react';
import { ChevronDown, LogOut, Utensils } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { StoreStatus } from '../../../types';

export const MerchantHeader: React.FC<{ subtitle: string }> = ({ subtitle }) => {
  const { session, stalls, updateStallStatus, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const stall =
    stalls.find((s) => s.id === (session?.merchantStallId ?? 'stall-a04')) ?? stalls[0];

  const statusMeta: Record<StoreStatus, { label: string; dot: string; bg: string; text: string }> = {
    open: {
      label: 'เปิดรับออเดอร์',
      dot: 'bg-emerald-500',
      bg: 'bg-[#FEF6E6] border-[#F6DFB2]',
      text: 'text-[#24160E]',
    },
    paused: {
      label: 'พักรับชั่วคราว',
      dot: 'bg-amber-500',
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-900',
    },
    closed: {
      label: 'ปิดร้านวันนี้',
      dot: 'bg-red-500',
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-900',
    },
  };

  const current = statusMeta[stall.status];

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 rounded-2xl bg-[#9A3903] text-white flex items-center justify-center shrink-0 shadow-sm">
          <Utensils className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-[#24160E] truncate">
            ร้าน{stall.name}
          </h1>
          <p className="text-xs text-[#786256] truncate">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`min-h-[40px] px-3 sm:px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${current.bg} ${current.text}`}
          >
            <span className={`w-2.5 h-2.5 rounded-full ${current.dot}`} />
            <span className="whitespace-nowrap">{current.label}</span>
            <ChevronDown className="w-4 h-4 opacity-70" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#EFE0D7] shadow-xl p-1.5 z-30">
              {(['open', 'paused', 'closed'] as StoreStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    updateStallStatus(stall.id, st);
                    setMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2 hover:bg-[#FDF7F4] cursor-pointer ${
                    stall.status === st ? 'text-[#C85008] bg-[#FFF5EC]' : 'text-[#24160E]'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${statusMeta[st].dot}`} />
                  <span>{statusMeta[st].label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={logout}
          title="กลับหน้าเข้าสู่ระบบ"
          className="w-10 h-10 rounded-full bg-white border border-[#EFE0D7] flex items-center justify-center text-[#786256] hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
          aria-label="กลับหน้าเข้าสู่ระบบ"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
