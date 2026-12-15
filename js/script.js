document.addEventListener('DOMContentLoaded', () => {
  initScrollEffects()
  initMobileMenu()
  initScrollSpy()
  initScrollReveal()
  initPipelineToggles()
  initModals()
  initSpotlight()
  initCopyEmail()
  setFooterYear()
})

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* -------------------------------------------------------------------------- */
/*  1. NAVBAR BACKGROUND + SCROLL PROGRESS                                    */
/* -------------------------------------------------------------------------- */

function initScrollEffects() {
  const navbar = document.getElementById('navbar')
  const bar = document.getElementById('scroll-progress')
  let ticking = false

  const update = () => {
    ticking = false
    const y = window.scrollY

    if (navbar) navbar.classList.toggle('is-scrolled', y > 8)

    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
      bar.style.transform = `scaleX(${progress})`
    }
  }

  const onScroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(update)
  }

  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
}

/* -------------------------------------------------------------------------- */
/*  2. MOBILE MENU TOGGLE                                                     */
/* -------------------------------------------------------------------------- */

function initMobileMenu() {
  const toggle = document.getElementById('navbar-toggle')
  const menu = document.getElementById('navbar-mobile-menu')
  const iconMenu = document.getElementById('icon-menu')
  const iconClose = document.getElementById('icon-close')
  if (!toggle || !menu) return

  const setOpen = (isOpen) => {
    menu.classList.toggle('is-open', isOpen)
    toggle.setAttribute('aria-expanded', String(isOpen))
    if (iconMenu) iconMenu.style.display = isOpen ? 'none' : ''
    if (iconClose) iconClose.style.display = isOpen ? '' : 'none'
  }

  toggle.addEventListener('click', () => {
    setOpen(!menu.classList.contains('is-open'))
  })

  // Close the mobile menu whenever a nav link inside it is clicked.
  menu.querySelectorAll('[data-nav-mobile]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false))
  })

  // Escape closes the menu and returns focus to the toggle button.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false)
      toggle.focus()
    }
  })

  // If the viewport grows to desktop width, make sure the mobile menu resets.
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false)
  })
}

/* -------------------------------------------------------------------------- */
/*  3. SCROLL-SPY — highlight the active section link                        */
/* -------------------------------------------------------------------------- */

function initScrollSpy() {
  const navLinks = document.querySelectorAll('[data-nav-link]')
  if (navLinks.length === 0) return

  // Map each section id -> the nav link(s) that point to it (desktop + mobile).
  const linksByHref = {}
  navLinks.forEach((link) => {
    const href = link.getAttribute('href')
    if (!linksByHref[href]) linksByHref[href] = []
    linksByHref[href].push(link)
  })

  const setActive = (href) => {
    navLinks.forEach((link) => link.classList.remove('is-active'))
    // If `href` doesn't match any nav link (e.g. the hero/"#top"), this just
    // clears the highlight everywhere — which is what we want at the top.
    ;(linksByHref[href] || []).forEach((link) => link.classList.add('is-active'))
  }

  // Track every section that has a nav link, PLUS the hero ("#top") itself,
  // so scrolling back to the top clears the previous highlight.
  const sectionsToTrack = [{ href: '#top', el: document.getElementById('top') }]
  Object.keys(linksByHref).forEach((href) => {
    sectionsToTrack.push({ href, el: document.querySelector(href) })
  })

  const hrefByElementId = {}
  const sections = []
  sectionsToTrack.forEach(({ href, el }) => {
    if (!el) return
    hrefByElementId[el.id] = href
    sections.push(el)
  })

  if (sections.length === 0) return

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(hrefByElementId[entry.target.id])
        }
      })
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
  )

  sections.forEach((section) => observer.observe(section))

  // Instant feedback on click.
  navLinks.forEach((link) => {
    link.addEventListener('click', () => setActive(link.getAttribute('href')))
  })

  // The logo or any "#top" link clears the highlight immediately.
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', () => setActive('#top'))
  })
}

/* -------------------------------------------------------------------------- */
/*  4. SCROLL-REVEAL — fade/slide sections in as they enter the viewport     */
/* -------------------------------------------------------------------------- */

function initScrollReveal() {
  // With "reduce motion" on, every section simply stays visible.
  if (prefersReducedMotion()) return

  // Every section under <main> except the hero (which has its own fade-in).
  const revealTargets = document.querySelectorAll('main > section:not(#top)')
  if (revealTargets.length === 0) return

  revealTargets.forEach((el) => el.classList.add('reveal'))

  // threshold 0 + a small bottom margin: reveals as soon as a section's top
  // edge enters the viewport, even for very tall sections on small phones
  // (a percentage threshold could never be reached on those).
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          obs.unobserve(entry.target)
        }
      })
    },
    { threshold: 0, rootMargin: '0px 0px -8% 0px' },
  )

  revealTargets.forEach((el) => observer.observe(el))
}

