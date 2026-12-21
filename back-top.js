(() => {
  const link = document.querySelector('a.back-top')
  if (!link) return

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function updateVisibility() {
    link.classList.toggle('is-hidden', window.scrollY <= 60)
  }

  link.addEventListener('click', event => {
    event.preventDefault()
    document.getElementById('top').focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
  })

  window.addEventListener('scroll', updateVisibility, { passive: true })
  window.addEventListener('pageshow', updateVisibility)
  updateVisibility()
})()
