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
  const footer = document.querySelector('footer'), walker = footer.querySelector('.walker'), svg = walker.firstElementChild, draw = Dog.make(svg)
  // The dog's body sits left of the note, so it is centred and turned around the body
  const body = .34, speed = .34
  let x = -200, goal = null, face = 1, barking = 0, wait = 0, last = 0, frame = 0
  const room = () => [walker.offsetWidth * .3, footer.clientWidth - walker.offsetWidth * .36]
  const put = (hop = 0) => {
    walker.style.transform = `translate(${x - walker.offsetWidth * body}px, ${-hop}px)`
    svg.style.transformOrigin = `${body * 100}% 50%`
    svg.style.transform = `scaleX(${face})`
  }
  const go = to => { const [low, high] = room(); goal = Math.min(high, Math.max(low, to)) }
  const step = now => {
    const passed = Math.min(50, now - last); last = now
    if (barking > 0) { barking -= passed; draw(Dog.at(Dog.round * 3 - barking, true)); put(); wait = 2600 }
    else if (goal !== null) {
      const left = goal - x, move = speed * passed
      if (Math.abs(left) > 2) face = Math.sign(left)
      if (Math.abs(left) <= move) { x = goal; goal = null; barking = Dog.round; }
      else x += Math.sign(left) * move
      const swing = Math.abs(Math.sin(now / 75))
      draw([20 - swing * 34, 0, 0, 0, 0]); put(goal === null ? 0 : swing * 12)
    } else {
      draw(Dog.quiet); put(); wait -= passed
      if (wait < 0) { const [low, high] = room(); go(low + Math.random() * (high - low)) }
    }
    frame = requestAnimationFrame(step)
  }
  if (Dog.still) { x = footer.clientWidth / 2; draw(Dog.loud); put() }
  else {
    new IntersectionObserver(([seen]) => { cancelAnimationFrame(frame); if (seen.isIntersecting) { last = performance.now(); if (x < 0) go(footer.clientWidth / 2); frame = requestAnimationFrame(step) } }).observe(footer)
    const point = e => { const to = e.clientX - footer.getBoundingClientRect().left; if (Math.abs(to - x) > 60) { barking = 0; go(to) } }
    footer.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e) })
    footer.addEventListener('click', e => { point(e); if (goal === null) barking = Dog.round * 2 })
  }
}
