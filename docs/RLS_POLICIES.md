# Kebijakan Row Level Security (RLS)

Didefinisikan di `supabase/migrations/0002_rls.sql`. RLS **aktif** pada semua tabel.
Helper `public.get_user_role()` (SECURITY DEFINER) mengembalikan role user login
tanpa memicu rekursi policy.

## Prinsip
- **Deny by default**: tabel tanpa policy tidak dapat diakses.
- Menyembunyikan tombol di UI **bukan** keamanan; semua divalidasi di DB.

## Ringkasan Policy

| Tabel | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| profiles | milik sendiri **atau** owner | (trigger auth) | owner; **self** tanpa ubah role | — |
| categories | semua user login | owner | owner | owner |
| products | semua user login | owner | owner | owner |
| suppliers | semua user login | owner | owner | owner |
| stock_movements | owner, warehouse | — (via function) | — | — |
| purchases | owner, warehouse | owner | owner | — |
| purchase_items | owner, warehouse | owner | owner | owner |
| sales | owner **atau** kasir pemilik | — (via function) | — | — |
| sale_items | owner **atau** kasir pemilik | — (via function) | — | — |
| cancellation_requests | owner **atau** pemohon | — (via function) | — (via function) | — |
| stock_correction_requests | owner **atau** pemohon | — (via function) | — (via function) | — |
| approval_records | owner | — | — | — |
| audit_logs | owner **atau** milik sendiri | **tidak ada** | **tidak ada** | **tidak ada** |
| notifications | milik sendiri | — | milik sendiri (tandai baca) | milik sendiri |

## Mengapa penulisan lewat function?
Operasi yang mengubah stok/transaksi/approval dilakukan lewat **SECURITY DEFINER
function** (lihat `0003_functions.sql`) sehingga:
1. Harga & stok divalidasi di server (tidak mempercayai nilai dari client).
2. Perubahan bersifat **atomik** (satu transaksi DB; gagal = rollback semua).
3. Audit log & notifikasi tercatat konsisten.
4. Client tidak memiliki izin INSERT/UPDATE langsung pada tabel sensitif.

## Perubahan Role
- Pengguna **tidak dapat** mengubah `role` miliknya sendiri (policy self memakai
  `WITH CHECK role = get_user_role()`).
- Hanya **owner** yang dapat mengubah role (menu **Karyawan**).

## Audit Log Immutable
`audit_logs` tidak punya policy INSERT/UPDATE/DELETE untuk pengguna. Penulisan hanya
melalui function `SECURITY DEFINER` / trigger. Pengguna hanya bisa membaca log miliknya
(kasir/gudang) atau semua (owner).