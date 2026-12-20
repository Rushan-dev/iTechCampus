const $ = selector => document.querySelector(selector)
const nav = $('nav')
const bar = $('header')
const links = [...nav.querySelectorAll('a')]
const sections = links.map(a => $(a.hash))
const topLink = $('#to-top')
const mobileNav = matchMedia('(max-width:1000px)')
let selectedLink
let pendingLink
let settleTimer
function toggleMenu(open) {
  nav.classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
  $('#menu').textContent = open ? '×' : '☰'
}
$('#menu').onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    $('#menu').focus()
  }
})
function selectLink(link) {
  selectedLink = link
  links.forEach(a => {
    a.classList.toggle('active', a === link)
    if (a === link) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
  if (!mobileNav.matches) {
    nav.style.setProperty('--tab-width',link.offsetWidth+'px')
    nav.style.setProperty('--tab-x',link.offsetLeft+'px')
  }
}
function settleNavigation(){
  pendingLink = null
  highlightSection()
}
function waitForScroll(){
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settleNavigation,160)
}
// Keep the chosen tab highlighted while native smooth scrolling passes other sections.
document.addEventListener('click',event=>{
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const anchor = event.target.closest('a[href^="#"]')
  if (!anchor) return
  pendingLink = links.find(a=>a.hash === anchor.hash)
  if (!pendingLink) return
  selectLink(pendingLink)
  waitForScroll()
})
function highlightSection(){
  const bounds = sections.map(s => s.getBoundingClientRect())
  const current = bounds.findLastIndex(r=>r.top <= bar.offsetHeight + 52)
  const link = pendingLink || links[Math.max(0,current)]
  if (link !== selectedLink) selectLink(link)
  if (pendingLink) waitForScroll()
  bar.classList.toggle('compact',scrollY > 36)
  topLink.classList.toggle('shown',scrollY > innerHeight*.55)
  const range = Math.max(1,document.documentElement.scrollHeight - innerHeight)
  topLink.style.setProperty('--progress',Math.min(1,Math.max(0,scrollY/range)))
  const bottomSection = bounds.findLastIndex(r=>r.top < innerHeight - 34)
  topLink.classList.toggle('left-side',bottomSection%2 === 0 || !motion.matches)
}
const motion = matchMedia('(prefers-reduced-motion:no-preference)')
window.addEventListener('scroll',highlightSection,{passive:true})
mobileNav.addEventListener('change',()=>toggleMenu(false))
window.addEventListener('resize',()=>{ selectedLink = null; highlightSection() })
highlightSection()
if ('ResizeObserver' in window) {
  const layout = new ResizeObserver(()=>{ selectedLink = null; highlightSection() })
  layout.observe(nav)
  layout.observe(document.body)
}

const robot = $('.art spline-viewer')
// This scene shares one shell material across the helmet, shoulders and cuffs.
// Keep the original lighting, then lift those panels into the filter's white range.
function finishShell() {
  const shell = robot._spline?._scene?.getObjectByName?.('Shoulder_R')?.material?.[0]
  const shader = shell?.fragmentShader
  if (!shader?.includes('gl_FragColor') || shader.includes('// white shell')) return
  shell.fragmentShader = shader.replace(/}\s*$/, `
    // white shell
    gl_FragColor.rgb = vec3(0.46, 0.495, 0.51) + gl_FragColor.rgb * 0.95;
  }`)
  shell.needsUpdate = true
}
robot.addEventListener('load-complete', () => {
  requestAnimationFrame(() => requestAnimationFrame(finishShell))
  // The pinned viewer renders its badge inside the component.
  robot.shadowRoot?.querySelector('#logo')?.style.setProperty('display','none','important')
  robot.parentElement.classList.add('ready')
})
document.querySelectorAll('.filter-btn').forEach(button=>{
  button.setAttribute('aria-pressed',button.classList.contains('active'))
  button.onclick = () => {
    const group = button.closest('section')
    group.querySelectorAll('.filter-btn').forEach(b=>{
      b.classList.toggle('active',b===button)
      b.setAttribute('aria-pressed',b===button)
    })
    const category = button.dataset.filter
    group.querySelectorAll('[data-category]').forEach(item=>{
      item.hidden = category!=='all' && category!==item.dataset.category
    })
  }
})

