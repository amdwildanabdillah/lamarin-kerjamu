const formulir = document.querySelector('#alat-kerja')
const hasil = formulir.querySelector('.hasil')
const pesan = document.querySelector('#pesan')
const subjek = document.querySelector('#subjek')
const statusSalin = document.querySelector('#status')
const kirim = document.querySelector('#kirim')
const balas = document.querySelector('#balas')
const persen = document.querySelector('#persen')
const ringkas = document.querySelector('#ringkas')
const rumus = ringkas?.textContent
const tanggal = document.querySelector('#tanggal')

if (tanggal) {
  const kini = new Date()
  tanggal.max = new Date(kini.getTime() - kini.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function hitungRespons() {
  const total = kirim.valueAsNumber
  const respons = balas.valueAsNumber
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(respons) || respons > total) {
    balas.setCustomValidity('Periksa jumlah lamaran. Respons tidak boleh melebihi jumlah yang dikirim.')
    balas.reportValidity()
    return false
  }
  persen.textContent = Math.round(respons / total * 100) + '%'
  ringkas.textContent = respons + ' dari ' + total + ' lamaran mendapat respons.'
  return true
}

function buatDraf() {
  const nama = document.querySelector('#nama').value.trim()
  const posisi = document.querySelector('#posisi').value.trim()
  const perusahaan = document.querySelector('#perusahaan').value.trim()
  const pengalaman = document.querySelector('#pengalaman')?.value.trim()
  const salam = 'Halo Tim Rekrutmen ' + perusahaan + ','
  const tujuan = 'Saya ' + nama + ', ingin melamar posisi ' + posisi + ' di ' + perusahaan + '.'

  if (tanggal) {
    const kapan = tanggal.value ? ' pada ' + tanggal.valueAsDate.toLocaleDateString('id-ID', {
      dateStyle: 'long', timeZone: 'UTC',
    }) : ''
    const tahap = document.querySelector('#tahap').value === 'wawancara'
      ? 'mengikuti wawancara untuk posisi ' : 'mengirim lamaran untuk posisi '
    return [salam, 'Saya ' + nama + '. Saya ' + tahap + posisi + kapan + '. Apakah sudah ada kabar mengenai tahap selanjutnya?', 'Terima kasih atas waktunya.'].join('\n\n')
  }
  if (subjek) {
    subjek.value = 'Lamaran ' + posisi + ' - ' + nama
    return ['Yth. Tim Rekrutmen ' + perusahaan + ',', tujuan, pengalaman,
      'Saya siap berdiskusi lebih lanjut mengenai posisi ini. Terima kasih atas perhatian Bapak/Ibu.',
      'Salam,\n' + nama].filter(Boolean).join('\n\n')
  }
  return [salam, [tujuan, pengalaman].filter(Boolean).join(' '),
    'Bolehkah saya mengirimkan CV melalui WhatsApp ini? Terima kasih.'].join('\n\n')
}

function bersihkanHasil() {
  if (persen) {
    balas.setCustomValidity('')
    persen.textContent = '…'
    ringkas.textContent = rumus
  } else {
    statusSalin.textContent = ''
  }
}

formulir.addEventListener('reset', () => {
  formulir.querySelectorAll('input').forEach(input => input.setCustomValidity(''))
  bersihkanHasil()
})
formulir.addEventListener('input', event => {
  event.target.setCustomValidity('')
  bersihkanHasil()
  if (pesan?.value && !hasil.contains(event.target)) {
    statusSalin.textContent = 'Isian berubah. Pilih Buat draf untuk mengganti teks di atas.'
  }
})
formulir.addEventListener('submit', event => {
  event.preventDefault()
  bersihkanHasil()
  if (persen) {
    if (!hitungRespons()) return
  } else {
    for (const input of formulir.querySelectorAll('input[required]')) {
      if (!input.value.trim()) {
        input.setCustomValidity('Isi kolom ini terlebih dahulu.')
        input.reportValidity()
        return
      }
    }
    pesan.value = buatDraf()
  }
  hasil.focus()
})

for (const tombol of document.querySelectorAll('[data-salin]')) {
  tombol.addEventListener('click', async () => {
    const teks = document.getElementById(tombol.dataset.salin)
    if (!teks.value.trim()) {
      statusSalin.textContent = 'Buat draf atau tulis teks terlebih dahulu.'
      return
    }
    try {
      await navigator.clipboard.writeText(teks.value)
      statusSalin.textContent = 'Teks tersalin.'
    } catch {
      teks.focus()
      teks.select()
      statusSalin.textContent = 'Teks sudah dipilih. Gunakan menu Salin di perangkatmu.'
    }
  })
}
