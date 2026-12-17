const buka = document.querySelector('#buka-menu')
const menu = document.querySelector('#menu')
buka.hidden = false
function aturMenu(terbuka) {
  menu.classList.toggle('terbuka', terbuka)
  buka.setAttribute('aria-expanded', String(terbuka))
}
buka.onclick = () => {
  const terbuka = !menu.classList.contains('terbuka')
  aturMenu(terbuka)
  if (terbuka) menu.querySelector('a').focus({ preventScroll: true })
}
document.addEventListener('click', event => {
  if (!buka.contains(event.target)) aturMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('terbuka')) {
    aturMenu(false)
    buka.focus()
  }
})
document.querySelector('.nav').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) aturMenu(false)
})

// Kontrol yang menerima fokus keyboard harus langsung terlihat.
document.querySelector('.hero').addEventListener('focusin', event => {
  const bagian = event.target.closest('.hero-teks > *, .saklar')
  bagian?.getAnimations().forEach(animasi => animasi.finish())
})

const saklar = document.querySelector('.saklar')
const demo = document.querySelector('#demo')
const mulaiVersi = document.querySelector('#mulai-versi')
const keterangan = document.querySelector('#keterangan')
saklar.hidden = false
const tombol = saklar.querySelectorAll('button')
tombol.forEach(pilihan => {
  pilihan.onclick = () => {
    // Jangan ulangi animasi pembuka saat kembali dari Lite ke Full.
    document.querySelector('.panggung').classList.add('dipilih')
    tombol.forEach(item => {
      item.setAttribute('aria-pressed', String(item === pilihan))
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== pilihan
    })
    const full = pilihan.getAttribute('aria-controls') === 'contoh-full'
    demo.href = full ? 'https://demo-lamarin.vixelcreative.codes' : 'lite/?demo=1'
    demo.querySelector('span').textContent = full ? 'Coba demo' : 'Coba demo Lite'
    mulaiVersi.href = full ? 'panduan/' : 'lite/'
    mulaiVersi.textContent = full ? 'Pasang sendiri gratis' : 'Pakai Lite gratis'
    keterangan.textContent = full ? 'Demo tanpa daftar. Datanya fiktif dan hanya bisa dilihat.' : 'Demo Lite memakai data contoh. Muat ulang untuk mengulang.'
  }
})

const galeri = document.querySelector('.galeri')
const kendali = document.querySelector('.kendali')
const [kiri, kanan] = kendali.querySelectorAll('button')
function perbarui() {
  const batas = galeri.scrollWidth - galeri.clientWidth
  kendali.hidden = batas < 2
  kiri.disabled = galeri.scrollLeft < 1
  kanan.disabled = galeri.scrollLeft >= batas - 1
  const awal = galeri.getBoundingClientRect().left
  const terlihat = [...galeri.children].filter(item => {
    const r = item.getBoundingClientRect()
    return r.left + r.width / 2 >= awal && r.left + r.width / 2 <= awal + galeri.clientWidth
  })
  const gambar = [...galeri.children]
  const nomor = terlihat.map(item => gambar.indexOf(item) + 1)
  const teks = nomor.length ? nomor.join('–') + ' dari ' + gambar.length : ''
  const status = kendali.querySelector('span')
  if (status.textContent !== teks) status.textContent = teks
}
function geser(arah) {
  galeri.scrollBy({ left: arah * (galeri.children[1].offsetLeft - galeri.children[0].offsetLeft) })
}
kiri.onclick = () => geser(-1)
kanan.onclick = () => geser(1)
galeri.addEventListener('scroll', perbarui)
window.addEventListener('resize', perbarui)
perbarui()

// Konten tetap terlihat sebelum skrip siap dan saat browser tidak mendukung observer.
if ('IntersectionObserver' in window) {
  const tautan = menu.querySelectorAll('a[href^="#"]')
  const bagianMenu = [...tautan].map(link => document.querySelector(link.hash))
  function tandaiBagian() {
    const tengah = innerHeight / 2
    bagianMenu.forEach((bagian, i) => {
      const { top, bottom } = bagian.getBoundingClientRect()
      if (top <= tengah && bottom > tengah) tautan[i].setAttribute('aria-current', 'true')
      else tautan[i].removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', tandaiBagian, { passive: true })
  window.addEventListener('resize', tandaiBagian)
  tandaiBagian()

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const tampil = new IntersectionObserver(entri => {
      let urutan = 0
      for (const { target, isIntersecting } of entri) {
        if (!isIntersecting) continue
        tampil.unobserve(target)
        target.classList.remove('menunggu')
        if (target.matches(':focus-within')) continue
        target.style.setProperty('--jeda', Math.min(urutan++, 3) * 90 + 'ms')
        target.classList.add('muncul')
        const selesai = () => {
          target.classList.remove('muncul')
          target.style.removeProperty('--jeda')
        }
        target.getAnimations().find(a => a.animationName === 'buka-bagian')
          ?.finished.then(selesai, selesai)
      }
    }, { rootMargin: '0px 0px -12px 0px', threshold: .08 })

    document.querySelectorAll(`
      #bandingkan > h2, .pilihan article, .banding, #fitur .label, #judul-fitur,
      .fitur li, #fitur .pengantar, #tampilan .label, #judul-tampilan,
      #tampilan .pengantar, .galeri li, .pindah,
      #alat h2, #alat .pengantar, .alat-grid a, #bantuan .dua > div,
      #cerita > *, .faq-kepala > *, .faq details, .ajakan,
      .kaki-grid > div, .kaki-bawah, .kaki-besar
    `).forEach(el => {
      el.classList.add('menunggu')
      tampil.observe(el)
    })
  }
}
