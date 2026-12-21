(() => {
  const link = document.querySelector('a.back-top')
  if (!link) return

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const banner = document.getElementById('cookie-banner')
  const actions = document.querySelectorAll('main a, main button, main .contact-actions')
  let scheduled = false

  function update() {
    scheduled = false
    const hidden = window.scrollY <= 60
    link.classList.toggle('is-hidden', hidden)
    if (hidden) return

    // Reserve the same tap target at every scroll position.
    const box = link.getBoundingClientRect()
    const base = link.offsetTop + link.offsetHeight + (parseFloat(link.style.getPropertyValue('--lift')) || 0)
    let bottom = base
    if (banner && !banner.hidden) {
      const rect = banner.getBoundingClientRect()
      if (rect.right > box.left - 6) bottom = Math.min(bottom, rect.top - 10)
    }
    const nearby = []
    for (const el of actions) {
      for (const rect of el.getClientRects()) {
        if (rect.right > box.left - 3 && rect.top < bottom + 4 && rect.bottom > 0) nearby.push(rect)
      }
    }
    nearby.sort((a, b) => b.top - a.top)
    for (const rect of nearby) {
      if (rect.bottom < bottom - box.height - 4) break
      if (rect.top < bottom + 4) bottom = rect.top - 6
    }
    link.style.setProperty('--lift', Math.max(0, base - Math.max(bottom, box.height + 8)) + 'px')
  }

  function schedule() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(update)
  }

  link.addEventListener('click', event => {
    event.preventDefault()
    document.getElementById('top').focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
  })
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  window.addEventListener('pageshow', schedule)
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    if (banner) resize.observe(banner)
  }
  update()
})()
