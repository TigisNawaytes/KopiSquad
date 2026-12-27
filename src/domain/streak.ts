/**
 * Aturan murni domain **Habit Streak** (GLOSSARY):
 * Jumlah hari kunjungan berurutan seorang Member; setiap kelipatan hari tertentu
 * memberikan bonus Point. Modul bebas efek samping — dapat dieksekusi tanpa
 * window/localStorage.
 *
 * Perilaku yang ditetapkan:
 * 1. Kunjungan di hari yang sama: streak tidak bertambah dan tidak terputus,
 *    serta tidak pernah memicu bonus (anomali `dayDiff === 0 && streak_days === 0`
 *    pada implementasi lama dihapus; perilaku hari-sama ditetapkan lewat test).
 * 2. Kunjungan berturut-turut (selisih 1 hari): streak +1; bonus Point diberikan
 *    tiap kali streak tepat kelipatan `STREAK_BONUS_THRESHOLD`.
 * 3. Hari lompat (selisih > 1 hari): streak direset ke 1 tanpa bonus.
 * 4. Tanpa kunjungan sebelumnya (`lastVisitDate === null`): streak dimulai dari 1.
 */

import {
  STREAK_BONUS_POINTS,
  STREAK_BONUS_THRESHOLD,
} from './constants';

/** Ambang hari berurutan untuk bonus Habit Streak (PRD §3B: 3 hari). */
export {STREAK_BONUS_THRESHOLD};

/** Besar bonus Point yang diberikan saat streak mencapai kelipatan ambang. */
export {STREAK_BONUS_POINTS};

/** Hasil penghitungan Habit Streak untuk satu kunjungan (tanggal). */
export interface StreakUpdate {
  /** Nilai streak harian terbaru setelah kunjungan. */
  streak_days: number;
  /** Bonus Point yang diberikan kunjungan ini (0 bila tidak memenuhi ambang). */
  streak_bonus_points: number;
}

/**
 * Selisih hari kalender antara dua string tanggal `YYYY-MM-DD` (basis UTC),
 * mengikuti semantik `last_visit_date` pada state Member.
 */
function daysBetweenDateOnlyStrings(
  prevDateStr: string,
  nextDateStr: string,
): number {
  const prev = new Date(`${prevDateStr}T00:00:00Z`).getTime();
  const next = new Date(`${nextDateStr}T00:00:00Z`).getTime();
  return Math.round((next - prev) / (24 * 60 * 60 * 1000));
}

/**
 * Hitung nilai streak & bonus Point untuk satu kunjungan ber-tanggal `visitDate`,
 * berdasarkan kunjungan terakhir `lastVisitDate` dan nilai streak saat ini.
 *
 * - `lastVisitDate === null` (kunjungan pertama): streak = 1, tanpa bonus.
 * - Selisih 1 hari: streak +1; bonus bila hasilnya kelipatan
 *   `STREAK_BONUS_THRESHOLD`.
 * - Selisih > 1 hari: streak direset ke 1, tanpa bonus.
 * - Selisih 0 hari (kunjungan hari yang sama) atau selisih negatif (tanggal
 *   mendadak mundur): streak dipertahankan, tanpa bonus — kunjungan hari yang
 *   sama tidak memutus streak, tidak menambah streak, dan tidak pernah memicu
 *   bonus.
 */
export function calcStreakUpdate(
  lastVisitDate: string | null,
  visitDate: string,
  currentStreakDays: number,
): StreakUpdate {
  if (!lastVisitDate) {
    return {streak_days: 1, streak_bonus_points: 0};
  }

  const dayDiff = daysBetweenDateOnlyStrings(lastVisitDate, visitDate);

  if (dayDiff === 1) {
    const nextStreak = currentStreakDays + 1;
    return {
      streak_days: nextStreak,
      streak_bonus_points:
        nextStreak % STREAK_BONUS_THRESHOLD === 0 ? STREAK_BONUS_POINTS : 0,
    };
  }

  if (dayDiff > 1) {
    return {streak_days: 1, streak_bonus_points: 0};
  }

  // dayDiff <= 0: kunjungan hari yang sama (atau tanggal mundur) — streak
  // dipertahankan, tanpa bonus. Bukan reset, bukan increment.
  return {streak_days: currentStreakDays, streak_bonus_points: 0};
}