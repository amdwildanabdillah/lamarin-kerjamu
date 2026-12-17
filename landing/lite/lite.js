const el = id => document.getElementById(id)
const demo = new URLSearchParams(location.search).get('demo') === '1'
const tahap = [
  'Belum dilamar', 'Sudah dilamar', 'Follow-up', 'Dihubungi HR', 'Screening HR',
  'Tes / Psikotes', 'Interview HR', 'Interview User', 'Offering', 'Diterima', 'Ditolak', 'Dilewati',
]
const kolom = ['perusahaan', 'posisi', 'tahap', 'tanggal', 'jadwal', 'catatan']
const form = el('form')
let db
let data = []
let editId
let agenda = false

function contoh() {
  const besok = new Date()
  besok.setDate(besok.getDate() + 1)
  const hari = new Date(besok.getTime() - besok.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  return [
    ['Studio Pagi', 'Desainer Grafis', 'Interview HR', hari + 'T10:00', 'Siapkan portofolio untuk wawancara.'],
    ['Kebun Kode', 'Frontend Developer', 'Sudah dilamar', '', 'Coba tombol Pesan HR untuk menulis tindak lanjut.'],
    ['Kertas Biru', 'Penulis Konten', 'Belum dilamar', '', 'Sesuaikan CV dengan lowongan ini.'],
  ].map(([perusahaan, posisi, tahap, jadwal, catatan], i) => ({id: String(i), perusahaan, posisi, tahap, jadwal, catatan, tanggal: ''}))
}

function bukaDB() {
  return new Promise((resolve, reject) => {
    const buka = indexedDB.open('lamarin-lite', 1)
    buka.onupgradeneeded = () => buka.result.createObjectStore('lamaran', { keyPath: 'id' })
    buka.onsuccess = () => resolve(buka.result)
    buka.onerror = () => reject(buka.error)
  })
}

// Baca ulang dalam transaksi yang sama agar perubahan pada lamaran lain di tab kedua tetap ada.
function transaksi(ubah) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('lamaran', ubah ? 'readwrite' : 'readonly')
    const tabel = tx.objectStore('lamaran')
    try {
      if (ubah) ubah(tabel)
    } catch (error) {
      tx.abort()
      reject(error)
      return
    }
    const semua = tabel.getAll()
    tx.oncomplete = () => resolve(semua.result)
    tx.onabort = () => reject(tx.error)
  })
}

async function simpan(item, hapus = false) {
  try {
    if (demo) {
      data = data.filter(x => x.id !== item.id)
      if (!hapus) data.push(item)
    } else {
      data = await transaksi(tabel => hapus ? tabel.delete(item.id) : tabel.put(item))
    }
    el('info').textContent = hapus ? 'Lamaran dihapus.' : demo ? 'Contoh diperbarui untuk sesi ini.' : 'Tersimpan di browser ini.'
    tampil()
    return true
  } catch {
    tampil()
    alert('Perubahan belum tersimpan. Periksa ruang dan izin penyimpanan browser.')
    return false
  }
}

function pilihan(select) {
  tahap.forEach(nama => select.add(new Option(nama, nama)))
}
pilihan(el('filter'))
pilihan(el('tahap'))
pilihan(el('item').content.querySelector('select'))

function edit(item) {
  editId = item?.id
  form.reset()
  el('judul-edit').textContent = item ? 'Edit lamaran' : 'Tambah lamaran'
  if (item) kolom.forEach(k => { el(k).value = item[k] })
  el('editor').showModal()
}
el('tambah').onclick = () => edit()
el('batal').onclick = () => el('editor').close()
form.onsubmit = async e => {
  e.preventDefault()
  const item = Object.fromEntries(kolom.map(k => [k, el(k).value.trim()]))
  if (!item.perusahaan || !item.posisi) return alert('Isi nama perusahaan dan posisi.')
  item.id = editId ?? crypto.randomUUID()
  const tombol = form.querySelector('button[type=submit]')
  tombol.disabled = true
  const ok = await simpan(item)
  tombol.disabled = false
  if (ok) {
    el('editor').close()
    el('filter').value = el('cari').value = ''
    mode(false)
  }
}