const modal = $('dialog')
modal.querySelector('button').onclick = () => modal.close()
function preview(content){
  $('article').innerHTML = content
  modal.querySelectorAll('.awaiting-entry').forEach(item=>item.classList.remove('awaiting-entry'))
  modal.showModal()
}
const course = $('#course')
document.querySelectorAll('.course-card').forEach(card=>{
  const title = card.querySelector('h3').textContent
  function selectCourse(){
    course.selectedIndex = [...course.options].findIndex(option=>option.text===title)
    modal.close()
  }
  card.querySelector('.btn-apply').onclick = selectCourse
  card.querySelector('.btn-details').onclick = e=>{
    e.preventDefault()
    preview(card.innerHTML)
    $('article .btn-details').remove()
    $('article .btn-apply').onclick = selectCourse
    $('article p').insertAdjacentHTML('beforeend',' Contact admissions for the next start date, fees and entry requirements.')
  }
})

const sketches = [
'M12 39L50 17 88 39ZM20 46H80M25 46V77M42 46V77M58 46V77M75 46V77M15 79H85',
'M12 22H88V68H12ZM50 68V79M31 80H69M31 45H68',
'M15 26Q36 22 50 34Q64 22 85 26V73Q65 69 50 80Q35 69 15 73ZM50 34V80',
'M31 33L13 50 31 67M69 33L87 50 69 67M58 20L42 80',
'M25 80L57 48 48 39 16 71ZM48 39Q47 15 82 17Q82 49 57 48M38 51L45 58',
'M28 13H72V87H28ZM44 76H56M44 23H56',
'M24 81L62 43Q55 16 85 15L72 28 77 36 91 26Q90 52 69 51L32 88Z',
'M30 16H70V37Q70 63 50 63Q30 63 30 37ZM30 24H13Q13 50 31 50M70 24H87Q87 50 69 50M50 63V81M34 81H66',
'M9 39L50 17 91 39 50 61ZM25 49V68Q50 86 75 68V49M90 39V66',
'M50 13A26 26 0 1 1 49.9 13M33 60L25 88 50 76 75 88 67 60M50 30V48M41 39H59',
'M50 21A13 13 0 1 1 49.9 21M27 80Q27 54 50 54Q73 54 73 80M19 33A10 10 0 1 1 18.9 33M81 33A10 10 0 1 1 80.9 33M7 76Q7 59 22 59M93 76Q93 59 78 59'
]
$('#contactForm').onsubmit=e=>{
  e.preventDefault()
  const fields = new FormData(e.target)
  const subject = 'Course enquiry · '+(course.selectedIndex>0 ? course.selectedOptions[0].text : 'iTech Campus')
  const body = [fields.get('message'),'',fields.get('name'),fields.get('email'),fields.get('phone')].join('\r\n')
  location.href = $('.info-content a[href^="mailto"]').href+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}


// Keep the styling independent of the course and gallery filters.
const icons = [
  sketches[8], sketches[1], sketches[2], sketches[7], sketches[10], sketches[9], sketches[2]
]
document.querySelectorAll('.feature-card,.achievement-item').forEach((card,index)=>{

  card.insertAdjacentHTML('afterbegin',`<div class="glyph" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[index]}"/></svg>
  </div>`)
})

const tilt = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
document.querySelectorAll('.course-card,.feature-card,.achievement-item,.testimonial-card,.mission-section>div,.gallery-item').forEach(card=>{
  card.classList.add('surface')
  card.addEventListener('pointermove',event=>{
    if(!tilt.matches) return
    const rect = card.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    card.style.setProperty('--rx', (0.5-y)*5+'deg')
    card.style.setProperty('--ry', (x-0.5)*6+'deg')
    card.style.setProperty('--mx', x*100+'%')
    card.style.setProperty('--my', y*100+'%')
  })
  card.addEventListener('pointerleave',()=>{
    for(const key of ['--rx','--ry','--mx','--my']) card.style.removeProperty(key)
  })
})

