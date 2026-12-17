const form = document.querySelector('form')
const { jenis, nama, tanggal, hari, jam, durasi } = form.elements
const hasil = document.querySelector('#hasil')
const unduh = document.querySelector('#unduh')

function ubah() {
  const followUp = jenis.selectedIndex === 0
  document.querySelector('#jeda').hidden = hari.disabled = !followUp
  document.querySelector('#label').textContent = followUp ? 'Tanggal melamar' : 'Tanggal kegiatan'
  if (unduh.hasAttribute('href')) URL.revokeObjectURL(unduh.href)
  unduh.removeAttribute('href')
  unduh.hidden = true
  nama.setCustomValidity('')
  hasil.textContent = 'Pilih Buat jadwal untuk melihat tanggal dan jam.'
}

function utc(date) {
  return date.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'
}

// Batasi panjang baris kalender berdasarkan byte UTF-8 tanpa memotong karakter.
function lipat(teks) {
  const encoder = new TextEncoder()
  let baris = ''
  let panjang = 0
  for (const huruf of teks) {
    const ukuran = encoder.encode(huruf).length
    if (panjang + ukuran > 75) {
      baris += '\r\n '
      panjang = 1
    }
    baris += huruf
    panjang += ukuran
  }
  return baris
}
form.oninput = ubah
form.onsubmit = event => {
  event.preventDefault()
  ubah()
  if (!nama.value.trim()) {
    nama.setCustomValidity('Isi perusahaan atau posisi.')
    nama.reportValidity()
    return
  }
  const mulai = new Date(tanggal.value + 'T' + jam.value)
  if (!hari.disabled) mulai.setDate(mulai.getDate() + hari.valueAsNumber)
  const akhir = new Date(mulai.getTime() + durasi.valueAsNumber * 60000)
  const judul = jenis.value + ' · ' + nama.value.trim()
  const kalender = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lamarin//Agenda//ID', 'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@lamarin', 'DTSTAMP:' + utc(new Date()),
    'DTSTART:' + utc(mulai), 'DTEND:' + utc(akhir),
    lipat('SUMMARY:' + judul.replace(/[\\;,]/g, '\\$&')),
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
  hasil.textContent = judul + ' · ' + mulai.toLocaleString('id-ID', {dateStyle:'full', timeStyle:'long'}) + ' · ' + durasi.value + ' menit'
  unduh.href = URL.createObjectURL(new Blob([kalender], {type:'text/calendar;charset=utf-8'}))
  unduh.hidden = false
  document.querySelector('.hasil').focus()
}
