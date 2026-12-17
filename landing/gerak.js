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

const saklar = document.querySelector('.saklar')
const demo = document.querySelector('#demo')
const keterangan = document.querySelector('#keterangan')
saklar.hidden = false
const tombol = saklar.querySelectorAll('button')
tombol.forEach(pilihan => {
  pilihan.onclick = () => {
    tombol.forEach(item => {
      item.setAttribute('aria-pressed', String(item === pilihan))
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== pilihan
    })
    const full = pilihan.getAttribute('aria-controls') === 'contoh-full'
    demo.href = full ? 'https://demo-lamarin.vixelcreative.codes' : 'lite/?demo=1'
    demo.querySelector('span').textContent = full ? 'Lihat demo Full' : 'Coba demo Lite'
    keterangan.textContent = full ? 'Demo Full · Hanya baca' : 'Ilustrasi demo Lite · Data fiktif'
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
