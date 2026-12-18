import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2.5 rounded-xl bg-[#2C1B12] px-4 py-3 text-xs font-medium text-[#FAF6F1] shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#D99B66]" aria-hidden="true" />
      <span>Mode offline aktif — menggunakan aset tersimpan di cache.</span>
    </div>
  );
}