function pesan(item) {
  el('isi-pesan').value = 'Halo Tim Rekrutmen ' + item.perusahaan + ',\n\nSaya ingin menanyakan perkembangan lamaran saya untuk posisi ' + item.posisi + '. Apakah sudah ada informasi mengenai tahap berikutnya?\n\nTerima kasih atas waktunya.'
  el('salinan').textContent = 'Pesan ini tidak dikirim otomatis.'
  el('draf').showModal()
}
el('tutup').onclick = () => el('draf').close()
el('salin').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('isi-pesan').value)
    el('salinan').textContent = 'Pesan tersalin.'
  } catch {
    el('isi-pesan').select()
    el('salinan').textContent = 'Gunakan menu Salin di perangkatmu.'
  }
}

function kartu(item) {
  const blok = el('item').content.cloneNode(true)
  const cari = selector => blok.querySelector(selector)
  cari('.ikon').textContent = item.perusahaan.slice(0, 1).toUpperCase()
  cari('h3').textContent = item.posisi
  cari('.perusahaan').textContent = item.perusahaan
  cari('.catatan').textContent = item.catatan
  const pilih = cari('select')
  pilih.setAttribute('aria-label', 'Tahap ' + item.posisi + ' di ' + item.perusahaan)
  pilih.value = item.tahap
  pilih.onchange = () => simpan({...item, tahap: pilih.value})
  const tanggal = item.tanggal ? 'Dilamar ' + new Date(item.tanggal).toLocaleDateString('id-ID', {dateStyle:'medium',timeZone:'UTC'}) : ''
  const jadwal = item.jadwal ? 'Jadwal ' + new Date(item.jadwal).toLocaleString('id-ID', {dateStyle:'medium',timeStyle:'short'}) : ''
  cari('.waktu').textContent = [tanggal, jadwal].filter(Boolean).join(' · ')
  cari('.ubah').onclick = () => edit(item)
  cari('.pesan').onclick = () => pesan(item)
  cari('.hapus').onclick = () => {
    if (confirm('Hapus lamaran ' + item.posisi + ' di ' + item.perusahaan + '?')) simpan(item, true)
  }
  return blok
}

function tampil() {
  const hitung = daftar => data.filter(x => daftar.includes(x.tahap)).length
  const total = data.length - hitung(['Belum dilamar', 'Dilewati'])
  el('total').textContent = total
  el('aktif').textContent = total - hitung(['Diterima', 'Ditolak'])
  el('persen').textContent = (total ? Math.round(hitung(tahap.slice(tahap.indexOf('Dihubungi HR'), tahap.indexOf('Diterima') + 1)) / total * 100) : 0) + '%'
  el('diterima').textContent = hitung(['Diterima'])
  const kata = el('cari').value.toLowerCase().trim()
  const filter = el('filter').value
  const daftar = data.filter(x => (!agenda || x.jadwal) && (!filter || filter === x.tahap)
    && (x.perusahaan + ' ' + x.posisi).toLowerCase().includes(kata))
  if (agenda) daftar.sort((a,b) => a.jadwal.localeCompare(b.jadwal))
  else daftar.sort((a,b) => a.perusahaan.localeCompare(b.perusahaan, 'id'))
  el('kosong').textContent = daftar.length ? '' : kata || filter ? 'Tidak ada yang cocok. Coba ubah pencarian atau tahap.'
    : agenda ? 'Belum ada jadwal. Pilih Edit pada lamaran untuk menambahkan waktu tes atau wawancara.'
    : 'Mulai dengan tombol + Tambah lamaran di atas.'
  el('kartu').replaceChildren(...daftar.map(kartu))
}

