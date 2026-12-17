// Semua isian hanya dipakai di halaman ini. Tidak ada pengiriman formulir atau penyimpanan isian.
const emailSql = document.querySelector('#email-sql')
const emailVercel = document.querySelector('#email-vercel')
const alamatProject = document.querySelector('#alamat-project')
const kunciPublik = document.querySelector('#publik')

function gagal(input, pesan) {
  input.focus()
  throw new Error(pesan)
}

function emailPemilik(input) {
  const email = input.value.trim().toLowerCase()
  // Batasi ke bentuk yang aman untuk literal SQL dan nilai konfigurasi tanpa tanda kutip.
  if (!email || !input.validity.valid || !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)) {
    gagal(input, 'Isi satu alamat email lengkap, misalnya nama@contoh.com. Jika alamatmu memakai karakter khusus, ikuti panduan manual.')
  }
  return email
}

function kodePemasangan() {
  const email = emailPemilik(emailSql)
  const izin = document.querySelector('#izin-tabel').textContent
  return [
    'begin;',
    window.lamarinSetup,
    izin,
    "insert into private.allowed_emails (email) values ('" + email + "');",
    'commit;',
  ].join('\n')
}

// Untuk kunci lama, baca jenis dan identitas project saja. Supabase memverifikasi tanda tangannya.
function kunciAnon(kunci, ref) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(kunci)) return false
  try {
    const payload = kunci.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    const data = JSON.parse(atob(payload))
    return data.role === 'anon' && data.ref === ref
  } catch {
    return false
  }
}

function konfigurasiVercel() {
  const url = alamatProject.value.trim().toLowerCase().replace(/\/$/, '')
  const project = /^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(url)
  if (!project) gagal(alamatProject, 'Salin Project URL dari Connect, misalnya https://contoh.supabase.co.')
  const kunci = kunciPublik.value.trim()
  if (!/^sb_publishable_[\w-]+$/.test(kunci) && !kunciAnon(kunci, project[1])) {
    gagal(kunciPublik, 'Gunakan Publishable key atau kunci anon dari project yang sama. Jangan pakai kunci rahasia.')
  }
  const email = emailPemilik(emailVercel)
  if (emailSql.value && email !== emailSql.value.trim().toLowerCase()) {
    gagal(emailVercel, 'Email berbeda dari langkah 2. Gunakan email yang sudah didaftarkan di Supabase.')
  }
  return [
    'NEXT_PUBLIC_SUPABASE_URL=' + url,
    'NEXT_PUBLIC_SUPABASE_ANON_KEY=' + kunci,
    'ALLOWED_EMAIL=' + email,
  ].join('\n')
}

function pasangGenerator(id, buat, sukses) {
  const panel = document.querySelector(id)
  const tombol = panel.querySelector('button')
  const pesan = panel.querySelector('output')
  const manual = panel.querySelector('textarea')
  panel.hidden = false
  function kosongkan() {
    pesan.textContent = ''
    manual.hidden = true
    manual.value = ''
  }
  panel.addEventListener('input', kosongkan)
  tombol.addEventListener('click', async () => {
    kosongkan()
    let hasil
    try {
      hasil = buat()
    } catch (error) {
      pesan.textContent = error.message
      return
    }
    try {
      await navigator.clipboard.writeText(hasil)
      pesan.textContent = sukses
    } catch {
      manual.value = hasil
      manual.hidden = false
      manual.focus()
      manual.select()
      pesan.textContent = 'Browser memblokir salin otomatis. Salin semua teks di bawah dengan Ctrl+C, ⌘+C, atau menu Salin.'
    }
  })
}

if (window.lamarinSetup) {
  document.querySelector('#cadangan-sql').hidden = true
  document.querySelector('#jalankan-sql').hidden = false
  pasangGenerator('#buat-sql', kodePemasangan, 'Kode tersalin. Tempel di SQL Editor Supabase dan klik Run sekali.')
  emailSql.addEventListener('input', () => {
    emailVercel.value = emailSql.value
    emailVercel.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
pasangGenerator('#buat-vercel', konfigurasiVercel, 'Tiga pengaturan tersalin. Lanjut ke langkah 5 dan tempel di Environment Variables.')
