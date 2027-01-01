{
  const root = document.documentElement
  document.getElementById('lang').onclick = () => {
    root.lang = root.lang === 'en' ? 'zh-Hant' : 'en'
    try { localStorage.lang = root.lang } catch {}
    tell()
  }

  // The date and the time, as a Mac tells them
  const clock = document.querySelector('.clock'), date = document.createElement('i')
  let timer
  function tell() {
    const now = new Date(), part = options => now.toLocaleString(root.lang === 'en' ? 'en-US' : 'zh-TW', options)
    const words = [part({ month: 'short', day: 'numeric' }), part({ weekday: 'short' })]
    date.textContent = (root.lang === 'en' ? words.reverse() : words).join(' ') + '\u2002'
    clock.replaceChildren(date, now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0'))
    clearTimeout(timer); timer = setTimeout(tell, 60000 - now % 60000)
  }
  tell()
}

{
  const svg = document.querySelector('.hum .big'), draw = Dog.make(svg)
  draw(Dog.still ? Dog.loud : Dog.quiet)
  let frame = 0
  const bark = now => { draw(Dog.at(now, true)); frame = requestAnimationFrame(bark) }
  if (!Dog.still) new IntersectionObserver(([seen]) => { cancelAnimationFrame(frame); if (seen.isIntersecting) frame = requestAnimationFrame(bark) }).observe(svg)
}

{
  const header = document.querySelector('header'), title = header.querySelector('h1'), letters = [...title.querySelectorAll('i')]
  const hop = letter => { if (!Dog.still) letter.classList.add('hop') }
  for (const letter of letters) {
    letter.addEventListener('pointerenter', () => hop(letter))
    letter.addEventListener('animationend', () => letter.classList.remove('hop'))
  }

  const walker = header.querySelector('.walker'), svg = walker.firstElementChild, draw = Dog.make(svg)
  // The dog's body sits left of the note, so it is centred and turned around the body
  const body = .34, speed = .38
  let x = -200, goal = null, face = 1, barking = 0, wait = 0, last = 0, comesBack = false
  const width = () => walker.offsetWidth
  const room = () => [width() * .3, header.clientWidth - width() * .56]
  // It rests beside the title, not in front of it
  const rest = () => { const high = room()[1], low = on ? 0 : Math.min(high, title.offsetLeft + title.offsetWidth + width() * .45); return low + Math.random() * (high - low) }
  // The windows he can stand on, and the gaps he has to jump, measured at his body
  const cards = [...document.querySelectorAll('.work')]
  // On a phone the windows are stacked, and he keeps to one whose top edge is on the screen
  let on = 0, fall = null
  const level = i => cards[i].offsetTop - cards[0].offsetTop
  const choose = () => {
    if (level(1) < 2) return 0
    const tops = cards.map(card => card.getBoundingClientRect().top), high = width() * .7
    if (tops[on] > high && tops[on] < innerHeight * .8) return on
    const next = tops.findIndex(top => top > high)
    return next < 0 ? cards.length - 1 : next
  }
  // A small hop up, then he drops like anything else would; going up is the same thing backwards
  const leap = next => {
    const gravity = .0044, hop = width() * .6, from = level(on), to = level(next)
    const rise = Math.sqrt(2 * (hop + Math.max(0, from - to)) / gravity), drop = Math.sqrt(2 * (hop + Math.max(0, to - from)) / gravity)
    on = next; barking = 0; comesBack = false
    const [low, high] = floors()[0], far = (.55 + Math.random() * .4) * (high - low)
    go(x < (low + high) / 2 ? low + far : high - far)
    fall = { from, rise, gravity, time: 0, length: rise + drop, x, to: goal }
    face = goal < x ? -1 : 1
  }
  const floors = () => {
    const boxes = cards.map(card => card.getBoundingClientRect()), foot = width() * .3
    return boxes.filter(box => Math.abs(box.top - boxes[on].top) < 12).map(box => [box.left + foot, box.right - foot])
  }
  const jump = () => {
    const ground = floors(), next = ground.findIndex(([left]) => x < left)
    if (next < 0) return null
    const from = next ? ground[next - 1][1] : -width() * .3, to = ground[next][0]
    return x > from ? (x - from) / (to - from) : null
  }
  const put = (up = 0, tilt = 0) => {
    walker.style.transform = `translate(${x - width() * body}px, ${level(on) - up}px)`
    svg.style.transformOrigin = `${body * 100}% 50%`
    svg.style.transform = `scaleX(${face}) rotate(${tilt}deg)`
  }
  const go = to => {
    const [low, high] = room(), near = floors().map(([left, right]) => Math.min(right, high, Math.max(left, low, to)))
    goal = near.reduce((best, spot) => Math.abs(spot - to) < Math.abs(best - to) ? spot : best)
  }
  const step = now => {
    const passed = Math.min(50, now - last); last = now
    const next = fall ? on : choose()
    if (next !== on) { if (level(1) < 2) { on = next; go(x) } else leap(next) }
    if (fall) {
      const t = fall.time = Math.min(fall.length, fall.time + passed), speed = (t - fall.rise) * fall.gravity
      x = fall.x + (fall.to - fall.x) * t / fall.length
      const y = fall.from + fall.gravity * (t * t / 2 - fall.rise * t)
      draw([-14, 0, 0, 0, 0]); put(level(on) - y, face * Math.max(-18, Math.min(18, speed * 14)))
      if (t === fall.length) { fall = null; goal = null; face = 1; barking = Dog.round; put() }
    } else if (barking > 0) { barking -= passed; draw(Dog.at(Dog.round * 3 - barking, true)); put(); wait = 3000 + Math.random() * 3000 }
    else if (goal !== null) {
      const left = goal - x, move = Math.min(Math.abs(left), speed * passed), nose = x + face * width() * .3
      if (Math.abs(left) > 2) face = Math.sign(left)
      x += Math.sign(left) * move
      const ahead = x + face * width() * .3
      for (const letter of letters) {
        const middle = title.offsetLeft + letter.offsetLeft + letter.offsetWidth / 2
        if (!on && letter.offsetWidth && (nose - middle) * (ahead - middle) <= 0 && nose !== ahead) hop(letter)
      }
      if (x === goal || Math.abs(goal - x) < .5) { goal = null; if (comesBack) { comesBack = false; go(rest()) } else { face = 1; barking = Dog.round } }
      const swing = Math.abs(Math.sin(now / 75))
      const air = goal === null ? null : jump()
      if (air === null) { draw([20 - swing * 34, 0, 0, 0, 0]); put(goal === null ? 0 : swing * width() * .07) }
      else { draw([-14, 0, 0, 0, 0]); put(4 * air * (1 - air) * width() * .42, (face > 0 ? 2 * air - 1 : 1 - 2 * air) * 16) }
    } else {
      draw(Dog.quiet); put(); wait -= passed
      if (jump() !== null) go(x)
      if (wait < 0) { comesBack = true; go(0) }
    }
    requestAnimationFrame(step)
  }
  if (Dog.still) { go(rest()); x = goal; draw(Dog.loud); put() }
  else {
    draw(Dog.quiet); put(); last = performance.now(); go(rest()); requestAnimationFrame(step)
    const point = e => { if (Math.abs(e.clientX - x) > 60) { barking = 0; comesBack = false; go(e.clientX) } }
    header.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e) })
    header.addEventListener('click', e => { if (e.target.closest('nav a, nav button')) return; point(e); if (goal === null) barking = Dog.round * 2 })
  }
}