function mode(jadwal) {
  agenda = jadwal
  el('agenda').setAttribute('aria-pressed', jadwal)
  el('daftar').setAttribute('aria-pressed', !jadwal)
  tampil()
}
el('agenda').onclick = () => mode(true)
el('daftar').onclick = () => mode(false)
el('cari').oninput = tampil
el('filter').onchange = tampil

function unduh(teks, tipe) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([teks], {type: tipe === 'json' ? 'application/json' : 'text/csv;charset=utf-8'}))
  a.download = 'lamarin-lite-' + new Date().toISOString().slice(0,10) + '.' + tipe
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
function sel(teks) {
  const aman = /^[\s]*[=+@-]/.test(teks) ? "'" + teks : teks
  return '"' + aman.replaceAll('"','""') + '"'
}
function pulihkan(item) {
  if (!item || !kolom.every(k => typeof item[k] === 'string' && item[k].length <= (el(k).maxLength > 0 ? el(k).maxLength : 16))
    || !item.posisi.trim() || !item.perusahaan.trim() || !tahap.includes(item.tahap)) throw Error()
  for (const k of ['tanggal','jadwal']) {
    const input = el(k).cloneNode()
    input.value = item[k]
    if (input.value !== item[k]) throw Error()
  }
  return {id: crypto.randomUUID(), ...Object.fromEntries(kolom.map(k => [k,item[k]]))}
}
function cadangan() {
  el('cadang').onclick = () => unduh(JSON.stringify({versi: 1, lamaran: data}, null, 2), 'json')
  el('csv').onclick = () => unduh('\ufeff' + [kolom.join(','), ...data.map(x => kolom.map(k => sel(x[k])).join(','))].join('\r\n'), 'csv')
  el('pulihkan').onclick = () => el('file').click()
  el('file').onchange = async e => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const isi = JSON.parse(await file.text())
      if (isi.versi !== 1 || !Array.isArray(isi.lamaran) || !isi.lamaran.length) throw Error()
      const baru = isi.lamaran.map(pulihkan)
      if (!confirm('Ganti seluruh data di browser ini dengan ' + baru.length + ' lamaran dari cadangan? Ekspor JSON dulu jika masih diperlukan.')) return
      data = await transaksi(tabel => {
        tabel.clear()
        baru.forEach(x => tabel.add(x))
      })
      el('filter').value = el('cari').value = ''
      mode(false)
      el('info').textContent = 'Cadangan dipulihkan.'
    } catch {
      alert('Tidak bisa memulihkan. Gunakan cadangan JSON Lamarin Lite yang valid dan berisi lamaran.')
    }
  }
}

async function mulai() {
  if (demo) {
    document.title = 'Demo interaktif Lamarin Lite'
    el('mode').textContent = 'Demo'
    el('demo').hidden = false
    data = contoh()
    el('reset').onclick = () => {
      if (!confirm('Kembalikan semua contoh awal?')) return
      data = contoh()
      el('filter').value = el('cari').value = el('info').textContent = ''
      mode(false)
    }
  } else {
    if (!window.isSecureContext) throw Error()
    db = await bukaDB()
    data = await transaksi()
    el('lokal').hidden = false
    cadangan()
    window.addEventListener('focus', async () => {
      try {
        data = await transaksi()
        tampil()
      } catch {
        el('info').textContent = 'Gagal membaca ulang. Periksa izin penyimpanan browser.'
      }
    })
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready)
        .then(() => { el('offline').textContent = 'Halaman Lite siap dibuka offline di browser ini.' })
        .catch(() => { el('offline').textContent = 'Mode offline belum tersedia.' })
    }
  }
  el('tambah').disabled = false
  tampil()
}
mulai().catch(() => { el('info').textContent = 'Penyimpanan tidak tersedia. Buka lewat HTTPS atau localhost dan izinkan penyimpanan browser.' })
