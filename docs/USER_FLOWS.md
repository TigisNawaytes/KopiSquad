# System & User Flows

## 1. Alur Transaksi Kasir & Klaim Stamp + 2-Tier Referral

```mermaid
sequenceDiagram
    actor Kasir
    participant POS as Kasir Simulator / POS
    participant DB as Firestore / Backend
    actor Pelanggan as User A (Pelanggan)
    participant WA as WhatsApp Gateway

    Kasir->>POS: Input pesanan (misal Rp65.000)
    POS->>DB: Buat record transaksi (status: UNCLAIMED, exp: 15m)
    POS-->>Kasir: Tampilkan QR Code Transaksi Dinamis
    Pelanggan->>POS: Scan QR Code dari Web App
    Pelanggan->>DB: Kirim token QR + Nomor WA User A
    DB->>DB: Validasi token (belum diklaim & belum expired)
    DB->>DB: Tambah Stamp & Poin User A (runTransaction)
    alt User A punya Referrer Tier 1 & Tier 2
        DB->>DB: Tambah +25 Poin ke Tier 1 & +5 Poin ke Tier 2
        DB->>WA: Kirim notif bonus poin ke Referrer
    end
    DB-->>Pelanggan: Update kartu stamp & tampilkan konfirmasi sukses
