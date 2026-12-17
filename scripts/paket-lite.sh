#!/usr/bin/env bash
# Buat ulang paket statis setelah mengubah Lite. Hanya sertakan aset aplikasi dan lisensi.
set -euo pipefail
cd "$(dirname "$0")/../landing/lite"
zip -X -j -q - index.html lite.css lite.js sw.js app.webmanifest icon-192.png icon-512.png ../../LICENSE > ../lamarin-lite.zip
