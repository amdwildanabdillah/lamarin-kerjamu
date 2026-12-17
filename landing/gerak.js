// Gerak landing Lamarin: bagian muncul sekali saat terlihat, dan penanda bagian aktif di navbar. Tanpa dependensi.
// Tanpa IntersectionObserver atau dengan "kurangi gerak", kelas .js tidak dipasang sehingga semuanya langsung tampil.
(() => {
  const d = document
  const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!('IntersectionObserver' in window)) return

  if (!kurangiGerak) {
    d.documentElement.classList.add('js')
    d.querySelectorAll('[data-susun]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)))
    const muncul = new IntersectionObserver(
      (hasil) => {
        for (const e of hasil) {
          if (!e.isIntersecting) continue
          e.target.classList.add('tampil')
          muncul.unobserve(e.target)
          setTimeout(() => e.target.classList.add('selesai'), 1500)
        }
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.08 },
    )
    d.querySelectorAll('.muncul').forEach((el) => muncul.observe(el))
  }

  const tautan = new Map([...d.querySelectorAll('.nav-tautan a')].map((a) => [a.getAttribute('href').slice(1), a]))
  // Bagian di luar menu (hero, masalah, ajakan akhir) menghapus penanda, supaya tidak ada tautan yang tertinggal menyala.
  const aktif = new IntersectionObserver(
    (hasil) => {
      for (const e of hasil) {
        if (e.isIntersecting) tautan.forEach((a, id) => (id === e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  d.querySelectorAll('header.hero, #masalah, #cerita, #mulai').forEach((el) => aktif.observe(el))
  tautan.forEach((_, id) => { const s = d.getElementById(id); if (s) aktif.observe(s) })
})()

const simulasi = document.querySelector('#simulasi')
const coba = simulasi.querySelector('button')
const kolom = [...simulasi.querySelectorAll('dd')]
const contoh = kolom.map(el => el.textContent)
kolom.forEach(el => { el.textContent = '…' })
coba.hidden = false
coba.addEventListener('click', () => {
  const jeda = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240
  coba.disabled = true
  simulasi.querySelector('small').textContent = 'Mengisi contoh…'
  kolom.forEach((el, i) => {
    el.textContent = '…'
    setTimeout(() => {
      el.textContent = contoh[i]
      if (i === kolom.length - 1) {
        coba.disabled = false
        coba.textContent = 'Ulangi simulasi'
        simulasi.querySelector('small').textContent = 'Empat kolom terisi. Di aplikasi, cek hasilnya sebelum menyimpan.'
      }
    }, jeda * (i + 1))
  })
})

const usul = document.querySelector('#usul')
const ide = document.querySelector('#ide')
usul.hidden = false
ide.addEventListener('input', () => ide.setCustomValidity(''))
usul.addEventListener('submit', event => {
  event.preventDefault()
  if (!ide.value.trim()) {
    ide.setCustomValidity('Ceritakan dulu apa yang kamu alami.')
    ide.reportValidity()
    return
  }
  const tujuan = new URL('https://wa.me/6282232053253')
  tujuan.searchParams.set('text', 'Halo Wildan, ini masukanku untuk Lamarin.\n' +
    document.querySelector('#jenis').value + '\n\n' + ide.value.trim())
  window.open(tujuan.href, '_blank', 'noopener,noreferrer')
})

const kuis = document.querySelector('#kuis')
const rekomendasi = document.querySelector('#rekomendasi')
document.querySelector('#pilih').hidden = false
kuis.onchange = () => rekomendasi.replaceChildren()
kuis.onsubmit = event => {
  event.preventDefault()
  const { perangkat, butuh, terbiasa } = kuis.elements
  const khusus = butuh.selectedIndex === 4
  const lite = butuh.selectedIndex === 0
  const sendiri = perangkat.selectedIndex > 0 && terbiasa.selectedIndex === 1
  const saran = document.createElement('p')
  const aksi = document.createElement('a')
  if (lite) {
    saran.textContent = 'Lite cocok untuk catatan lokal. Tidak perlu akun atau pengaturan server. Buat cadangan di browser yang kamu pakai.'
    aksi.href = 'lite/'
    aksi.textContent = 'Mulai pakai Lite'
  } else if (!khusus && sendiri) {
    saran.textContent = 'Pilih versi lengkap. Gunakan komputer untuk menyiapkan akun dan ikuti panduan dari langkah pertama.'
    aksi.href = 'panduan/#akun'
    aksi.textContent = 'Buka panduan gratis'
  } else {
    saran.textContent = khusus ? 'Diskusikan fitur dan biayanya dulu dengan Vixel Creative.' : 'Pilih versi lengkap. Vixel Creative bisa mendampingi pemasangan di akunmu dengan biaya seikhlasnya.'
    const kontak = new URL('https://wa.me/6282232053253')
    kontak.searchParams.set('text', 'Halo Vixel, aku ingin ' + (khusus ? 'diskusi kustomisasi' : 'dibantu memasang Lamarin') +
      '.\nPerangkat: ' + perangkat.value + '\nKebutuhan: ' + butuh.value + '\nGitHub: ' + terbiasa.value)
    aksi.href = kontak.href
    aksi.textContent = 'Buka draf WhatsApp'
  }
  rekomendasi.replaceChildren(saran, aksi)
}
