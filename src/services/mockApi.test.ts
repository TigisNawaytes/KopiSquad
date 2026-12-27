import {describe, expect, it} from 'vitest';

import {normalizeWhatsAppPhone} from './mockApi';

describe('normalizeWhatsAppPhone', () => {
  it('mengubah awalan 0 menjadi kode negara 62', () => {
    expect(normalizeWhatsAppPhone('081234567890')).toBe('6281234567890');
  });

  it('menambahkan kode negara 62 pada nomor yang diawali 8', () => {
    expect(normalizeWhatsAppPhone('81234567890')).toBe('6281234567890');
  });

  it('mempertahankan nomor yang sudah berformat 62', () => {
    expect(normalizeWhatsAppPhone('6281234567890')).toBe('6281234567890');
  });

  it('menghilangkan karakter non-digit (+, spasi, tanda hubung)', () => {
    expect(normalizeWhatsAppPhone('+62 812-3456-7890')).toBe('6281234567890');
  });

  it('menolak input kosong dengan mengembalikan string kosong', () => {
    expect(normalizeWhatsAppPhone('')).toBe('');
  });
});
