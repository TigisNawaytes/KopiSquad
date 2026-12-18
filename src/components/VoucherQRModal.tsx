import {useEffect, useState} from 'react';
import {CalendarClock, Check, Copy, Ticket, X} from 'lucide-react';
import type {VoucherRecord} from '../types/database';
import {QrCodeMatrix} from './QrCodeMatrix';

interface VoucherQRModalProps {
  voucher: VoucherRecord | null;
  onClose: () => void;
}

function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso));
}

export function VoucherQRModal({voucher, onClose}: VoucherQRModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!voucher) return;
    setCopied(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [voucher, onClose]);

  if (!voucher) {
    return null;
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(voucher.voucher_id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C1810]/60 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voucher-qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl sm:rounded-2xl bg-[#FAF7F2] border border-stone-200 shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="h-1.5 w-10 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-stone-200 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#15803D] flex items-center gap-1">
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voucher Aktif · Siap Tukar di Kasir</span>
            </p>
            <h2
              id="voucher-qr-modal-title"
              className="mt-0.5 text-base font-bold text-stone-900"
            >
              {voucher.reward_title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup QR voucher"
            className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* QR Code Area — High-contrast white canvas with >= 16px padding */}
        <div className="px-5 py-6 flex flex-col items-center text-center space-y-4">
          <QrCodeMatrix
            value={voucher.voucher_id}
            size={196}
            label={`QR Voucher ${voucher.voucher_id}`}
          />

          <div className="space-y-1">
            <p className="text-[11px] font-medium text-stone-500">
              Kode Voucher Kasir
            </p>
            <p className="font-mono text-2xl font-bold tracking-wider text-stone-900 tabular-nums">
              {voucher.voucher_id}
            </p>
            <p className="inline-flex items-center gap-1 text-xs text-stone-500 tabular-nums">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Berlaku hingga {formatDateLong(voucher.expires_at)}</span>
            </p>
          </div>

          <p className="max-w-xs text-xs leading-relaxed text-stone-600">
            Tunjukkan QR Code ini ke kasir sebelum pembayaran agar voucher dapat
            divalidasi dan hadiah langsung diserahkan.
          </p>

          <div className="grid w-full grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  <span>Kode Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Salin Kode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#2C1810] px-3 text-xs font-semibold text-white hover:bg-[#3d2318] cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
