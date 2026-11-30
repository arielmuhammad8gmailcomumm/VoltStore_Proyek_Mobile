/**
 * VoltStore — Seed akun demo (Owner, Kasir, Petugas Gudang).
 *
 * Membuat 3 pengguna auth Supabase lalu mengatur role profilnya.
 * Menggunakan SERVICE ROLE key (hanya untuk seeding oleh pengembang,
 * TIDAK pernah dipakai di aplikasi mobile).
 *
 * Cara pakai (dari root project):
 *   $env:SUPABASE_URL="https://xxxx.supabase.co"
 *   $env:SUPABASE_SERVICE_ROLE_KEY="sb_secret_..."
 *   node supabase/scripts/seed-users.mjs
 *
 * Akun demo:
 *   owner@voltstore.id   / Owner1234   -> owner
 *   kasir@voltstore.id   / Kasir1234   -> cashier
 *   gudang@voltstore.id  / Gudang1234  -> warehouse
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('ERROR: set SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const users = [
  { email: 'owner@voltstore.id', password: 'Owner1234', full_name: 'Owner VoltStore', role: 'owner' },
  { email: 'kasir@voltstore.id', password: 'Kasir1234', full_name: 'Kasir VoltStore', role: 'cashier' },
  { email: 'gudang@voltstore.id', password: 'Gudang1234', full_name: 'Petugas Gudang', role: 'warehouse' },
];

for (const u of users) {
  const { data, error } = await admin.auth.admin.createUser({
    email: u.email,
    password: u.password,
    email_confirm: true,
    user_metadata: { full_name: u.full_name },
  });

  if (error) {
    console.error(`GAGAL  ${u.email}: ${error.message}`);
    continue;
  }

  // Trigger handle_new_user membuat profil dengan role default 'cashier';
  // pastikan role & nama sesuai kebutuhan demo.
  const { error: e2 } = await admin
    .from('profiles')
    .update({ role: u.role, full_name: u.full_name })
    .eq('id', data.user.id);

  if (e2) {
    console.error(`PROFIL ${u.email}: ${e2.message}`);
  } else {
    console.log(`OK     ${u.email} -> ${u.role} (${data.user.id})`);
  }
}
