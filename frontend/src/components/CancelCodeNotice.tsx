import { useState } from 'react';
import { Check, Copy, X } from './ui/icons';

interface CancelCodeNoticeProps {
  cancelCode: string;
  /** e.g. "Room A · 09:00 – 10:00" */
  summary?: string;
  onDismiss: () => void;
}

export function CancelCodeNotice({
  cancelCode,
  summary,
  onDismiss,
}: CancelCodeNoticeProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cancelCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="notice-title"
      className="animate-pop overflow-hidden rounded-xl bg-stone-900 text-stone-100"
    >
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <h3
            id="notice-title"
            className="flex items-center gap-1.5 text-sm font-semibold text-accent-100"
          >
            <Check className="text-accent-500" />
            จองสำเร็จ
          </h3>
          {summary && (
            <p className="mt-1 truncate text-[13px] text-stone-400">
              {summary}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="-mt-1 -mr-1 cursor-pointer rounded-md p-1.5 text-stone-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-accent-500"
        >
          <X />
          <span className="sr-only">บันทึกรหัสแล้ว ปิดข้อความนี้</span>
        </button>
      </div>

      {/* perforation */}
      <div aria-hidden="true" className="relative my-3.5 h-px">
        <div className="absolute inset-x-4 border-t border-dashed border-stone-700" />
        <div className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-white" />
        <div className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-white" />
      </div>

      <div className="px-4 pb-4">
        <p className="text-xs font-medium tracking-wide text-stone-400 uppercase">
          รหัสยกเลิกการจอง
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <code className="font-mono text-2xl font-semibold tracking-[0.12em] text-white">
            {cancelCode}
          </code>
          <button
            type="button"
            onClick={() => void copy()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-white/10 px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-accent-500"
          >
            {copied ? <Check /> : <Copy />}
            {copied ? 'คัดลอกแล้ว' : 'คัดลอก'}
          </button>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-amber-200/90">
          รหัสนี้แสดงเพียงครั้งเดียว กรุณาบันทึกไว้ — ต้องใช้เมื่อต้องการยกเลิกการจอง
        </p>
      </div>
    </section>
  );
}
