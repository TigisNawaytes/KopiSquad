/**
 * Aturan murni domain **Stamp** & **Point** (GLOSSARY):
 * Stamp terkumpul dari kelipatan ambang rupiah suatu Transaction (+ bonus menu),
 * Point diperoleh dari kelipatan Rp1.000 belanja.
 * Modul bebas efek samping — dapat dieksekusi tanpa window/localStorage.
 */

/** Setiap kelipatan Rp1.000 nilai belanja menghasilkan 1 Point. */
const POINTS_RUPIAH_STEP = 1000;

/**
 * Stamp dasar dari nilai belanja: 1 Stamp per kelipatan ambang rupiah, dibulatkan
 * ke bawah (floor). Ambang dibaca dari `config/catalog.stamp_rule_idr`.
 */
export function calcBaseStamps(amountIdr: number, stampRuleIdr: number): number {
  return Math.floor(amountIdr / stampRuleIdr);
}

/**
 * Total Stamp yang diperoleh = Stamp dasar dari nilai belanja + jumlah bonus
 * menu (`menu.bonus_stamp × quantity`, diakumulasi pemanggil).
 */
export function calcStampsEarned(
  amountIdr: number,
  bonusStamps: number,
  stampRuleIdr: number,
): number {
  return calcBaseStamps(amountIdr, stampRuleIdr) + bonusStamps;
}

/** Point dari nilai belanja = floor(rupiah / 1.000). */
export function calcPointsEarned(amountIdr: number): number {
  return Math.floor(amountIdr / POINTS_RUPIAH_STEP);
}