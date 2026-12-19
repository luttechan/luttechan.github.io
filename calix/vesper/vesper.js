(() => {
  const film = document.querySelector('#film')
  const still = document.querySelector('#still')
  const player = film.querySelector('video')
  const hasNarrowFrame = matchMedia('(max-aspect-ratio:4/5)')
  function chooseFilm() {
    // Keep the chosen ratio until this screening ends, even when rotating the device.
    const portrait = hasNarrowFrame.matches
    const name = film.querySelector(portrait ? 'source[media]' : 'source:not([media])').getAttribute('src')
    film.classList.toggle('is-portrait', portrait)
    player.poster = portrait ? 'poster-tall.webp' : 'poster-wide.webp'
    const save = film.querySelector('a[download]')
    save.href = name
    save.textContent = portrait ? '세로 영상 저장' : '가로 영상 저장'
    if (player.getAttribute('src') !== name) player.src = name
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-view]')
    if (button) still.classList.toggle('is-art', button.classList.contains('art-link'))
    if (!event.target.closest('[data-film]') || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
    chooseFilm()
  }, true)
  // Request screenshots on intent, leaving hidden tabs alone on metered networks.
  function warmPanel(tab) {
    const id = tab.getAttribute('aria-controls')
    if (!id) return
    const pane = document.getElementById(id)
    pane?.querySelectorAll('img').forEach(img => {
      if (!img.complete) img.loading = 'eager'
    })
  }
  for (const tab of document.querySelectorAll('.demo-tabs [role=tab]')) {
    tab.addEventListener('focus', () => warmPanel(tab))
    tab.addEventListener('pointerenter', () => warmPanel(tab))
    tab.addEventListener('click', () => warmPanel(tab))
  }
  const start = film.querySelector('[data-film-start]')
  // A link from the home page can open the dialog without granting autoplay.
  function retryIfPaused() {
    if (film.open && player.paused && !player.ended && !player.error && player.currentTime < .1) start.hidden = false
  }
  start.addEventListener('click', () => {
    player.play().then(() => player.focus({preventScroll:true})).catch(retryIfPaused)
  })
  player.addEventListener('play', () => { start.hidden = true })
  player.addEventListener('error', () => { start.hidden = true })
  film.addEventListener('close', () => {
    start.hidden = true
    if (location.hash === '#spot') history.replaceState(history.state, '', location.pathname + location.search)
  })
  function cueFilm() {
    if (location.hash !== '#spot' || film.open || typeof film.showModal !== 'function') return
    document.querySelector('.sky-actions [data-film]').click()
    requestAnimationFrame(retryIfPaused)
  }
  addEventListener('hashchange', cueFilm)
  cueFilm()
})()
