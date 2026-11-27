const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const button = document.querySelector('figcaption button');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = preference.matches;
let visible = true;
let frame = 0;
let phase = 0;
let last = 0;
let tilt = 0;
let target = 0;

// Sample a torus knot, wrapping each cross section in a fine luminous ring.
const tau = Math.PI * 2;
function center(t) {
  const r = 1 + .42 * Math.cos(3*t);
  return [r*Math.cos(2*t), r*Math.sin(2*t), .62*Math.sin(3*t)];
}
const rings = Array.from({length:180}, (_, i) => {
  const t = tau*i/180;
  const p = center(t);
  const next = center(t+.001);
  const d = next.map((v,j) => v-p[j]);
  const length = Math.hypot(...d);
  const [x,y,z] = d.map(v => v/length);
  const h = Math.hypot(x,y);
  return Array.from({length:25}, (_, j) => {
    const a = .25*Math.cos(tau*j/24), b = .25*Math.sin(tau*j/24);
    return [p[0]-a*y/h-b*z*x/h,p[1]+a*x/h-b*z*y/h,p[2]+b*h];
  });
});
function paint() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1,2);
  const w = Math.round(width*ratio), h = Math.round(height*ratio);
  if (canvas.width !== w || canvas.height !== h) {canvas.width=w;canvas.height=h;}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  const roll = -.53 + phase, pitch = .65 + tilt;
  const scale = Math.min(width,height)*.27;
  const projected = rings.map((ring,i) => {
    const points = ring.map(([x,y,z]) => {
      const u = x*Math.cos(roll)-y*Math.sin(roll);
      const v = x*Math.sin(roll)+y*Math.cos(roll);
      return [width/2+u*scale,height/2+(v*Math.cos(pitch)-z*Math.sin(pitch))*scale,v*Math.sin(pitch)+z*Math.cos(pitch)];
    });
    return {points,depth:points[0][2],i};
  }).sort((a,b)=>a.depth-b.depth);
  for (const {points,depth,i} of projected) {
    ctx.beginPath();
    points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle = 'hsl('+ (290+85*(.5+.5*Math.sin(i*tau/180+phase))) +' 88% '+(64+depth*10)+'%)';
    ctx.lineWidth = Math.max(.8,scale*.012);
    ctx.stroke();
  }
}
function tick(now) {
  phase += Math.min(now-last,48)*.00011;
  last = now;
  tilt += (target-tilt)*.045;
  paint();
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  button.hidden = false;
  button.textContent = paused ? 'Play motion' : 'Pause motion';
  button.removeAttribute('aria-pressed');
  last = performance.now();
  paint();
  if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
}
button.onclick = () => {paused = !paused;sync();};
preference.onchange = () => {paused = preference.matches;sync();};
canvas.onpointermove = event => {target = (event.offsetX/canvas.clientWidth-.5)*.8;};
canvas.onpointerleave = () => {target = 0;};
new ResizeObserver(paint).observe(canvas);
new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync();}).observe(canvas);
document.addEventListener('visibilitychange', sync);
sync();
