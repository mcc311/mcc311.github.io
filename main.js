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
