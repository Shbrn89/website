document.addEventListener('DOMContentLoaded', () => {
  initHeroName()
  initScrollEffects()
  initMobileMenu()
  initScrollSpy()
  initScrollReveal()
  initCountUp()
  initPipelineToggles()
  initModals()
  initSpotlight()
  initCardTilt()
  initPointerEffects()
  initHeroNetwork()
  initTyped()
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

  // Stagger: grid items fade up one after another, tags pop in quickly.
  const stagger = (selector, className) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add(className)
      el.style.setProperty('--i', String(index))
    })
  }
  stagger('.highlights-grid > .highlight', 'rv-item')
  stagger('.hairline-grid > div', 'rv-item')
  stagger('.contact-list > li', 'rv-item')
  document
    .querySelectorAll('.skill-tags, .education-tags')
    .forEach((group) => {
      group.querySelectorAll('.tag').forEach((tag, index) => {
        tag.classList.add('rv-tag')
        tag.style.setProperty('--i', String(index))
      })
    })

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
  // >= 900px: the pipeline diagram takes over the screenshot area (and the
  // written bullets stay visible next to it). Below that: the diagram swaps
  // places with the bullets inside the card body.
  const wide = window.matchMedia('(min-width: 900px)')
  const groups = []

  document.querySelectorAll('[data-view-toggle]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'))
    if (tabs.length < 2) return

    const [detailsTab, pipelineTab] = tabs
    const detailsPanel = document.getElementById(
      detailsTab.getAttribute('aria-controls'),
    )
    const pipelinePanel = document.getElementById(
      pipelineTab.getAttribute('aria-controls'),
    )
    if (!detailsPanel || !pipelinePanel) return

    const card = group.closest('[data-project]')
    const stage = card && card.querySelector('.project-card-image')
    const zoom = stage && stage.querySelector('.zoom-trigger')

    // Remember where the pipeline panel lives on small screens.
    const home = document.createComment('pipeline-home')
    pipelinePanel.before(home)

    let view = 'details'

    const replay = (panel) => {
      panel.classList.remove('is-entering')
      void panel.offsetWidth // restart the CSS animation
      panel.classList.add('is-entering')
      setTimeout(() => panel.classList.remove('is-entering'), 700)
    }

    const render = (animate) => {
      const isWide = wide.matches
      const showPipeline = view === 'pipeline'

      if (isWide && stage && pipelinePanel.parentElement !== stage) {
        stage.appendChild(pipelinePanel)
      } else if (!isWide && pipelinePanel.parentNode !== home.parentNode) {
        home.after(pipelinePanel)
      }

      tabs.forEach((tab) => {
        const on = tab === (showPipeline ? pipelineTab : detailsTab)
        tab.setAttribute('aria-selected', String(on))
        tab.tabIndex = on ? 0 : -1
      })

      const pipelineWasHidden = pipelinePanel.hidden
      const detailsWasHidden = detailsPanel.hidden

      pipelinePanel.hidden = !showPipeline
      detailsPanel.hidden = isWide ? false : showPipeline

      // The covered screenshot button must not stay keyboard-focusable.
      if (zoom) zoom.inert = isWide && showPipeline

      if (animate) {
        if (pipelineWasHidden && !pipelinePanel.hidden) replay(pipelinePanel)
        if (detailsWasHidden && !detailsPanel.hidden) replay(detailsPanel)
      }
    }

    const select = (tab, moveFocus) => {
      view = tab === pipelineTab ? 'pipeline' : 'details'
      render(true)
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

    groups.push(() => render(false))
    render(false)
  })

  wide.addEventListener('change', () => groups.forEach((fn) => fn()))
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

/* -------------------------------------------------------------------------- */
/*  10. MOTION                                                                */
/* -------------------------------------------------------------------------- */

const canHover = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

/* ---- Hero name: wrap each word so it can slide up out of a mask ---- */

