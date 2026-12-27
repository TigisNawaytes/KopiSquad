# KopiSquad

Web app loyalitas pelanggan kedai kopi: kupon digital (stamp & poin), program referral 2 tingkat ("Coffee Squad"), dan patungan pesanan ("Group Order"), semuanya diakses pelanggan tanpa instalasi aplikasi native.

## Language

**Member**:
Pelanggan kedai yang terdaftar melalui nomor **WhatsApp Number** dan diidentifikasi kasir lewat **Member ID**.
_Avoid_: User, customer, pelanggan (di kode dan dokumen teknis), akun

**WhatsApp Number**:
Nomor telepon terstandarisasi (format `628…`, tanpa `+`, `0`, atau spasi) yang menjadi identitas utama dan dokumen ID sebuah **Member**.
_Avoid_: phone input mentah, nomor WA

**Member ID**:
Kode singkat (mis. `KS-7890`) yang ditampilkan besar di kartu **Member** untuk dibacakan/ditunjukkan ke kasir.
_Avoid_: user id, kode member

**Kasir**:
Peran staf kedai dengan akses antarmuka POS: mencari **Member**, menyimpan **Transaction**, dan memvalidasi **Voucher**.
_Avoid_: admin, staff, merchant

**Transaction**:
Catatan pembelian yang disimpan **Kasir** pada **Member** yang dipilih; dalam satu operasi atomik mengkredit **Stamp**, **Point**, **Habit Streak**, dan bonus **Referral**.
_Avoid_: order, pembelian, claim

**Stamp**:
Slot kupon digital yang terkumpul dari nilai belanja **Transaction** (kelipatan ambang rupiah) dan bonus menu tertentu; dapat ditukar dengan **Reward**.
_Avoid_: kupon, punch, slot

**Point**:
Unit poin yang diperoleh dari nilai belanja **Transaction** (kelipatan Rp1.000) dan bonus **Habit Streak** (atau **Referral**); berlaku sementara (masa kedaluwarsa) dan dapat ditukar dengan **Reward**.
_Avoid_: koin, saldo

**Habit Streak**:
Jumlah hari kunjungan berurutan seorang **Member**; setiap kelipatan hari tertentu memberikan bonus **Point**.
_Avoid_: streak counter, rangkaian

**Reward**:
Hadiah dari katalog **Catalog** yang ditukar **Member** dengan **Stamp** atau **Point**, menghasilkan **Voucher**.
_Avoid_: hadiah, prize, barang

**Voucher**:
Bukti penukaran **Reward** milik **Member** (satu kali pakai, berbatas waktu) yang ditukar **Kasir** saat penyerahan.
_Avoid_: kupon hadiah, ticket, kode tukar

**Referral**:
Program ajak-teman dua tingkat di mana **Member** memperoleh bonus **Point** saat **Referral Network**-nya bertransaksi; anti self-referral dan dibatasi 2 tingkat.
_Avoid_: komisi, bonus ajak, MLM

**Referral Network**:
Tingkat rujukan sebuah **Member**: Tier 1 (langsung) dan Tier 2 (tidak langsung), masing-masing dengan bonus **Point** berbeda.
_Avoid_: upline, downline, kedua tingkat

**Group Order**:
Pesanan bersama yang dibuat **Member** sebagai host lewat tautan; total nilai pesanan mengumpulkan **Stamp**/ **Point** ke host, dibayar langsung di **Kasir**.
_Avoid_: patungan, bulk order, shared order

**Catalog**:
Satu dokumen berisi seluruh menu dan **Reward** penukaran, dibaca hemat biaya.
_Avoid_: daftar menu, menu list, reward list