{
  const root = document.documentElement
  document.getElementById('lang').onclick = () => {
    root.lang = root.lang === 'en' ? 'zh-Hant' : 'en'
    try { localStorage.lang = root.lang } catch {}
  }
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
  let x = -200, goal = null, face = 1, barking = 0, wait = 0, last = 0, frame = 0, comesBack = false
  const width = () => walker.offsetWidth
  const room = () => [width() * .3, header.clientWidth - width() * .56]
  // It rests beside the title, not in front of it
  const rest = () => { const high = room()[1], low = Math.min(high, title.offsetLeft + title.offsetWidth + width() * .45); return low + Math.random() * (high - low) }
  const put = (up = 0) => {
    walker.style.transform = `translate(${x - width() * body}px, ${-up}px)`
    svg.style.transformOrigin = `${body * 100}% 50%`
    svg.style.transform = `scaleX(${face})`
  }
  const go = to => { const [low, high] = room(); goal = Math.min(high, Math.max(low, to)) }
  const step = now => {
    const passed = Math.min(50, now - last); last = now
    if (barking > 0) { barking -= passed; draw(Dog.at(Dog.round * 3 - barking, true)); put(); wait = 3000 + Math.random() * 3000 }
    else if (goal !== null) {
      const left = goal - x, move = Math.min(Math.abs(left), speed * passed), nose = x + face * width() * .3
      if (Math.abs(left) > 2) face = Math.sign(left)
      x += Math.sign(left) * move
      const ahead = x + face * width() * .3
      for (const letter of letters) {
        const middle = title.offsetLeft + letter.offsetLeft + letter.offsetWidth / 2
        if (letter.offsetWidth && (nose - middle) * (ahead - middle) <= 0 && nose !== ahead) hop(letter)
      }
      if (x === goal || Math.abs(goal - x) < .5) { goal = null; if (comesBack) { comesBack = false; go(rest()) } else { face = 1; barking = Dog.round } }
      const swing = Math.abs(Math.sin(now / 75))
      draw([20 - swing * 34, 0, 0, 0, 0]); put(goal === null ? 0 : swing * width() * .07)
    } else {
      draw(Dog.quiet); put(); wait -= passed
      if (wait < 0) { comesBack = true; go(0) }
    }
    frame = requestAnimationFrame(step)
  }
  if (Dog.still) { x = rest(); draw(Dog.loud); put() }
  else {
    new IntersectionObserver(([seen]) => { cancelAnimationFrame(frame); if (seen.isIntersecting) { last = performance.now(); if (x < 0) go(rest()); frame = requestAnimationFrame(step) } }).observe(header)
    const point = e => { if (Math.abs(e.clientX - x) > 60) { barking = 0; comesBack = false; go(e.clientX) } }
    header.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e) })
    header.addEventListener('click', e => { if (e.target.closest('nav a, nav button')) return; point(e); if (goal === null) barking = Dog.round * 2 })
  }
}
