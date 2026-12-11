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
  d.querySelectorAll('header.hero, #masalah, #mulai').forEach((el) => aktif.observe(el))
  tautan.forEach((_, id) => { const s = d.getElementById(id); if (s) aktif.observe(s) })
})()
