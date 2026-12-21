(() => {
  const dock = document.createElement('div')
  dock.className = 'back-top'
  dock.innerHTML = `<button type="button" aria-label="Наверх" title="Наверх">
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12l7-7 7 7M12 5v14"/>
    </svg>
  </button>`
  document.body.append(dock)
  const button = dock.querySelector('button')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const banner = document.getElementById('cookie-banner')
  const actions = document.querySelectorAll('main a:is(.btn, .cost-link, .outline)')
  const content = document.querySelectorAll('main :is(a, button, input, select, textarea, table, .contact-actions, p, li, h2, h3, h4, .compare, .contact-link)')
  let scheduled = false

  function update() {
    scheduled = false
    const visible = window.scrollY > 80
    dock.classList.toggle('is-visible', visible)
    if (!visible) return

    const box = dock.getBoundingClientRect()
    let bottom = box.bottom
    if (banner && !banner.hidden) {
      const rect = banner.getBoundingClientRect()
      if (rect.right > box.left - 6) bottom = Math.min(bottom, rect.top - 10)
    }

    // On narrow screens, fit into the right gutter beside fields and tables.
    // Single full-width actions can instead sit just below the button.
    const intersects = rect => rect.right > box.left - 4 &&
      rect.bottom > bottom - box.height - 4 && rect.top < bottom + 4
    let edge = 0
    if (innerWidth < 1200) {
      for (const action of actions) {
        const rect = action.getBoundingClientRect()
        if (intersects(rect) && rect.width > 0.75 * innerWidth && rect.height < 80) {
          bottom = rect.top - 8
          break
        }
      }
      for (const el of content) {
        for (const rect of el.getClientRects()) {
          if (intersects(rect)) edge = Math.max(edge, rect.right)
        }
      }
    }
    const gap = document.documentElement.clientWidth - edge
    dock.classList.toggle('compact', edge > 0)
    dock.style.setProperty('--space', Math.max(16, Math.min(40, gap - 1)) + 'px')
    dock.style.setProperty('--lift', Math.min(0, Math.max(box.height + 8, bottom) - box.bottom) + 'px')
  }

  function schedule() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(update)
  }

  button.addEventListener('click', () => {
    document.querySelector('header a')?.focus({ preventScroll: true })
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
