import {describe, expect, it} from 'vitest';

import {
  STREAK_BONUS_POINTS,
  STREAK_BONUS_THRESHOLD,
  calcStreakUpdate,
} from './streak';

const D = '2026-12-25';
const DAY_SEC = 24 * 60 * 60 * 1000;

/** Hari kunjungan berikutnya: `offset` hari setelah tanggal basis `D`. */
function visitOn(offset: number): string {
  return new Date(new Date(`${D}T00:00:00Z`).getTime() + offset * DAY_SEC)
    .toISOString()
    .slice(0, 10);
}

describe('Habit Streak: kunjungan di hari yang sama', () => {
  it('tidak menambah streak dan tidak memutus (streak > 0)', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(0), 3)).toEqual({
      streak_days: 3,
      streak_bonus_points: 0,
    });
  });

  it('tidak memberikan bonus meskipun streak sudah kelipatan ambang', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(0), STREAK_BONUS_THRESHOLD)).toEqual(
      {
        streak_days: STREAK_BONUS_THRESHOLD,
        streak_bonus_points: 0,
      },
    );
  });

  it('dengan streak 0 (anomali cabang mati lama) tetap 0 — bukan reset ke 1', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(0), 0)).toEqual({
      streak_days: 0,
      streak_bonus_points: 0,
    });
  });
});

describe('Habit Streak: kunjungan berturut-turut (selisih 1 hari)', () => {
  it('menambah 1 hari pada streak (1 → 2)', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 1)).toEqual({
      streak_days: 2,
      streak_bonus_points: 0,
    });
  });

  it('memberikan bonus tiap kelipatan ambang — 2 hari → 3 hari (tepat ambang)', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 2)).toEqual({
      streak_days: 3,
      streak_bonus_points: STREAK_BONUS_POINTS,
    });
  });

  it('memberikan bonus saat streak 5 → 6 (kelipatan ambang berikutnya)', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 5)).toEqual({
      streak_days: 6,
      streak_bonus_points: STREAK_BONUS_POINTS,
    });
  });
});

describe('Habit Streak: hari lompat (selisih > 1 hari)', () => {
  it('mereset streak ke 1 tanpa bonus', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(2), 5)).toEqual({
      streak_days: 1,
      streak_bonus_points: 0,
    });
  });

  it('mereset ke 1 meskipun streak sebelumnya kelipatan ambang', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(6), 9)).toEqual({
      streak_days: 1,
      streak_bonus_points: 0,
    });
  });
});

describe('Habit Streak: tanpa kunjungan sebelumnya', () => {
  it('memulai streak dari 1 tanpa bonus', () => {
    expect(calcStreakUpdate(null, visitOn(0), 0)).toEqual({
      streak_days: 1,
      streak_bonus_points: 0,
    });
  });
});

describe('Habit Streak: batas ambang bonus (kelipatan 3)', () => {
  it('hari ke-3 berturut-turut (tepat ambang) memberikan bonus', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 2).streak_bonus_points).toBe(
      STREAK_BONUS_POINTS,
    );
  });

  it('hari ke-4 berturut-turut tidak memberikan bonus', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 3)).toEqual({
      streak_days: 4,
      streak_bonus_points: 0,
    });
  });

  it('hari ke-5 berturut-turut tidak memberikan bonus', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 4)).toEqual({
      streak_days: 5,
      streak_bonus_points: 0,
    });
  });

  it('hari ke-6 berturut-turut memberikan bonus lagi', () => {
    expect(calcStreakUpdate(visitOn(0), visitOn(1), 5)).toEqual({
      streak_days: 6,
      streak_bonus_points: STREAK_BONUS_POINTS,
    });
  });
});

describe('Habit Streak: konsistensi nilai konstanta', () => {
  it('ambang bonus adalah 3 hari dan bonus sebesar 20 poin', () => {
    expect(STREAK_BONUS_THRESHOLD).toBe(3);
    expect(STREAK_BONUS_POINTS).toBe(20);
  });
});