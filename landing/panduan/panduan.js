const langkah = [...document.querySelectorAll('[data-langkah]')]
const progres = document.querySelector('#progres')
const jumlah = document.querySelector('#jumlah')
const lokal = document.querySelector('#lokal')

function hitung() {
  progres.value = document.querySelectorAll('.centang input:checked').length
  jumlah.textContent = progres.value + ' dari ' + langkah.length
}

langkah.forEach((bagian, i) => {
  const label = document.createElement('label')
  label.className = 'centang'
  const kotak = document.createElement('input')
  kotak.type = 'checkbox'
  const kunci = 'lamarin:panduan:' + bagian.id
  function simpan(baca) {
    try {
      if (baca) kotak.checked = localStorage.getItem(kunci) === '1'
      else localStorage.setItem(kunci, kotak.checked ? '1' : '0')
    } catch {
      lokal.textContent = 'Centang hanya berlaku di halaman ini.'
    }
  }
  simpan(true)
  kotak.addEventListener('change', () => {
    simpan(false)
    hitung()
  })
  label.append(kotak, 'Langkah ' + (i + 1) + ' selesai')
  bagian.append(label)
})
progres.max = langkah.length
hitung()
document.querySelector('#kemajuan').hidden = false

if (navigator.clipboard?.writeText) {
  document.querySelectorAll('pre code').forEach(kode => {
    const tombol = document.createElement('button')
    tombol.className = 'salin'
    tombol.textContent = 'Salin'
    tombol.setAttribute('aria-live', 'polite')
    tombol.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(kode.textContent)
        tombol.textContent = 'Tersalin'
      } catch {
        tombol.textContent = 'Pilih teks dan salin manual'
      }
      setTimeout(() => { tombol.textContent = 'Salin' }, 2500)
    })
    kode.after(tombol)
  })
}

const tanya = document.querySelector('#tanya')
const umum = tanya.href
const bagian = [...document.querySelectorAll('.materi section')]
const daftar = document.querySelectorAll('.indeks a')
let aktif
function tandai() {
  const sekarang = bagian.findLast(el => el.getBoundingClientRect().top <= innerHeight * .4)
  if (aktif === sekarang) return
  aktif = sekarang
  daftar.forEach(a => {
    if (aktif && a.hash === '#' + aktif.id) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
  const url = new URL(umum)
  if (aktif) url.searchParams.set('text', 'Halo Vixel, aku butuh bantuan di bagian “' + aktif.querySelector('h2').textContent + '” pada panduan Lamarin.')
  tanya.href = url.href
}
function bukaIzin() {
  document.querySelector('#izin').open = true
}
document.querySelectorAll('a[href="#izin"]').forEach(tautan => tautan.addEventListener('click', bukaIzin))
if (location.hash === '#izin') bukaIzin()
window.addEventListener('hashchange', () => {
  if (location.hash === '#izin') bukaIzin()
})
window.addEventListener('scroll', tandai, { passive: true })
window.addEventListener('resize', tandai)
tandai()