// Reveal each item once. Keep the hero visible immediately and stagger
// siblings that cross the viewport together, including newly filtered cards.
function setupReveals() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return

  const items = document.querySelectorAll(`
    .stat-card, [class$="-hero"] > *, .about-content > *,
    .filter-btn, .surface, .course-header h3, .course-content > p,
    .feature-card p, .achievement-content p, .testimonial-content,
    .info-item, .form-group, .form-actions, footer .container,
    .achievements-section > h2, .testimonials-section > h2,
    .contact-info, .contact-form-section, .faq > *
  `)
  const running = new Map()
  const observer = new IntersectionObserver(entries => {
    const siblings = new Map()
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.classList.contains('awaiting-entry')) continue
      observer.unobserve(target)
      target.classList.remove('awaiting-entry')
      const parent = target.parentElement
      const innerText = parent.closest('.surface,.contact-info,.contact-form-section')
      const order = siblings.get(parent) || 0
      siblings.set(parent, order + 1)
      const card = target.matches('.surface,.contact-info,.contact-form-section')
      const animation = target.animate([
        {opacity:0, transform:card
          ? 'perspective(1100px) translate3d(0,44px,-70px) rotateX(-11deg)'
          : 'perspective(1100px) translate3d(0,22px,-24px) rotateX(-5deg)'},
        {opacity:1, transform:'perspective(1100px) translate3d(0,0,0) rotateX(0deg)'}
      ], {
        duration:card ? 740 : 580,
        delay:Math.min(order,4) * 85 + (innerText ? 105 : 0),
        easing:'cubic-bezier(.19,.8,.23,1)',
        fill:'backwards'
      })
      running.set(target, animation)
      animation.onfinish = animation.oncancel = () => running.delete(target)
    }
  })

  function showImmediately(item) {
    observer.unobserve(item)
    item.classList.remove('awaiting-entry')
    running.get(item)?.cancel()
  }
  items.forEach(item => {
    item.classList.add('awaiting-entry')
    observer.observe(item)
    item.addEventListener('focusin', () => showImmediately(item), {once:true})
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) items.forEach(showImmediately)
  })
}
setupReveals()

// Keep the original, formatted values available to assistive technology.
function countStats() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || !window.IntersectionObserver) return
  const format = new Intl.NumberFormat('en-US')
  const numbers = [...document.querySelectorAll('.stat-number')].map(node => {
    const label = node.textContent.trim()
    const value = Number(label.replace(/\D/g,''))
    const suffix = label.slice(-1)
    const accessible = document.createElement('span')
    accessible.className = 'sr-only'
    accessible.textContent = label
    const output = document.createElement('span')
    output.setAttribute('aria-hidden','true')
    output.textContent = '0' + suffix
    node.replaceChildren(accessible, output)
    return {output, value, suffix}
  })
  let frame
  function render(progress) {
    for (const {output, value, suffix} of numbers) {
      const next = format.format(Math.floor(value * progress)) + suffix
      if (next !== output.textContent) output.textContent = next
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    const start = performance.now() + 360
    function tick(now) {
      const t = Math.max(0,Math.min(1,(now-start)/3000))
      render(1 - (1-t)**2)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }, {threshold:0.25})
  observer.observe($('.stats-grid'))
  reduced.addEventListener('change', () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    render(1)
  }, {once:true})
}
countStats()

