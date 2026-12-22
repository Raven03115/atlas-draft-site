(() => {
  const html = document.documentElement

  // 1. Bilingual switcher (Traditional Chinese / English)
  const storedLang = (() => {
    try { return localStorage.getItem('atlas-draft-lang') } catch { return null }
  })()
  const initialLang = storedLang === 'en' ? 'en' : 'zh'
  const setLang = (lang) => {
    html.setAttribute('data-lang', lang)
    html.setAttribute('lang', lang === 'en' ? 'en' : 'zh-Hant-TW')
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const active = btn.dataset.setLang === lang
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    try { localStorage.setItem('atlas-draft-lang', lang) } catch {}
  }
  setLang(initialLang)
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang === 'en' ? 'en' : 'zh'))
  })

  // 2. Sticky header elevation on scroll
  const header = document.querySelector('.site-header')
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 14)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  // 3. Scroll reveal observer + animated metric counters
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const reveals = document.querySelectorAll('.reveal')
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'))
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        io.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })
    reveals.forEach(el => io.observe(el))
  }

  const animateCounter = (el) => {
    const target = Number(el.dataset.count)
    if (!Number.isFinite(target)) return
    const suffix = el.dataset.suffix || ''
    if (reducedMotion) {
      el.innerHTML = `${target}${suffix ? `<span class="unit">${suffix}</span>` : ''}`
      return
    }
    const start = performance.now()
    const duration = 950
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 4)
      const val = Math.round(eased * target)
      el.innerHTML = `${val}${suffix ? `<span class="unit">${suffix}</span>` : ''}`
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  const counters = document.querySelectorAll('[data-count]')
  if (counters.length > 0) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      counters.forEach(animateCounter)
    } else {
      const counterIo = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          animateCounter(entry.target)
          counterIo.unobserve(entry.target)
        })
      }, { threshold: 0.4 })
      counters.forEach(el => counterIo.observe(el))
    }
  }

  // 4. Mouse-tracking specular spotlight on Bento cards
  document.querySelectorAll('.bento-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`)
      card.style.setProperty('--my', `${e.clientY - rect.top}px`)
    })
  })

  // 5. Interactive Hero App Stage Switcher
  const stageTabs = document.querySelectorAll('.stage-tab')
  const stageSlides = document.querySelectorAll('.stage-slide')
  const captionTitleZh = document.getElementById('stage-cap-title-zh')
  const captionBodyZh = document.getElementById('stage-cap-body-zh')
  const captionTitleEn = document.getElementById('stage-cap-title-en')
  const captionBodyEn = document.getElementById('stage-cap-body-en')
  const windowTitle = document.getElementById('stage-window-title')
  let activeStageIdx = 0

  const activateStage = (index) => {
    activeStageIdx = index
    stageTabs.forEach((tab, i) => {
      const active = i === index
      tab.classList.toggle('is-active', active)
      tab.setAttribute('aria-selected', String(active))
    })
    stageSlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index)
    })
    const activeTab = stageTabs[index]
    if (!activeTab) return
    if (captionTitleZh) captionTitleZh.textContent = activeTab.dataset.titleZh || ''
    if (captionBodyZh) captionBodyZh.textContent = activeTab.dataset.descZh || ''
    if (captionTitleEn) captionTitleEn.textContent = activeTab.dataset.titleEn || ''
    if (captionBodyEn) captionBodyEn.textContent = activeTab.dataset.descEn || ''
    if (windowTitle) windowTitle.textContent = activeTab.dataset.winTitle || 'Atlas Draft V0.8.2'
  }

  stageTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateStage(i))
  })

  // 6. Frosted Lightbox for Full-Res Screenshot Inspection
  const lightbox = document.getElementById('lightbox')
  const lightboxImg = document.getElementById('lightbox-img')
  const lightboxTitle = document.getElementById('lightbox-title')
  const lightboxClose = document.getElementById('lightbox-close')

  const openLightbox = (src, title) => {
    if (!lightbox || !lightboxImg) return
    lightboxImg.src = src
    lightboxImg.alt = title || 'Atlas Draft Screenshot'
    if (lightboxTitle) lightboxTitle.textContent = title || 'Atlas Draft'
    lightbox.classList.add('is-open')
    lightbox.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
  }

  const closeLightbox = () => {
    if (!lightbox) return
    lightbox.classList.remove('is-open')
    lightbox.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
  }

  const stageViewport = document.getElementById('stage-viewport')
  const openActiveStage = () => {
    const activeSlide = stageSlides[activeStageIdx]
    const img = activeSlide && activeSlide.querySelector('img')
    const tab = stageTabs[activeStageIdx]
    const isEn = html.getAttribute('data-lang') === 'en'
    const label = tab ? (isEn ? tab.dataset.titleEn : tab.dataset.titleZh) : 'Atlas Draft'
    if (img) openLightbox(img.src, label)
  }

  if (stageViewport) stageViewport.addEventListener('click', openActiveStage)
  const stageZoomBtn = document.getElementById('stage-zoom-btn')
  if (stageZoomBtn) stageZoomBtn.addEventListener('click', openActiveStage)

  document.querySelectorAll('[data-lightbox-src]').forEach(el => {
    el.addEventListener('click', () => {
      const isEn = html.getAttribute('data-lang') === 'en'
      const title = isEn ? (el.dataset.lightboxEn || el.dataset.lightboxTitle) : el.dataset.lightboxTitle
      openLightbox(el.dataset.lightboxSrc, title)
    })
  })

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox)
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox()
    })
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) closeLightbox()
  })

  // 7. Direct .exe download resolution (points straight to latest binary asset when published; falls back safely instead of 404)
  const dlLinks = document.querySelectorAll('[data-download-link]')
  if (dlLinks.length > 0) {
    const fallbackUrl = 'https://github.com/Raven03115/atlas-draft-site/releases'
    dlLinks.forEach(a => { a.href = fallbackUrl })
    fetch('https://api.github.com/repos/Raven03115/atlas-draft-site/releases/latest')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const exe = data && Array.isArray(data.assets)
          ? data.assets.find(x => typeof x.browser_download_url === 'string' && x.name.toLowerCase().endsWith('.exe'))
          : null
        if (exe) {
          dlLinks.forEach(a => {
            a.href = exe.browser_download_url
            a.setAttribute('download', exe.name)
          })
        }
      })
      .catch(() => {})
  }
})()