function initHeroName() {
  const name = document.querySelector('.hero-name')
  if (!name || prefersReducedMotion()) return

  const text = name.textContent.trim()
  name.setAttribute('aria-label', text)
  name.textContent = ''

  text.split(/\s+/).forEach((word, index) => {
    if (index > 0) name.appendChild(document.createTextNode(' '))
    const outer = document.createElement('span')
    outer.className = 'word'
    outer.setAttribute('aria-hidden', 'true')
    const inner = document.createElement('span')
    inner.className = 'word-inner'
    inner.style.setProperty('--w', String(index))
    inner.textContent = word
    outer.appendChild(inner)
    name.appendChild(outer)
  })
}

/* ---- Count-up numbers in the highlights strip ---- */

function initCountUp() {
  const targets = document.querySelectorAll('[data-count-to]')
  if (targets.length === 0 || prefersReducedMotion()) return

  const format = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0)
    const suffix = el.dataset.suffix || ''
    return `${value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`
  }

  const run = (el) => {
    const end = Number(el.dataset.countTo)
    const duration = 1400
    const start = performance.now()

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      el.textContent = format(el, end * eased)
      if (t < 1) requestAnimationFrame(tick)
      else el.textContent = format(el, end)
    }
    requestAnimationFrame(tick)
  }

  // Start from zero only once the number is about to be seen.
  targets.forEach((el) => {
    el.textContent = format(el, 0)
  })

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target)
          obs.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.6 },
  )
  targets.forEach((el) => observer.observe(el))
}

/* ---- Typing line under the hero summary ---- */

function initTyped() {
  const el = document.getElementById('hero-typed-text')
  if (!el || prefersReducedMotion()) return

  const phrases = [
    'FAISS + BM25 retrieval',
    'U-Net segmentation masks',
    'Gradio demos + FastAPI',
    'cited answers in Indonesian',
  ]

  let phrase = 0
  let chars = 0
  let deleting = false

  const step = () => {
    if (document.hidden) {
      setTimeout(step, 600)
      return
    }

    const current = phrases[phrase]
    chars += deleting ? -1 : 1
    el.textContent = current.slice(0, chars)

    let delay = deleting ? 28 : 62

    if (!deleting && chars === current.length) {
      deleting = true
      delay = 1700
    } else if (deleting && chars === 0) {
      deleting = false
      phrase = (phrase + 1) % phrases.length
      delay = 350
    }
    setTimeout(step, delay)
  }

  // Start by erasing the static fallback text, then cycle.
  chars = phrases[0].length
  deleting = true
  setTimeout(step, 2200)
}

/* ---- Hero neural-network canvas (nodes drift, links react to the cursor) -- */

