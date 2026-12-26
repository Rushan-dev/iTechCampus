(() => {
  const find = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const motion = matchMedia('(prefers-reduced-motion:no-preference)')
  const ask = find('#ask')
  const chat = find('#chat')
  const messages = find('#messages')
  const query = find('#query')
  const suggestions = find('#suggestions')
  const sections = all('main section')
  const desktopLayout = matchMedia('(min-width:1001px)')
  const header = find('header')
  const tip = find('#section-tip')
  const about = find('#about')
  const previews = {
    home: ['Home', 'Get the latest campus news.'],
    courses: ['Courses', 'Compare course lengths and qualifications.'],
    about: ['About', 'Learn about our mission and how we teach.'],
    statistics: ['Statistics', 'Explore results and graduate stories.'],
    gallery: ['Gallery', 'Browse class, event and graduation images.'],
    contact: ['Contact', 'Find office hours, FAQs and the enquiry form.']
  }
  let previousY = scrollY
  let direction = 1
  let destination = null
  let active = 'home'
  let topic = null
  const typing = new Map()

  // Announce the complete message once. The hidden tail reserves space so
  // wrapping a new word never moves the bubble while someone is reading.
  function typeMessage(node, text, pace) {
    typing.get(node)?.()
    node.textContent = text
    if (!motion.matches) return
    const label = document.createElement('span')
    label.className = 'sr-only'
    label.textContent = text
    const line = document.createElement('span')
    line.setAttribute('aria-hidden','true')
    const written = document.createTextNode('')
    const tail = document.createElement('span')
    tail.className = 'type-tail'
    tail.textContent = text
    line.append(written,tail)
    node.replaceChildren(label,line)
    node.classList.add('typing')
    const start = performance.now()
    const interval = Math.min(pace, 2400 / text.length)
    let frame
    function finish() {
      cancelAnimationFrame(frame)
      written.data = text
      tail.remove()
      node.classList.remove('typing')
      typing.delete(node)
    }
    function tick(now) {
      const count = Math.max(0,Math.floor((now-start)/interval))
      if (count >= text.length) return finish()
      written.data = text.slice(0,count)
      tail.textContent = text.slice(count)
      frame = requestAnimationFrame(tick)
    }
    typing.set(node,finish)
    frame = requestAnimationFrame(tick)
  }
  function hideTip() {
    typing.get(tip.querySelector('div'))?.()
    tip.hidden = true
  }
  motion.addEventListener('change', () => {
    if (!motion.matches) {
      typing.forEach(finish => finish())
      hideTip()
    }
  })

  // Keep text selectable and wrap only plain titles, never form fields or links.
  if (motion.matches && window.IntersectionObserver) {
    const titles = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const title = entry.target
        titles.unobserve(title)
        const words = title.textContent.trim().split(/\s+/)
        title.replaceChildren()
        words.forEach((word, i) => {
          const span = document.createElement('span')
          span.className = 'word'
          span.style.setProperty('--lag', 90 + i * 60 + 'ms')
          span.textContent = word
          if (i) title.append(' ')
          title.append(span)
        })
        title.classList.add('lit')
      }
    })
    all('main h1,main h2,main h3,.tag,.stat-label,.testimonial-author h4,summary').forEach(title => {
      if (!title.children.length) titles.observe(title)
    })
  }

  // Follow the space between sections, then return down the empty side
  // margin until the next crossing. No transition lag on fast scrolls.
  let queued = false
  const ease = t => t*t*(3-2*t)
  function travel() {
    queued = false
    if (Math.abs(scrollY - previousY) > 3) {
      direction = Math.sign(scrollY - previousY)
      previousY = scrollY
    }
    let crossing = null
    let pastMiddle = false
    const width = document.documentElement.clientWidth
    const height = innerHeight
    const showGuide = about.getBoundingClientRect().top < height - 24
    ask.classList.toggle('before-about', !showGuide)
    active = sections.filter(s => s.getBoundingClientRect().top <= height*.4).pop()?.id || 'home'
    const half = ask.offsetHeight / 2
    const top = header.offsetHeight + half + 18
    // Keep a separate bottom lane for the scroll-to-top ring.
    const bottom = Math.max(top, height - half - 88)
    const desktop = desktopLayout.matches
    const margin = (desktop ? sections[1].firstElementChild : sections[0].lastElementChild).getBoundingClientRect().left
    const inset = Math.max(ask.offsetWidth / 2 + 2, margin / 2)
    const side = n => (n % 2 === 0) === desktop ? width - inset : inset
    let x = side(0)
    let y = bottom
    if (motion.matches && bottom > top) {
      const gaps = sections.slice(1).map((section,i) => {
        const before = sections[i].lastElementChild.getBoundingClientRect().bottom
        const after = section.firstElementChild.getBoundingClientRect().top
        return scrollY + (before + after) / 2
      })
      const middle = (top + bottom) / 2
      let previous = 0
      let from = bottom
      for (const [i,center] of gaps.entries()) {
        const room = Math.min(center - (gaps[i-1] ?? -Infinity), (gaps[i+1] ?? Infinity) - center)
        const radius = Math.min((bottom-top)/2,room*.42)
        const start = Math.max(0,center-middle-radius)
        const end = center-middle+radius
        if (scrollY < start) {
          const progress = Math.max(0,(scrollY-previous)/(start-previous))
          y = from + (center-start-from)*ease(progress)
          break
        }
        if (scrollY <= end && end > start) {
          const progress = ease((scrollY-start)/(end-start))
          x = side(i) + (side(i+1)-side(i))*progress
          y = center-scrollY
          crossing = sections[direction > 0 ? i+1 : i].id
          pastMiddle = direction > 0 ? progress >= .5 : progress <= .5
          break
        }
        x = side(i+1)
        previous = end
        from = center-end
        const remaining = Math.max(1,document.documentElement.scrollHeight-height-end)
        y = from + (bottom-from)*ease(Math.min(1,(scrollY-end)/remaining))
      }
    }
    ask.style.transform = 'translate3d(' + (x-ask.offsetWidth/2) + 'px,' + (y-half) + 'px,0)'
    if (showGuide && crossing && chat.hidden) {
      if (tip.hidden || destination !== crossing) {
        const [name, description] = previews[crossing]
        tip.querySelector('strong').textContent = name
        typeMessage(tip.querySelector('div'),description,16)
      }
      // Leave the second half of a fast crossing for reading.
      if (pastMiddle) typing.get(tip.querySelector('div'))?.()
      tip.hidden = false
    } else if (!tip.hidden) {
      hideTip()
    }
    if (!tip.hidden) {
      const left = x > width/2
      const offset = ask.offsetWidth/2 + 11
      tip.classList.toggle('left', left)
      tip.style.transform = 'translate3d(' + (x + (left ? -offset : offset)) + 'px,' + y + 'px,0) translate(' + (left ? '-100%' : '0') + ',-50%)'
    }
    destination = crossing
  }

  function scheduleTravel() {
    if (!queued) requestAnimationFrame(travel)
    queued = true
  }
  window.addEventListener('scroll',scheduleTravel,{passive:true})
  window.addEventListener('resize',scheduleTravel)
  motion.addEventListener('change',scheduleTravel)
  if ('ResizeObserver' in window) {
    const layout = new ResizeObserver(scheduleTravel)
    sections.forEach(section => layout.observe(section))
    layout.observe(ask)
  }
  travel()
  const gaze = ask.querySelector('.gaze')
  window.addEventListener('pointermove', e => {
    if (!motion.matches || !chat.hidden || e.pointerType !== 'mouse') return
    gaze.style.transform = 'translate(' + (e.clientX/innerWidth-.85)*5 + 'px,' + (e.clientY/innerHeight-.65)*5 + 'px)'
  }, {passive:true})

  const patterns = {
    ict:/\bict\b|computer|information technology|\bit\s+(course|diploma)/,
    network:/network|nvq/, vbnet:/vb[. ]?net|software|visual basic/,
    graphic:/design|graphics?|adobe|photoshop/, arduino:/arduino|robot|iot|embedded/,
    cctv:/cctv|surveillance|security camera/, mobile:/mobile|phone repair|smartphone/,
    beauty:/beaut|hair|make[ -]?up|salon|skin/, cake:/cak|bak(ing|ery)|icing|pastry/,
    aat:/aat|account|finance/
  }
  const courses = all('.course-card').map(card => {
    const name = card.querySelector('h3').textContent.trim()
    const id = all('#course option').find(option => option.text === name)?.value
    return {name,id,category:card.dataset.category,description:card.querySelector('p').textContent.trim(),
      duration:card.querySelector('.duration').textContent.trim(), level:card.querySelector('.level').textContent.trim()}
  })
  const phone = find('.info-content a[href^="tel"]').textContent
  const email = find('.info-content a[href^="mailto"]').textContent
  const hours = all('.info-item:last-child p').map(p=>p.textContent).join('\n')
  const faq = all('.faq details p').map(p=>p.textContent)
  const prompts = {
    home:['Find a course','How do I apply?','Office hours'],
    courses:['Short courses','Compare ICT and networking','Course fees'],
    about:['Where is the campus?','Job placement','Courses'],
    statistics:['Student numbers','Job placement','Contact'],
    gallery:['Gallery images','Courses','Contact'],
    contact:['Office hours','Class timings','How do I apply?']
  }
  function say(text, user=false, link, label, selected) {
    typing.forEach(finish => finish())
    const bubble = document.createElement('div')
    bubble.className = user ? 'message user' : 'message'
    if (user) bubble.textContent = text
    else {
      const reply = document.createElement('span')
      bubble.append(reply)
      typeMessage(reply,text,15)
    }
    if (link) {
      const a = document.createElement('a')
      a.href = link
      a.textContent = label
      a.onclick = () => {
        if (selected) find('#course').value = selected.id
        closeChat(false)
        if (link === '#courses') find('.course-filters [data-filter="all"]').click()
      }
      bubble.append(a)
    }
    messages.append(bubble)
    messages.scrollTop = messages.scrollHeight
  }
  function suggest(options) {
    suggestions.replaceChildren()
    options.forEach(text=>{
      const button = document.createElement('button')
      button.textContent = text
      button.onclick = () => send(text)
      suggestions.append(button)
    })
  }
  function answer(text) {
    const q = text.toLowerCase().replace(/\s+/g,' ')
    const matches = courses.filter(c => patterns[c.id]?.test(q))
    if (matches.length) topic = matches.length === 1 ? matches[0] : null
    const contact = (body, selected) => say(body,false,'#contact','Contact admissions →', selected)
    const list = items => {
      topic = null
      if (!items.length) return contact('I couldn’t find a matching course. Admissions can help you check other options.')
      say(items.map(c=>c.name+' · '+c.duration).join('\n'),false,'#courses','Explore courses →')
    }
    if (/fee|price|cost|how much|payment|intake|deadline|entry requirement|eligib|qualif|scholarship|start date/.test(q))
      return contact('The site doesn’t list those admission details'+(topic?' for '+topic.name:'')+'. Call '+phone+' for current information.',topic)
    if (/apply|admission|register|enrol(?!led)|sign up|join/.test(q))
      return contact('Use the contact form'+(topic?' for '+topic.name:'')+' to prepare an email. Send it from your email app, or call '+phone+' to apply.',topic)
    if (/hours|open|closed|sunday|saturday|weekday|office time/.test(q) && !/class/.test(q)) return contact(hours)
    if (/class (time|timing|hour)|schedule|morning|evening|timetable/.test(q)) return contact(faq[2],topic)
    if (/placement|jobs?|employment/.test(q)) return say(faq[3],false,'#statistics','Student outcomes →')
    if (/where|location|address|directions/.test(q)) return contact('iTech Campus is in Batticaloa, Sri Lanka. Call '+phone+' for directions.')
    if (/contact|call|email|phone number|whatsapp|telephone/.test(q)) return contact(phone+'\n'+email)
    if (/gallery|pictures|photos|images/.test(q)) return say('The gallery uses AI-generated scenes to illustrate campus activities.',false,'#gallery','Browse gallery →')
    if (/statistic|students enrolled|student numbers|how many students|satisfaction/.test(q))
      return say(all('.stat-card').map(c=>(c.querySelector('.sr-only') || c.querySelector('.stat-number')).textContent+' '+c.querySelector('.stat-label').textContent).join('\n'),false,'#statistics','View statistics →')
    if (matches.length > 1) return list(matches)
    if (!matches.length) {
      const months = q.match(/\b(\d+)\s*months?/)
      if (months) return list(courses.filter(c=>parseInt(c.duration)===Number(months[1])))
      if (/short|quick|fast/.test(q)) return list(courses.filter(c=>parseInt(c.duration)<=3))
      if (/coding|programming/.test(q)) return list(courses.filter(c=>['ict','vbnet','arduino'].includes(c.id)))
      const category = ['creative','technical','academic'].find(type=>q.includes(type))
      if (category) return list(courses.filter(c=>c.category===category))
      if (/diplomas|certificates/.test(q)) return list(courses.filter(c=>q.includes(c.level.toLowerCase())))
      if (/^(hi|hello|hey|help)\b/.test(q) && q.length<12) return say('Hello! What would you like to learn? Try “graphic design” or “short courses”.')
    }
    if (topic && (matches.length || /how long|duration|months|what.*learn|tell me more|details|level|about it/.test(q)))
      return say(topic.name+' · '+topic.duration+' · '+topic.level+'\n'+topic.description,false,'#contact','Enquire about this course →',topic)
    if (/course|program|duration|how long|study|offer|learn/.test(q)) return list(courses)
    if (/thank/.test(q)) return say('You’re welcome. I’m here if you have another question.')
    contact('I couldn’t find that on this site. Try a course name, class timings or office hours. Admissions can also help.')
  }
  function send(text) {
    if (!text.trim()) return
    say(text.trim(),true)
    answer(text.trim())
    suggest(topic ? ['How do I apply?','Course fees','All courses'] : ['All courses','Class timings','Contact'])
  }
  function closeChat(restore=true) {
    typing.forEach(finish => finish())
    chat.hidden = true
    travel()
    ask.setAttribute('aria-expanded','false')
    if (restore) ask.focus({preventScroll:true})
  }
  ask.onclick = () => {
    const context = destination || active
    hideTip()
    chat.hidden = false
    ask.setAttribute('aria-expanded','true')
    if (!messages.children.length) say('Hi, I’m iTC Bot. Ask me about courses, class times or applying to iTech Campus.')
    suggest(prompts[context])
    messages.scrollTop = messages.scrollHeight
    if (matchMedia('(pointer:fine)').matches) query.focus({preventScroll:true})
    else find('#dismiss').focus({preventScroll:true})
  }
  find('#dismiss').onclick = () => closeChat()
  document.addEventListener('keydown',e=>{
    if (!chat.hidden && e.key === 'Escape' && !document.querySelector('dialog[open]')) closeChat()
  })
  find('#question').onsubmit = event => {
    event.preventDefault()
    send(query.value)
    query.value = ''
    query.focus({preventScroll:true})
  }
})()

