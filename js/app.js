document.addEventListener('DOMContentLoaded', () => {
  const images = [
    'assets/bottle-main-1.jpg',
    'assets/thumb-1.jpg',
    'assets/thumb-2.jpg',
    'assets/thumb-3.jpg',
    'assets/thumb-4.jpg',
    'assets/thumb-5.jpg',
    'assets/thumb-6.jpg',
    'assets/thumb-7.jpg',
    'assets/thumb-8.jpg',
  ]

  // lazy load images with data-src
  const lazyImgs = document.querySelectorAll('img[data-src]')
  const imgObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const img = e.target
          img.src = img.dataset.src
          img.removeAttribute('data-src')
          imgObs.unobserve(img)
        }
      })
    },
    { rootMargin: '200px' }
  )
  lazyImgs.forEach((i) => imgObs.observe(i))
  // gallery
  const mainImg = document.getElementById('mainImg')
  const prev = document.getElementById('prev')
  const next = document.getElementById('next')
  const dotsWrap = document.getElementById('dots')
  const thumbs = document.getElementById('thumbs')
  let idx = 0
  function renderDots() {
    dotsWrap.innerHTML = ''
    for (let i = 0; i < images.length; i++) {
      const b = document.createElement('button')
      if (i === idx) b.classList.add('active')
      b.addEventListener('click', () => setIndex(i))
      dotsWrap.appendChild(b)
    }
  }
  function setIndex(i) {
    idx = (i + images.length) % images.length
    mainImg.src = images[idx]
    // update dots
    ;[...dotsWrap.children].forEach((d, j) =>
      d.classList.toggle('active', j === idx)
    )
    // update thumbs active state
    ;[...thumbs.children].forEach((t, j) =>
      t.classList.toggle('active', j === idx)
    )
  }
  if (prev) prev.addEventListener('click', () => setIndex(idx - 1))
  if (next) next.addEventListener('click', () => setIndex(idx + 1))
  thumbs.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    const i = Number(btn.dataset.index)
    if (!isNaN(i)) setIndex(i)
  })
  renderDots()
  setIndex(0)
  // Add active class to thumbs on click (redundant but ensures)
  if (thumbs) {
    thumbs.querySelectorAll('button').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        thumbs
          .querySelectorAll('button')
          .forEach((b) => b.classList.remove('active'))
        btn.classList.add('active')
      })
    })
  }
  // Hamburger toggle - improved for open/close reliability
  const hamburger = document.getElementById('hamburger')
  const mobileMenu = document.getElementById('mobileMenu')
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isHidden = mobileMenu.getAttribute('aria-hidden') === 'true'
      mobileMenu.style.display = isHidden ? 'block' : 'none'
      mobileMenu.setAttribute('aria-hidden', (!isHidden).toString())
      hamburger.classList.toggle('open', !isHidden) // Optional: animate hamburger
    })
    // Close on link click
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.style.display = 'none'
        mobileMenu.setAttribute('aria-hidden', 'true')
        hamburger.classList.remove('open')
      })
    })
  }
  // Prices map
  const prices = { single: 99.99, double: 169.99, oneoff: 99.99 }
  // Update fragrance box image
  function updateFragranceBox() {
    const checkedInput = document.querySelector('input[name="frag"]:checked')
    if (!checkedInput) return
    const selectedLabel = checkedInput.closest('label')
    const selectedImg = selectedLabel.querySelector('img')
    const included = document.getElementById('included')
    if (!included) return
    const box1 = included.querySelector('.box:first-child img')
    if (selectedImg && box1) {
      const src = selectedImg.dataset.src || selectedImg.src
      const alt = selectedImg.alt
      box1.src = src
      box1.alt = alt
      if (box1.dataset.src) {
        box1.removeAttribute('data-src')
      }
    }
  }
  // Update price and strike
  function updatePrice(val) {
    const priceEl = document.querySelector('.price')
    if (!priceEl) return
    const p = prices[val] || 99.99
    const strike =
      val !== 'oneoff' ? '<small class="muted strike">$146</small>' : ''
    priceEl.innerHTML = `$${p.toFixed(2)}${strike}`
  }
  // Update included opacity based on purchase
  function updateIncluded(val) {
    const included = document.getElementById('included')
    if (!included || included.children.length < 2) return
    const box1 = included.children[0]
    const box2 = included.children[1]
    const isSub = val !== 'oneoff'
    box1.style.opacity = '1'
    box2.style.opacity = isSub ? '1' : '0.5'
  }
  // Radios -> add to cart link
  const addBtn = document.getElementById('addToCart')
  function updateCartLink() {
    const frag =
      document.querySelector('input[name="frag"]:checked')?.value || 'original'
    const purch =
      document.querySelector('input[name="purchase"]:checked')?.value ||
      'single'
    addBtn.href = `https://example.com/cart?product=gtg&frag=${frag}&type=${purch}`
    const purchText = purch.replace('-', ' ')
    addBtn.textContent = `Add to Cart — ${
      frag.charAt(0).toUpperCase() + frag.slice(1)
    } / ${purchText}`
  }
  // Listeners
  document.querySelectorAll('input[name="purchase"]').forEach((i) => {
    i.addEventListener('change', () => {
      const val = document.querySelector('input[name="purchase"]:checked').value
      updatePrice(val)
      updateIncluded(val)
      updateCartLink()
    })
  })
  document.querySelectorAll('input[name="frag"]').forEach((i) => {
    i.addEventListener('change', () => {
      updateFragranceBox()
      updateCartLink()
    })
  })
  // Initial updates
  updateFragranceBox()
  const initialPurch = document.querySelector(
    'input[name="purchase"]:checked'
  ).value
  updatePrice(initialPurch)
  updateIncluded(initialPurch)
  updateCartLink()
  // Accordion
  document.querySelectorAll('.acc-title').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.acc-item')
      const openNow = parent.classList.contains('open')
      document
        .querySelectorAll('.acc-item')
        .forEach((i) => i.classList.remove('open'))
      if (!openNow) parent.classList.add('open')
      // Update sign
      document.querySelectorAll('.sign').forEach((s) => (s.textContent = '+'))
      const sign = parent.querySelector('.sign')
      if (sign) sign.textContent = '−'
    })
  })
  // Count up when visible
  const counters = document.querySelectorAll('.num')
  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((ent) => {
        if (ent.isIntersecting) {
          const el = ent.target
          if (el.dataset.animated) return
          const target = +el.dataset.target
          let cur = 0
          const step = Math.max(1, Math.floor(target / 60))
          const id = setInterval(() => {
            cur += step
            if (cur >= target) {
              cur = target
              clearInterval(id)
            }
            el.textContent = cur + '%'
          }, 16)
          el.dataset.animated = '1'
          obs.unobserve(el)
        }
      })
    },
    { threshold: 0.4 }
  )
  counters.forEach((c) => counterObserver.observe(c))
  // keyboard nav for gallery
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setIndex(idx - 1)
    if (e.key === 'ArrowRight') setIndex(idx + 1)
  })
})
