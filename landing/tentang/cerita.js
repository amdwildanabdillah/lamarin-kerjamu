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
