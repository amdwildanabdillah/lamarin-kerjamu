#!/usr/bin/env bash
# Gabungkan semua migrasi jadi satu berkas supaya pengguna baru cukup menempel sekali: supabase/setup.sql
# Jalankan lagi setiap ada migrasi baru.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=supabase/setup.sql
{
  echo "-- Lamarin: seluruh skema dalam satu berkas. Tempel di Supabase > SQL Editor lalu Run."
  echo "-- Jalankan SEKALI di project yang masih kosong (bukan untuk diulang). Dibuat otomatis dari supabase/migrations oleh scripts/gabung-sql.sh."
  for f in supabase/migrations/*.sql; do
    echo
    echo "-- ===== $(basename "$f") ====="
    cat "$f"
  done
} > "$OUT"
echo "Ditulis: $OUT ($(wc -l < "$OUT") baris, $(ls supabase/migrations/*.sql | wc -l) migrasi)"

# Situs statis hanya menerbitkan folder landing. Sertakan SQL tanpa memerlukan build atau akses GitHub.
node - "$OUT" <<'NODE'
const fs = require('node:fs')
const sql = fs.readFileSync(process.argv[2], 'utf8')
fs.writeFileSync('landing/panduan/setup.js',
  '// Dibuat oleh scripts/gabung-sql.sh dari supabase/setup.sql. Jangan edit manual.\n' +
  'window.lamarinSetup = ' + JSON.stringify(sql) + '\n')
NODE