/* -------------------------------------------------------------------------- */
/*  5. PROJECT "DETAILS | PIPELINE" TOGGLE                                    */
/* -------------------------------------------------------------------------- */

function initPipelineToggles() {
  document.querySelectorAll('[data-view-toggle]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'))
    if (tabs.length === 0) return

    const select = (tab, moveFocus) => {
      tabs.forEach((t) => {
        const isOn = t === tab
        t.setAttribute('aria-selected', String(isOn))
        t.tabIndex = isOn ? 0 : -1

        const panel = document.getElementById(t.getAttribute('aria-controls'))
        if (!panel) return

        const wasHidden = panel.hidden
        panel.hidden = !isOn

        // Replay the small enter animation only on the panel being revealed.
        if (isOn && wasHidden) {
          panel.classList.remove('is-entering')
          // force reflow so the animation restarts
          void panel.offsetWidth
          panel.classList.add('is-entering')
          setTimeout(() => panel.classList.remove('is-entering'), 600)
        }
      })
      if (moveFocus) tab.focus()
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab, false))

      tab.addEventListener('keydown', (event) => {
        let next = null
        if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length]
        else if (event.key === 'ArrowLeft')
          next = tabs[(index - 1 + tabs.length) % tabs.length]
        else if (event.key === 'Home') next = tabs[0]
        else if (event.key === 'End') next = tabs[tabs.length - 1]

        if (next) {
          event.preventDefault()
          select(next, true)
        }
      })
    })
  })
}

/* -------------------------------------------------------------------------- */
/*  6. DEMO VIDEO MODAL + SCREENSHOT LIGHTBOX                                 */
/* -------------------------------------------------------------------------- */

/**
 * Turn a pasted URL into something the modal can render.
 *  - YouTube (watch?v=, youtu.be/, /embed/, /shorts/) -> responsive iframe
 *  - .mp4 / .webm                                    -> <video controls>
 *  - empty                                           -> "coming soon" state
 *  - anything else (http/https)                      -> link to open in a tab
 */
function parseVideoUrl(raw) {
  const value = (raw || '').trim()
  if (!value) return { type: 'empty' }

  let url
  try {
    url = new URL(value, window.location.href)
  } catch (error) {
    return { type: 'empty' }
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return { type: 'empty' }
  }

  const host = url.hostname.replace(/^www\./, '')
  let id = null

  if (host === 'youtu.be') {
    id = url.pathname.slice(1).split('/')[0]
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    if (url.pathname === '/watch') {
      id = url.searchParams.get('v')
    } else {
      const match = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)
      if (match) id = match[1]
    }
  }

  if (id && /^[\w-]{6,}$/.test(id)) {
    return {
      type: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    }
  }

  const fileMatch = url.pathname.match(/\.(mp4|webm)$/i)
  if (fileMatch) {
    return { type: 'file', src: url.href, ext: fileMatch[1].toLowerCase() }
  }

  return { type: 'link', url: url.href }
}