function initHeroNetwork() {
  const canvas = document.getElementById('hero-canvas')
  if (!canvas) return
  const hero = canvas.parentElement
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const reduced = prefersReducedMotion()
  const RGB = '201, 162, 75'
  const mouse = { x: 0, y: 0, active: false }
  let width = 0
  let height = 0
  let nodes = []
  let frame = 0
  let running = false

  const makeNode = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    r: Math.random() * 1.2 + 0.7,
  })

  const resize = () => {
    const rect = hero.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const target = Math.round(Math.min(80, Math.max(22, (width * height) / 15000)))
    while (nodes.length < target) nodes.push(makeNode())
    nodes.length = Math.min(nodes.length, target)
    nodes.forEach((n) => {
      n.x = Math.min(n.x, width)
      n.y = Math.min(n.y, height)
    })
    if (!running) draw()
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)

    const link = width < 640 ? 95 : 130
    const reach = 170

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        const dist = Math.hypot(dx, dy)
        if (dist < link) {
          ctx.strokeStyle = `rgba(${RGB}, ${(1 - dist / link) * 0.22})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      if (mouse.active) {
        const dx = a.x - mouse.x
        const dy = a.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < reach) {
          ctx.strokeStyle = `rgba(${RGB}, ${(1 - dist / reach) * 0.55})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }
      }

      ctx.fillStyle = `rgba(${RGB}, 0.55)`
      ctx.beginPath()
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const update = () => {
    for (const n of nodes) {
      if (mouse.active) {
        // gently pulled toward the cursor
        const dx = mouse.x - n.x
        const dy = mouse.y - n.y
        const dist = Math.hypot(dx, dy)
        if (dist < 220 && dist > 1) {
          n.vx += (dx / dist) * 0.004
          n.vy += (dy / dist) * 0.004
        }
      }
      n.vx *= 0.995
      n.vy *= 0.995
      n.x += n.vx
      n.y += n.vy

      if (n.x < -10) n.x = width + 10
      else if (n.x > width + 10) n.x = -10
      if (n.y < -10) n.y = height + 10
      else if (n.y > height + 10) n.y = -10
    }
  }

  const loop = () => {
    if (!running) return
    update()
    draw()
    frame = requestAnimationFrame(loop)
  }

  const start = () => {
    if (running || reduced) return
    running = true
    frame = requestAnimationFrame(loop)
  }

  const stop = () => {
    running = false
    cancelAnimationFrame(frame)
  }

  resize()
  window.addEventListener('resize', resize, { passive: true })

  if (reduced) return // a single static frame is drawn by resize()

  // Only animate while the hero is on screen and the tab is visible.
  new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? start() : stop()))
    },
    { threshold: 0 },
  ).observe(hero)

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    else if (hero.getBoundingClientRect().bottom > 0) start()
  })

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect()
    mouse.x = event.clientX - rect.left
    mouse.y = event.clientY - rect.top
    mouse.active = true
  })
  hero.addEventListener('pointerleave', () => {
    mouse.active = false
  })
}

/* ---- Cursor glow, portrait parallax, magnetic primary button ---- */

function initPointerEffects() {
  if (prefersReducedMotion() || !canHover()) return

  // Soft glow that eases after the cursor.
  const glow = document.getElementById('cursor-glow')
  if (glow) {
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0

    const move = () => {
      x += (tx - x) * 0.12
      y += (ty - y) * 0.12
      glow.style.transform = `translate(${x}px, ${y}px)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(move) : 0
    }

    window.addEventListener(
      'pointermove',
      (event) => {
        tx = event.clientX
        ty = event.clientY
        glow.classList.add('is-active')
        if (!raf) raf = requestAnimationFrame(move)
      },
      { passive: true },
    )
    document.documentElement.addEventListener('pointerleave', () => {
      glow.classList.remove('is-active')
    })
  }

  // Portrait parallax: --px / --py range from -1 to 1 across the hero.
  const hero = document.getElementById('top')
  if (hero) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect()
      const px = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      const py = ((event.clientY - rect.top) / rect.height - 0.5) * 2
      hero.style.setProperty('--px', px.toFixed(3))
      hero.style.setProperty('--py', py.toFixed(3))
    })
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--px', '0')
      hero.style.setProperty('--py', '0')
    })
  }

  // Magnetic pull on the main call-to-action button.
  document.querySelectorAll('.btn-primary').forEach((btn) => {
    btn.addEventListener('pointermove', (event) => {
      const rect = btn.getBoundingClientRect()
      const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width
      const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height
      btn.style.transform = `translate(${(dx * 8).toFixed(1)}px, ${(dy * 6).toFixed(1)}px)`
    })
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = ''
    })
  })
}

/* ---- Slight 3D tilt on the two smaller project cards ---- */

function initCardTilt() {
  if (prefersReducedMotion() || !canHover()) return

  document.querySelectorAll('.project-card').forEach((card) => {
    let raf = 0

    card.addEventListener('pointermove', (event) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const rect = card.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width - 0.5
        const py = (event.clientY - rect.top) / rect.height - 0.5
        card.style.setProperty('--ry', `${(px * 3).toFixed(2)}deg`)
        card.style.setProperty('--rx', `${(-py * 3).toFixed(2)}deg`)
      })
    })

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg')
      card.style.setProperty('--ry', '0deg')
    })
  })
}
