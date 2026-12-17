const kuis = document.querySelector('#kuis')
const rekomendasi = document.querySelector('#rekomendasi')
const pilih = document.querySelector('#pilih')
pilih.hidden = false
function bukaKuis() {
  if (location.hash === '#pilih') pilih.open = true
}
bukaKuis()
window.addEventListener('hashchange', bukaKuis)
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
    aksi.href = '../lite/'
    aksi.textContent = 'Mulai pakai Lite'
  } else if (!khusus && sendiri) {
    saran.textContent = 'Pilih versi lengkap. Gunakan komputer untuk menyiapkan akun dan ikuti panduan dari langkah pertama.'
    aksi.href = '../panduan/#akun'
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
