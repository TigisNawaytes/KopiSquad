# Firestore Data Schema & API Contract

Dokumen ini adalah *Single Source of Truth* untuk struktur data. Semua interface TypeScript di `src/types/database.ts` dan fungsi di `src/services/mockApi.ts` wajib mengikuti spesifikasi ini.

## 1. Koleksi `users/{phone}`
Document ID menggunakan format nomor WhatsApp terstandarisasi (contoh: `"6281234567890"`).

```json
{
  "phone": "6281234567890",
  "member_id": "KS-7890",
  "name": "Pelanggan",
  "role": "customer",
  "referral_code": "PELA90",
  "referred_by_tier1": "6289876543210",
  "referred_by_tier2": "6281122334455",
  "stamps_count": 7,
  "points_balance": 450,
  "lifetime_points": 1200,
  "streak_days": 3,
  "last_visit_date": "2026-11-24",
  "points_expires_at": "2027-02-22T23:59:59Z",
  "squad_stats": {
    "tier1_count": 4,
    "tier2_count": 9,
    "total_bonus_earned": 320
  },
  "created_at": "2026-10-01T08:00:00Z"
}
```

## 2. Koleksi `transactions/{tx_id}`
Menyimpan riwayat transaksi kasir dan distribusi poin (stamp, point, streak, referral).

```json
{
  "tx_id": "TX-20261124-001",
  "amount_idr": 65000,
  "items_summary": "2x Kopi Susu Gula Aren, 1x Butter Croissant",
  "stamps_earned": 2,
  "points_earned": 65,
  "status": "CLAIMED",
  "claimed_by_phone": "6281234567890",
  "referral_payout": {
    "tier1_phone": "6289876543210",
    "tier1_bonus": 15,
    "tier2_phone": "6281122334455",
    "tier2_bonus": 5
  },
  "created_at": "2026-11-24T09:15:00Z",
  "claimed_at": "2026-11-24T09:15:00Z"
}
```
*Transaksi langsung berstatus `"CLAIMED"` saat kasir menyimpan (poin/stamp langsung masuk, tanpa QR transaksi).*

## 3. Koleksi `vouchers/{voucher_id}`
Menyimpan kupon/hadiah yang sudah ditukar pelanggan menggunakan stamp atau poin, siap dipindai kasir.

```json
{
  "voucher_id": "VCH-7721",
  "owner_phone": "6281234567890",
  "reward_id": "RWD-KOPI-SUSU",
  "reward_title": "1x Es Kopi Susu Gula Aren",
  "cost_type": "STAMPS",
  "cost_amount": 10,
  "status": "ACTIVE",
  "created_at": "2026-11-24T10:00:00Z",
  "expires_at": "2026-12-24T23:59:59Z",
  "redeemed_at": null
}
```
*Nilai valid `status`: `"ACTIVE"` | `"REDEEMED"` | `"EXPIRED"`.*

## 4. Dokumen Tunggal `config/catalog`
Menyimpan daftar menu (untuk Group Order & Kasir Simulator) serta katalog penukaran hadiah dalam 1 dokumen agar hemat quota Firestore read. Sumber kebenaran data adalah `src/domain/catalog.ts` (6 menu, 5 Reward) yang di-*deep-freeze*; seed mock API membaca dari sana via clone.

```json
{
  "updated_at": "2026-11-24T08:00:00Z",
  "stamp_rule_idr": 25000,
  "menu_items": [
    { "id": "MN-01", "name": "Es Kopi Susu Gula Aren", "price": 22000, "category": "Coffee", "bonus_stamp": 0 },
    { "id": "MN-02", "name": "Manual Brew V60", "price": 28000, "category": "Coffee", "bonus_stamp": 1 },
    { "id": "MN-03", "name": "Butter Croissant", "price": 21000, "category": "Pastry", "bonus_stamp": 0 },
    { "id": "MN-04", "name": "Oat Milk Latte Signature", "price": 32000, "category": "Coffee", "bonus_stamp": 1 },
    { "id": "MN-05", "name": "Iced Matcha Uji Latte", "price": 29000, "category": "Non-Coffee", "bonus_stamp": 0 },
    { "id": "MN-06", "name": "Almond Pain au Chocolat", "price": 24000, "category": "Pastry", "bonus_stamp": 0 }
  ],
  "rewards": [
    { "id": "RWD-01", "title": "Free Extra Espresso Shot", "category": "Beverage", "cost_type": "POINTS", "cost_amount": 100, "stock": 999 },
    { "id": "RWD-02", "title": "1x Es Kopi Susu Gula Aren", "category": "Beverage", "cost_type": "STAMPS", "cost_amount": 10, "stock": 999 },
    { "id": "RWD-03", "title": "KopiSquad Stainless Tumbler", "category": "Merchandise", "cost_type": "POINTS", "cost_amount": 1500, "stock": 15 },
    { "id": "RWD-04", "title": "1x Manual Brew V60 Single Origin", "category": "Beverage", "cost_type": "STAMPS", "cost_amount": 10, "stock": 999 },
    { "id": "RWD-05", "title": "KopiSquad Canvas Tote Bag", "category": "Merchandise", "cost_type": "POINTS", "cost_amount": 850, "stock": 25 }
  ]
}
```
*Stok `999` berarti tak-terbatas (tidak pernah berkurang); `15` (RWD-03) dan `25` (RWD-05) adalah stok terbatas yang berkurang 1 per penukaran.*

## 5. Koleksi `groupOrders/{group_id}`
Menyimpan tautan patungan ("Group Order") yang dibuat Member. Dibuat live di sisi klien (testable — estimasi & share link tidak memerlukan server); status `OPEN` dan kedaluwarsa 60 menit dihitung di domain `src/domain/group-order.ts`.

```json
{
  "group_id": "GRP-ABC123",
  "title": "Ngopi Bareng Rina",
  "share_link": "https://kopisquad.app/?group=GRP-ABC123&ref=RINA10",
  "host_phone": "6281234567890",
  "host_name": "Rina",
  "items": [
    { "menu_id": "MN-01", "name": "Es Kopi Susu Gula Aren", "price": 22000, "quantity": 2, "bonus_stamp": 0, "ordered_by": "Rina" }
  ],
  "total_amount_idr": 44000,
  "estimated_stamps": 1,
  "estimated_points": 44,
  "status": "OPEN",
  "created_at": "2026-12-27T10:00:00Z",
  "expires_at": "2026-12-27T11:00:00Z"
}
```
*Nilai valid `status`: `"OPEN"` (belum tersedia transisi lain di Fase 1). Estimasi Stamp = floor(total/ambang) + bonus menu; estimasi Point = floor(total/1000).*

## 6. Kontrak Pencarian & Transaksi Kasir
- `searchCustomers(query)` — cari member berdasarkan `member_id`, nomor WhatsApp, atau nama. Maksimal 8 hasil, hanya untuk role admin/kasir.
- `processPosTransaction({ phone, items })` — atomik: validasi member, hitung stamp/poin, update streak harian (+20 tiap kelipatan 3 hari), reset expiry poin 90 hari, payout referral 2-tier, lalu simpan transaksi `CLAIMED`. Mengembalikan `{ transaction, user, streak_bonus_points, referral_payout }`.
