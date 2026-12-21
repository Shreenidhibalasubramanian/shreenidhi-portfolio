/* A folded ribbon of points. All coordinates are mathematical, with no patient data. */
(function () {
  'use strict';
  const {sin, cos, PI} = Math;
  const tau = PI * 2;
  const columns = 290;
  const lanes = 61;
  const colors = ['#7df6ee', '#65cee7', '#788ef6', '#8871f8', '#b490ff', '#e3b9ff', '#a8a2ff'];
  const palette = Array.from({length: 97}, (_,i) => {
    const n = Math.min(5,i >> 4), f = (i - 16*n)/16;
    const channel = (k,c) => parseInt(colors[k].slice(c,c+2),16);
    return '#' + [1,3,5].map(c => Math.round(channel(n,c)*(1-f) + channel(n+1,c)*f).toString(16).padStart(2,'0')).join('');
  });
  function ribbon(time, emit) {
    const bend = .38 * sin(time);
    const drift = .16 * sin(time * 2);
    for (let i = 0; i < columns; i++) {
      const t = i * tau / columns;
      const twist = 1.5*t + .92 + bend;
      const a = cos(t), b = sin(t);
      const rib = 177 + 31*cos(3*t-.35+drift);
      const height = 94*sin(2*t+.45+drift);
      const glow = .5 + .5*cos(t*3 + time*2);
      const shine = glow**8;
      const ct = cos(twist), st = sin(twist), ht = sin(t/2);
      for (let j = 0; j < lanes; j++) {
        const k = j / (lanes-1) * 2 - 1;
        const u = k*94;
        const r = rib + u*ct + 28*k*k*st*ht;
        const z = height + u*st - 28*k*k*ct*ht;
        const x = r*a*1.04, y = (r*b*.72 + z*.73);
        const depth = Math.max(.06, Math.min(1, .52 + (z-r*b*.57)/345));
        const x1 = 288 + (.912*x + .41*y);
        const y1 = 329 + (-.41*x + .912*y);
        const index = Math.max(0,Math.min(96,Math.round(16*((1+sin(t-.24+drift+.42*k*ht))*2.56 + .48*k*ht+.55))));
        const edge = (j%10 === 0);
        emit(x1, y1, (edge?1.56:.96)*(.72+depth*.51)+shine*.28, palette[index], .34 + depth*.4 + shine*.16 + (edge ? .08 : 0),i,j);
      }
    }
  }
  if (typeof module !== 'undefined') { module.exports = ribbon; return; }
  const canvas = document.querySelector('#ribbon');
  const control = document.querySelector('#motion');
  if (!canvas || !control) return;
  const c = canvas.getContext('2d');
  if (!c) return;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, elapsed = 0, last = 0, request;
  function paint() {
    c.clearRect(0,0,640,590);
    c.globalCompositeOperation = 'lighter';
    ribbon(elapsed*.00039, (x,y,r,col,alpha) => {
      c.globalAlpha = alpha;
      c.fillStyle = col;
      c.beginPath();
      c.arc(x,y,r,0,tau);
      c.fill();
    });
    c.globalAlpha = 1;
  }
  function size() {
    const width = Math.min(1440,Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2.5)));
    canvas.width = width;
    canvas.height = Math.round(width * 590 / 640);
    c.setTransform(width/640,0,0,width/640,0,0);
    paint();
  }
  function frame(now) {
    if (!last || now - last >= 1000/24) {
      if (last) elapsed += Math.min(80,now-last);
      last = now;
      paint();
    }
    request = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = 0;
    control.dataset.playing = String(playing);
    control.title = playing ? 'Pause animation' : 'Play animation';
    control.setAttribute('aria-label',control.title);
    if (playing && visible && !document.hidden) request = requestAnimationFrame(frame);
  }
  size();
  canvas.classList.add('ready');
  const still = document.querySelector('.plot img');
  if (still) still.hidden = true;
  control.hidden = false;
  control.addEventListener('click', () => { playing = !playing; sync(); });
  document.addEventListener('visibilitychange',sync);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
    playing = !e.matches;
    sync();
  });
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([entry])=>{visible = entry.isIntersecting; sync();}).observe(canvas);
  sync();
}());