function initModals() {
  const videoModal = document.getElementById('video-modal')
  const videoTitle = document.getElementById('video-modal-title')
  const videoMedia = document.getElementById('video-modal-media')
  const lightbox = document.getElementById('lightbox')
  const lightboxImg = document.getElementById('lightbox-img')
  const lightboxCaption = document.getElementById('lightbox-caption')

  const openDialog = (dialog) => {
    document.documentElement.classList.add('modal-open')
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }

  const closeDialog = (dialog) => {
    if (typeof dialog.close === 'function') dialog.close()
    else {
      dialog.removeAttribute('open')
      dialog.dispatchEvent(new Event('close'))
    }
  }

  // Shared wiring: close button, backdrop click, cleanup. Escape is handled
  // natively by <dialog>; focus returns to the trigger button on close.
  const wireDialog = (dialog, onClose) => {
    if (!dialog) return

    dialog.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(dialog))
    })

    // Only close when the press AND the click both happened on the backdrop,
    // so dragging out of the panel (e.g. text selection) never closes it.
    let pressedOnBackdrop = false
    dialog.addEventListener('pointerdown', (event) => {
      pressedOnBackdrop = !event.target.closest('.modal-panel')
    })
    dialog.addEventListener('click', (event) => {
      if (pressedOnBackdrop && !event.target.closest('.modal-panel')) {
        closeDialog(dialog)
      }
      pressedOnBackdrop = false
    })

    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('modal-open')
      if (onClose) onClose()
    })
  }

  /* ---- Demo video ---- */
  const renderVideo = (video) => {
    videoMedia.replaceChildren()

    if (video.type === 'youtube') {
      const frame = document.createElement('iframe')
      frame.src = video.src
      frame.title = videoTitle.textContent
      frame.allow =
        'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      videoMedia.appendChild(frame)
      return
    }

    if (video.type === 'file') {
      const player = document.createElement('video')
      player.controls = true
      player.autoplay = true
      player.playsInline = true
      player.preload = 'metadata'
      const source = document.createElement('source')
      source.src = video.src
      source.type = `video/${video.ext}`
      player.appendChild(source)
      videoMedia.appendChild(player)
      return
    }

    const box = document.createElement('div')
    box.className = 'video-empty'

    if (video.type === 'link') {
      const text = document.createElement('p')
      text.textContent = "This video can't be embedded here."
      const link = document.createElement('a')
      link.href = video.url
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.textContent = 'Open video in a new tab'
      box.append(text, link)
    } else {
      const text = document.createElement('p')
      text.append('Demo video coming soon — add URL in ')
      const code = document.createElement('code')
      code.textContent = 'data-video-url'
      text.appendChild(code)
      box.appendChild(text)
    }

    videoMedia.appendChild(box)
  }

  if (videoModal && videoMedia) {
    wireDialog(videoModal, () => {
      // Remove the iframe / <video> so playback actually stops.
      videoMedia.replaceChildren()
    })

    document.querySelectorAll('[data-video-url]').forEach((button) => {
      button.addEventListener('click', () => {
        videoTitle.textContent = button.dataset.videoTitle || 'Demo Video'
        renderVideo(parseVideoUrl(button.dataset.videoUrl))
        openDialog(videoModal)
      })
    })
  }

  /* ---- Screenshot lightbox ---- */
  if (lightbox && lightboxImg) {
    wireDialog(lightbox, () => {
      lightboxImg.removeAttribute('src')
      lightboxImg.alt = ''
    })

    document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const img = trigger.querySelector('img')
        const src = img && (img.currentSrc || img.src)
        if (!src) return

        lightboxImg.src = src
        lightboxImg.alt = img.alt || ''
        lightboxCaption.textContent = trigger.dataset.caption || img.alt || ''
        openDialog(lightbox)
      })
    })
  }
}

/* -------------------------------------------------------------------------- */
/*  7. SPOTLIGHT — cursor-following glow on cards (hover-capable only)       */
/* -------------------------------------------------------------------------- */

function initSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  document.querySelectorAll('[data-spotlight]').forEach((el) => {
    let frame = 0

    el.addEventListener('pointermove', (event) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
        el.style.setProperty('--my', `${event.clientY - rect.top}px`)
      })
    })
  })
}

/* -------------------------------------------------------------------------- */
/*  8. ONE-CLICK EMAIL COPY + TOAST                                           */
/* -------------------------------------------------------------------------- */

let toastTimer = 0

function showToast(message) {
  const toast = document.getElementById('toast')
  if (!toast) return

  toast.textContent = message
  toast.classList.add('is-visible')

  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400)
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (error) {
    // fall through to the legacy approach below
  }

  // Fallback for older browsers / non-secure contexts (e.g. file://)
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()

  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch (error) {
    ok = false
  }
  area.remove()
  return ok
}

function initCopyEmail() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    const label = button.querySelector('.copy-btn-label')
    let resetTimer = 0

    button.addEventListener('click', async () => {
      const text = button.dataset.copy
      const ok = await copyToClipboard(text)

      if (ok) {
        showToast(`Copied ${text}`)
        button.classList.add('is-copied')
        if (label) label.textContent = 'Copied'

        clearTimeout(resetTimer)
        resetTimer = setTimeout(() => {
          button.classList.remove('is-copied')
          if (label) label.textContent = 'Copy'
        }, 2000)
      } else {
        showToast(`Couldn't copy automatically — ${text}`)
      }
    })
  })
}

/* -------------------------------------------------------------------------- */
/*  9. FOOTER YEAR                                                            */
/* -------------------------------------------------------------------------- */

function setFooterYear() {
  const el = document.getElementById('footer-copy')
  if (!el) return
  const year = new Date().getFullYear()
  el.textContent = `© ${year} Shobirin`
}
