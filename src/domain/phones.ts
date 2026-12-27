/**
 * Aturan murni domain **WhatsApp Number** (GLOSSARY):
 * nomor terstandarisasi berformat `628…` tanpa `+`, `0`, atau spasi.
 * Modul bebas efek samping — dapat dieksekusi tanpa window/localStorage.
 */

/**
 * Menormalkan input nomor WhatsApp menjadi format `628…`:
 * - karakter non-digit dihapus
 * - awalan `0` diganti kode negara `62` (`08…` → `628…`)
 * - awalan `8` ditambah kode negara `62` (`8…` → `628…`)
 * - nomor berformat `62…` dipertahankan
 * - input tanpa digit (termasuk kosong) → string kosong
 */
export function normalizeWhatsAppPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Memformat nomor WhatsApp untuk tampilan `+62 xxx-xxxx-xxxx`.
 * Bila nomor tidak diawali `62` atau lebih pendek dari 10 digit,
 * nomor ternormalisasi dikembalikan apa adanya.
 */
export function formatWhatsAppDisplay(phone: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized.startsWith('62') || normalized.length < 10) {
    return normalized;
  }
  const local = normalized.slice(2);
  return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
}