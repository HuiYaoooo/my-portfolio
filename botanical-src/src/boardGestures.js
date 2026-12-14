// The drawing is the only gesture surface. Positions stay in CSS pixels,
// so a second finger can join or leave a pan without moving the drawing.
export function bindBoardGestures(viewport, ratio, point, setZoomed) {
  const sheet = viewport.firstElementChild;
  const fingers = new Map();
  let bounds, fit, x, y, width, dragged, start, zoomed;
  const constrain = (offset, length, available) => length <= available
    ? (available - length) / 2
    : Math.min(0, Math.max(available - length, offset));

  function paint(nextWidth, left, top) {
    width = nextWidth;
    x = constrain(left, width, bounds.width);
    y = constrain(top, width / ratio, bounds.height);
    sheet.style.transform = `translate3d(${x}px,${y}px,0) scale(${width / fit})`;
    if (zoomed !== (width > fit + 1)) {
      zoomed = width > fit + 1;
      setZoomed(zoomed);
    }
  }
  function inspect([u,v]) {
    // Start at a useful reading scale, leaving room to zoom in for annotations.
    const w = Math.min(1800, Math.max(960, fit * 2.6));
    paint(w, bounds.width / 2 - u*w, bounds.height / 2 - v*w/ratio);
  }
  function toggle(at) {
    if (width > fit + 1) paint(fit,0,0);
    else inspect(at || [.5,.5]);
  }
  function measure() {
    const wasFit = width <= fit + 1;
    const focus = bounds && [(bounds.width/2-x)/width, (bounds.height/2-y)*ratio/width];
    bounds = viewport.getBoundingClientRect();
    fit = Math.min(bounds.width,bounds.height*ratio);
    sheet.style.width = fit + 'px';
    if (!focus) inspect(point);
    else if (wasFit) paint(fit,0,0);
    else paint(Math.max(fit,width),bounds.width/2-focus[0]*width,bounds.height/2-focus[1]*width/ratio);
  }
  function position(event) {
    return {x:event.clientX-bounds.left, y:event.clientY-bounds.top};
  }
  function gesture() {
    const [a,b] = fingers.values();
    if (!b) return {...a,distance:1};
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))};
  }
  function begin(event) {
    if (event.button !== 0 || fingers.size === 2) return;
    bounds = viewport.getBoundingClientRect();
    viewport.setPointerCapture(event.pointerId);
    start = position(event);
    fingers.set(event.pointerId,start);
    dragged = fingers.size > 1;
  }
  function move(event) {
    if (!fingers.has(event.pointerId)) return;
    const before = gesture();
    const p = position(event);
    if (!dragged && Math.hypot(p.x-start.x,p.y-start.y) < 5) return;
    dragged = true;
    fingers.set(event.pointerId,p);
    const after = gesture();
    const w = Math.max(fit, Math.min(2800,width * after.distance / before.distance));
    paint(w,after.x-(before.x-x)*w/width,after.y-(before.y-y)*w/width);
  }
  function end(event) {
    if (!fingers.delete(event.pointerId) || dragged || event.type !== 'pointerup') return;
    const p = position(event);
    if (p.x >= x && p.x <= x+width && p.y >= y && p.y <= y+width/ratio) {
      toggle([(p.x-x)/width,(p.y-y)*ratio/width]);
    }
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(viewport);
  const listeners = {pointerdown:begin,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for (const [type,fn] of Object.entries(listeners)) viewport.addEventListener(type,fn);
  return {toggle, dispose(){
    observer.disconnect();
    for (const [type,fn] of Object.entries(listeners)) viewport.removeEventListener(type,fn);
    sheet.style.removeProperty('transform');
    sheet.style.removeProperty('width');
  }};
}
