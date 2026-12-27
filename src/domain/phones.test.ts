import {describe, expect, it} from 'vitest';

import {formatWhatsAppDisplay, normalizeWhatsAppPhone} from './phones';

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

  it('menormalkan awalan 08 yang diselingi karakter non-digit', () => {
    expect(normalizeWhatsAppPhone('0812-3456-7890')).toBe('6281234567890');
  });

  it('mempertahankan angka murni tanpa awalan 0/8 apa adanya', () => {
    expect(normalizeWhatsAppPhone('6591234567')).toBe('6591234567');
  });

  it('menormalkan input hanya berisi spasi menjadi string kosong', () => {
    expect(normalizeWhatsAppPhone('   ')).toBe('');
  });
});

describe('formatWhatsAppDisplay', () => {
  it('memformat nomor 62 digit penuh menjadi +62 812-3456-7890', () => {
    expect(formatWhatsAppDisplay('6281234567890')).toBe('+62 812-3456-7890');
  });

  it('memformat input berawalan 08 menjadi format +62 yang sama', () => {
    expect(formatWhatsAppDisplay('081234567890')).toBe('+62 812-3456-7890');
  });

  it('mengembalikan nomor apa adanya bila tidak diawali 62', () => {
    expect(formatWhatsAppDisplay('6591234567')).toBe('6591234567');
  });

  it('mengembalikan nomor apa adanya bila lebih pendek dari 10 digit', () => {
    expect(formatWhatsAppDisplay('62812')).toBe('62812');
  });
});