// Delegate so dialog actions and newly suggested chat replies feel the same.
const controlSelector = 'button:not(#ask,.gallery-item),a.primary,a.secondary,a[class^="btn-"]'
let pressedControl
function positionLight(control, event) {
  const rect = control.getBoundingClientRect()
  const fraction = value => Math.min(1, Math.max(0, value))
  const x = event ? fraction((event.clientX - rect.left) / rect.width) : .5
  const y = event ? fraction((event.clientY - rect.top) / rect.height) : .5
  control.style.setProperty('--light-x', x * 100 + '%')
  control.style.setProperty('--light-y', y * 100 + '%')
  control.style.setProperty('--pitch', (y - .5) * 7 + 'deg')
  control.style.setProperty('--yaw', (.5 - x) * 4 + 'deg')
}
function pressControl(control, event) {
  releaseControl()
  pressedControl = control
  positionLight(control, event)
  const style = control.style
  style.setProperty('--tap-x', style.getPropertyValue('--light-x'))
  style.setProperty('--tap-y', style.getPropertyValue('--light-y'))
  control.classList.add('depressed')
  // Restart the light wave on rapid taps without delaying the actual click.
  control.getAnimations().filter(a => a.animationName === 'tap-wave').forEach(a => {
    a.currentTime = 0
  })
  control.classList.add('pulsing')
}
function releaseControl() {
  pressedControl?.classList.remove('depressed')
  pressedControl = null
}
for (const type of ['animationend','animationcancel']) {
  document.addEventListener(type, event => {
    if (event.animationName === 'tap-wave') event.target.classList.remove('pulsing')
  })
}
window.addEventListener('pointermove', event => {
  if (!motion.matches) return
  const control = event.target.closest(controlSelector)
  if (control) positionLight(control,event)
}, {passive:true})
window.addEventListener('pointerdown', event => {
  if (!motion.matches || !event.isPrimary || event.button !== 0) return
  const control = event.target.closest(controlSelector)
  if (control) pressControl(control,event)
})
window.addEventListener('keydown', event => {
  if (!motion.matches || event.repeat || !['Enter',' '].includes(event.key)) return
  const control = event.target.closest(controlSelector)
  if (control && (event.key === 'Enter' || control.matches('button'))) pressControl(control)
})
window.addEventListener('keyup', event => {
  if (['Enter',' '].includes(event.key)) releaseControl()
})
for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type,releaseControl)

// Move the native cursor's fingertip onto the click point without intercepting input.
const releaseHand = () => document.documentElement.classList.remove('pressing')
window.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('input,textarea')) return
  document.documentElement.classList.add('pressing')
  if (!motion.matches || event.target.closest(controlSelector)) return
  const ring = document.createElement('span')
  ring.className = 'finger-contact'
  ring.setAttribute('aria-hidden','true')
  ring.style.left = event.clientX + 'px'
  ring.style.top = event.clientY + 'px'
  const parent = event.target.closest('dialog') || document.body
  parent.append(ring)
  ring.addEventListener('animationend', () => ring.remove(), {once:true})
  ring.addEventListener('animationcancel', () => ring.remove(), {once:true})
})
for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type,releaseHand)
// Use the current filter as the viewer's playlist.
const viewer = $('#viewer')
const stage = viewer.querySelector('.stage')
const gallery = [...document.querySelectorAll('.gallery-item')]
let playlist = []
let current = 0

function showImage(step) {
  current = (current + step + playlist.length) % playlist.length
  const item = playlist[current]
  const image = item.querySelector('img').cloneNode()
  image.loading = 'eager'
  stage.replaceChildren(image)
  viewer.querySelector('strong').textContent = item.textContent.trim()
  viewer.querySelector('small').textContent = (current + 1) + ' / ' + playlist.length + ' · AI-generated'
  if (motion.matches && step) {
    image.animate([
      {opacity:.45,transform:'perspective(1100px) translateX('+step*12+'%) rotateY('+step*-16+'deg) scale(.94)'},
      {opacity:1,transform:'none'}
    ],{duration:480,easing:'cubic-bezier(.2,.76,.23,1)'})
  }
}
gallery.forEach(item => {
  item.onclick = () => {
    playlist = gallery.filter(card => !card.hidden)
    current = playlist.indexOf(item)
    showImage(0)
    viewer.showModal()
  }
})
viewer.querySelector('.close').onclick = () => viewer.close()
viewer.querySelector('.previous').onclick = () => showImage(-1)
viewer.querySelector('.next').onclick = () => showImage(1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') showImage(1)
  if (event.key === 'ArrowLeft') showImage(-1)
}
let startPoint
stage.onpointerdown = event => {
  startPoint = event
  stage.setPointerCapture(event.pointerId)
}
stage.onpointerup = event => {
  if (!startPoint) return
  const dx = event.clientX - startPoint.clientX
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(event.clientY - startPoint.clientY)) {
    showImage(dx < 0 ? 1 : -1)
  }
  startPoint = null
}
stage.onpointercancel = () => { startPoint = null }
viewer.onclick = event => {
  if (event.target === viewer && !viewer.matches(':hover')) viewer.close()
}

