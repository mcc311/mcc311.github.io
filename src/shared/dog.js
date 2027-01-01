// The dog from the app, drawn with the same lines and the same eight poses
export const Dog = (() => {
  const poses = [[20, .1, .95, -16, 0], [52, 0, .85, 10, 0], [64, .25, .85, -6, 0], [0, 1, 1.15, 14, 1], [-8, 1, 1.3, 28, 1], [0, .7, 1.35, -18, 0], [6, .4, 1.2, 16, 0], [10, .2, 1.05, -18, 0]]
  const quiet = [0, 0, 0, 0, 0], beat = 160
  const EAR = "M330 92C250 92 212 180 226 262C236 306 278 306 300 262C326 220 356 186 358 130C360 104 350 92 330 92Z"
  const torso = m => {
    const p = (a, b, c, d) => `${(a + (c - a) * m).toFixed(1)} ${(b + (d - b) * m).toFixed(1)}`
    return `M262 300C180 300 110 300 104 372C98 440 130 474 190 474L340 474C410 474 430 400 ${p(424, 290, 424, 322)}L${p(524, 266, 524, 322)}C${p(570, 262, 566, 322)} ${p(600, 210, 576, 272)} ${p(588, 168, 540, 256)}L${p(484, 212, 466, 216)}L584 152C620 128 598 76 556 86L464 110C440 76 400 62 352 62C220 62 190 220 262 300Z`
  }
  const leg = (x, y, fx, out, down) => `M${x} ${y + down}L${(x + fx) / 2 + out} ${(y + down + 588) / 2}L${fx} 588`
  // "big" has the colours of the app icon, the other one is the picture in the menu bar
  const parts = big => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${big ? `<g class="ink"><path class="leg1" stroke-width="94"/><path class="leg2" stroke-width="94"/><g class="up"><path class="tail" stroke-width="82"/><path class="body" stroke-width="52"/></g></g>` : ""}
    <g class="fur"><path class="leg1"/><path class="leg2"/><g class="up"><path class="tail"/>${big ? "" : '<path class="body edge"/>'}<path class="body skin"/></g></g>
    <g class="up face"><path class="lip"/><path class="ear" d="${EAR}"/><ellipse class="dot" cx="585" cy="95" rx="36" ry="31"/><circle class="dot" cx="438" cy="178" r="22"/><path class="brow" d="${big ? "M410 120L452 136" : "M404 116L456 138"}"/></g>
    <path class="barks" d="M650 66L684 30M626 304L672 336"/><g class="note"><ellipse cx="740" cy="226" rx="54" ry="42" transform="rotate(-20 740 226)"/><path d="M774 210V52C788 92 842 96 836 146"/></g></g>`
  function make(svg) {
    const big = svg.classList.contains("big"); svg.innerHTML = parts(big)
    const all = name => [...svg.querySelectorAll("." + name)], [legs1, legs2, tails, bodies, ups] = ["leg1", "leg2", "tail", "body", "up"].map(all)
    const lip = svg.querySelector(".lip"), barks = svg.querySelector(".barks"), note = svg.querySelector(".note")
    tails.forEach(tail => tail.setAttribute("d", big ? "M118 346C70 320 48 270 52 214" : "M112 352C16 330 4 214 84 196"))
    return ([down, mouth, size, shift, loud]) => {
      const knee = Math.max(0, down) * .7, shape = torso(mouth)
      legs1.forEach(l => l.setAttribute("d", leg(172, 470, 138, -knee, down))); legs2.forEach(l => l.setAttribute("d", leg(366, 466, 372, knee, down)))
      bodies.forEach(body => body.setAttribute("d", shape)); ups.forEach(up => up.setAttribute("transform", `translate(0 ${down})`))
      lip.setAttribute("d", `M484 212L${588 - 30 * mouth} ${171 + 16 * mouth}`); lip.style.opacity = mouth < .35 ? 1 : 0; barks.style.opacity = loud
      note.setAttribute("transform", `translate(${812 + shift} 185) scale(${size}) translate(-766 -160)`); note.style.opacity = size ? 1 : 0
    }
  }
  // Between two poses, for the big dog. The small one jumps from pose to pose, as it does on a Mac.
  function at(time, smooth) {
    const place = Math.max(0, time) / beat % poses.length, one = Math.floor(place), x = place - one, soft = x * x * (3 - 2 * x)
    return smooth ? poses[one].map((value, i) => i === 4 ? value : value + (poses[(one + 1) % poses.length][i] - value) * soft) : poses[one]
  }
  return { make, at, quiet, loud: poses[4], round: beat * poses.length, still: matchMedia("(prefers-reduced-motion: reduce)").matches }
})()
