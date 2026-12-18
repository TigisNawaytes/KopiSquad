# System & User Flows

## 1. Alur Transaksi Kasir & Klaim Stamp + 2-Tier Referral

```mermaid
sequenceDiagram
    actor Kasir
    participant POS as Kasir Simulator / POS
    participant DB as Firestore / Backend
    actor Pelanggan as User A (Pelanggan)
    participant WA as WhatsApp Gateway

    Pelanggan->>Kasir: Tunjukkan ID Member (misal KS-7890) / nomor WA
    Kasir->>POS: Cari member (ID Member / No WA / Nama)
    POS->>DB: searchCustomers(query)
    DB-->>Kasir: Tampilkan nama, ID Member, stamp & poin member
    Kasir->>POS: Input pesanan (misal Rp65.000)
    POS->>DB: processPosTransaction({phone, items}) (runTransaction)
    DB->>DB: Hitung Stamp & Poin, update streak, reset expiry 90 hari
    alt Member punya Referrer Tier 1 & Tier 2 (belanja >= Rp25.000)
        DB->>DB: Tambah +25 Poin ke Tier 1 & +5 Poin ke Tier 2
        DB->>WA: Kirim notif bonus poin ke Referrer
    end
    DB-->>Kasir: Transaksi tersimpan (CLAIMED) + saldo terbaru member
    DB-->>Pelanggan: Saldo stamp/poin terupdate saat app di-refresh
