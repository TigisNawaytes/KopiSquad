import {useEffect, useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header-dark' | 'primary';
}

export function PWAInstallButton({
  variant = 'header-dark',
}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'header-dark'
      ? 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isIOS && !isInstallable ? 'Install di iOS' : 'Install PWA KopiSquad'}
        className={buttonClasses}
      >
        {isIOS && !isInstallable ? (
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="hidden xs:inline sm:inline">Install</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C1810]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl border border-stone-200 bg-white p-5 text-stone-900 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="pwa-install-guide-title"
                  className="text-base font-bold text-stone-900"
                >
                  {isIOS
                    ? 'Pasang KopiSquad di iOS'
                    : 'Pasang KopiSquad (PWA)'}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {isIOS
                    ? 'Tambahkan ke layar utama lewat Safari:'
                    : 'Akses kartu stamp lebih cepat dari layar utama:'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan instalasi"
                className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-stone-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#D97706]">01.</span>
                  <span>
                    Ketuk tombol{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-stone-900">
                      Share <Share className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>{' '}
                    di bilah Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#D97706]">02.</span>
                  <span>
                    Pilih <strong className="font-semibold text-stone-900">Add to Home Screen</strong> lalu ketuk{' '}
                    <strong className="font-semibold text-stone-900">Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-stone-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#D97706]">01.</span>
                  <span>
                    Buka KopiSquad di tab browser utama (Chrome, Edge, atau Safari).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-semibold text-[#D97706]">02.</span>
                  <span>
                    Pilih menu <strong className="font-semibold text-stone-900">Install App / Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#2C1810] px-4 text-xs font-semibold text-white hover:bg-[#3d2318] cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
