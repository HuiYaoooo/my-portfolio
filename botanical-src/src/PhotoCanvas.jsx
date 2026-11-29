import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import { groupPhotoPlaces, positionPhotoPlaces } from './photoGeography.js';
import './photo-canvas.css';

const homePose = { x: 0, y: 0, z: 0 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function photoEdge(point, toward, print) {
  if (print.width === undefined) return point;
  const width = print.width * point.scale;
  const height = width / print.aspect;
  const x = toward.x - point.x;
  const y = toward.y - point.y;
  const distance = Math.hypot(x, y);
  if (!distance) return point;
  const perimeter = Math.max(Math.abs(x) / (width / 2), Math.abs(y) / (height / 2));
  const fraction = Math.min(.48, 1 / perimeter + 3 / distance);
  return { x: point.x + x * fraction, y: point.y + y * fraction };
}

function focusPose({ width, height, focal, prints }, index) {
  const print = prints[index];
  const fit = Math.min(width * (width < 701 ? .9 : .69), height * .65 * print.aspect);
  const distance = focal * print.width / fit;
  return { x: print.x, y: print.y + height * .025 * distance / focal, z: print.z - focal + distance };
}

export function PhotoCanvas({ photos, photoUrl, intro }) {
  const { t } = useLanguage();
  const space = useRef(null);
  const printNodes = useRef([]);
  const network = useRef(null);
  const lines = useRef([]);
  const markerNodes = useRef([]);
  const geography = useMemo(() => groupPhotoPlaces(photos), [photos]);
  const camera = useRef(null);
  const closeButton = useRef(null);
  const opener = useRef(null);
  const [selected, setSelected] = useState(null);
  const [loadedId, setLoadedId] = useState(null);

  useLayoutEffect(() => {
    const stage = space.current;
    const observatory = stage.closest('.observatory');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const { signal } = events;
    const look = { x: 0, y: 0 };
    const lookTarget = { x: 0, y: 0 };
    const velocity = { x: 0, y: 0 };
    let layout;
    let pose = { ...homePose };
    let destination = { ...homePose };
    let returnPose = { ...homePose };
    let selectedIndex = null;
    let focusMix = 0;
    let motion = null;
    let gesture = null;
    let suppressClickUntil = 0;
    let frame = 0;
    let previousTime = 0;

    function limitPan() {
      destination.x = clamp(destination.x, -layout.width * .59, layout.width * .59);
      destination.y = clamp(destination.y, -layout.height * .51, layout.height * .51);
    }

    function draw() {
      const { width, height, focal, prints } = layout;
      const projected = new Map();

      function project(point, focused = false) {
        if (projected.has(point)) return projected.get(point);
        const distance = focal + pose.z - point.z;
        const scale = focal / Math.max(focal * (focused ? .012 : .075), distance);
        const x = width / 2 + (point.x - pose.x - look.x) * scale;
        const y = height / 2 + (point.y - pose.y - look.y) * scale;
        const result = { x, y, scale, distance };
        projected.set(point, result);
        return result;
      }

      prints.forEach((print, index) => {
        const element = printNodes.current[index];
        if (!element) return;
        const focused = index === selectedIndex;
        const { x, y, scale, distance } = project(print, focused);
        const inFront = focused ? 1 : clamp((distance / focal - .10) / .20, 0, 1);
        const atmosphericDepth = 1 + Math.min(0, print.z / focal) * .32;
        const atFocus = focused ? 1 : atmosphericDepth * (1 - .69 * focusMix);
        element.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) scale(${scale.toFixed(4)})`;
        element.style.opacity = String(inFront * atFocus);
        element.style.visibility = distance < focal * .10 && !focused ? 'hidden' : 'visible';
      });

      network.current.style.opacity = String(1 - focusMix * .82);
      layout.labels.forEach((label, index) => {
        const element = markerNodes.current[index];
        const { x, y, distance } = project(label);
        element.style.opacity = String(clamp((distance / focal - .13) / .24, 0, 1));
        element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      });
      layout.lines.forEach((segment, index) => {
        const group = lines.current[index];
        const a = project(segment.from);
        const b = project(segment.to);
        group.style.opacity = String(clamp((Math.min(a.distance, b.distance) / focal - .13) / .24, 0, 1));
        const start = photoEdge(a, b, segment.from);
        const end = photoEdge(b, a, segment.to);
        group.firstElementChild.setAttribute('d', `M${start.x.toFixed(2)} ${start.y.toFixed(2)}L${end.x.toFixed(2)} ${end.y.toFixed(2)}`);
        const tip = group.lastElementChild;
        if (tip !== group.firstElementChild) {
          tip.setAttribute('cx', end.x.toFixed(2));
          tip.setAttribute('cy', end.y.toFixed(2));
        }
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function animate(now) {
      frame = 0;
      const dt = clamp((now - previousTime) / 1000, .001, .04);
      previousTime = now;
      if (motion) {
        const progress = clamp((now - motion.start) / motion.duration, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        for (const axis of ['x', 'y', 'z']) pose[axis] = motion.from[axis] + (destination[axis] - motion.from[axis]) * eased;
        if (progress < 1) pose.z += Math.sin(Math.PI * progress) * motion.lift;
        else motion = null;
      } else {
        if (!gesture && !reduceMotion.matches && Math.hypot(velocity.x, velocity.y) > 4) {
          destination.x += velocity.x * dt;
          destination.y += velocity.y * dt;
          const damping = Math.exp(-7.5 * dt);
          velocity.x *= damping;
          velocity.y *= damping;
          limitPan();
        }
        const blend = reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 15);
        for (const axis of ['x', 'y', 'z']) pose[axis] += (destination[axis] - pose[axis]) * blend;
      }
      const lookBlend = reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 10);
      look.x += (lookTarget.x - look.x) * lookBlend;
      look.y += (lookTarget.y - look.y) * lookBlend;
      const desiredFocus = selectedIndex === null ? 0 : 1;
      focusMix += (desiredFocus - focusMix) * lookBlend;
      draw();
      const residual = Math.hypot(destination.x - pose.x, destination.y - pose.y, destination.z - pose.z,
        lookTarget.x - look.x, lookTarget.y - look.y);
      if (motion || residual > .05 || Math.abs(desiredFocus - focusMix) > .003
        || (!gesture && !reduceMotion.matches && Math.hypot(velocity.x, velocity.y) > 4)) {
        schedule();
      }
    }

    function moveTo(target, duration, lift = 0) {
      velocity.x = velocity.y = 0;
      destination = { ...target };
      motion = reduceMotion.matches ? null : { from: { ...pose }, start: performance.now(), duration, lift };
      schedule();
    }

    function measure() {
      const bounds = stage.getBoundingClientRect();
      const filter = stage.parentElement?.querySelector('.photography-city-filter');
      const controls = stage.querySelector('.photo-space-controls');
      const navigation = observatory.querySelector('.section-navigation');
      const top = Math.min(bounds.height * .39, (filter?.getBoundingClientRect().bottom ?? 142) - bounds.top + 22);
      const bottom = Math.max(top + bounds.height * .28,
        Math.min(controls.getBoundingClientRect().top, navigation?.getBoundingClientRect().top ?? bounds.bottom) - bounds.top - 13);
      layout = positionPhotoPlaces(photos, geography, bounds.width, bounds.height, top, bottom);
      layout.prints.forEach((print, index) => {
        const element = printNodes.current[index];
        element.style.width = `${print.width}px`;
        element.style.setProperty('--photo-layer', String(100 + Math.round(print.z / layout.focal * 80)));
      });
      if (selectedIndex !== null) {
        destination = focusPose(layout, selectedIndex);
        pose = { ...destination };
        motion = null;
      } else {
        limitPan();
      }
      draw();
    }

    camera.current = {
      focus(index) {
        const wasFocused = selectedIndex !== null;
        if (!wasFocused) returnPose = { ...pose };
        selectedIndex = index;
        lookTarget.x = lookTarget.y = 0;
        moveTo(focusPose(layout, index), wasFocused ? 880 : 750, wasFocused ? layout.focal * .25 : 0);
      },
      back() {
        selectedIndex = null;
        moveTo(returnPose, 680);
      },
      reset() {
        lookTarget.x = lookTarget.y = 0;
        moveTo(homePose, 580);
      },
      step(dx, dy) {
        motion = null;
        destination.x += layout.width * dx;
        destination.y += layout.height * dy;
        limitPan();
        schedule();
      },
    };

    function isControl(target) {
      return target.closest('a, button:not(.photo-space-print), .photo-space-controls');
    }

    observatory.addEventListener('pointerdown', event => {
      if (selectedIndex !== null || gesture || !event.isPrimary || event.button !== 0 || isControl(event.target)) return;
      motion = null;
      velocity.x = velocity.y = 0;
      suppressClickUntil = 0;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX,
        startY: event.clientY, time: event.timeStamp, dragging: false };
    }, { signal });

    observatory.addEventListener('pointermove', event => {
      if (selectedIndex !== null) return;
      if (gesture?.id === event.pointerId) {
        if (!gesture.dragging) {
          const threshold = event.pointerType === 'touch' ? 9 : 6;
          if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < threshold) return;
          gesture.dragging = true;
          observatory.setPointerCapture(event.pointerId);
          stage.dataset.dragging = '';
          lookTarget.x = lookTarget.y = 0;
        }
        const dx = gesture.x - event.clientX;
        const dy = gesture.y - event.clientY;
        const elapsed = Math.max(.01, (event.timeStamp - gesture.time) / 1000);
        destination.x += dx * .9;
        destination.y += dy * .9;
        velocity.x = clamp(dx / elapsed * .55, -1200, 1200);
        velocity.y = clamp(dy / elapsed * .55, -1000, 1000);
        gesture.x = event.clientX;
        gesture.y = event.clientY;
        gesture.time = event.timeStamp;
        limitPan();
        schedule();
      } else if (event.pointerType === 'mouse' && !reduceMotion.matches) {
        const bounds = stage.getBoundingClientRect();
        lookTarget.x = (event.clientX - bounds.left - layout.width / 2) * .072;
        lookTarget.y = (event.clientY - bounds.top - layout.height / 2) * .095;
        schedule();
      }
    }, { signal });

    function endPan(event) {
      if (gesture?.id !== event.pointerId) return;
      if (gesture.dragging) {
        suppressClickUntil = performance.now() + 320;
        delete stage.dataset.dragging;
        if (event.type !== 'pointerup' || event.timeStamp - gesture.time > 80) velocity.x = velocity.y = 0;
        schedule();
      }
      gesture = null;
    }
    observatory.addEventListener('pointerup', endPan, { signal });
    observatory.addEventListener('pointercancel', endPan, { signal });
    observatory.addEventListener('lostpointercapture', endPan, { signal });
    observatory.addEventListener('pointerleave', () => {
      lookTarget.x = lookTarget.y = 0;
      schedule();
    }, { signal });
    observatory.addEventListener('click', event => {
      if (event.detail && performance.now() < suppressClickUntil && event.target.closest('.photo-space-print')) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    }, { signal, capture: true });
    observatory.addEventListener('wheel', event => {
      if (selectedIndex !== null || event.ctrlKey || isControl(event.target)) return;
      event.preventDefault();
      motion = null;
      velocity.x = velocity.y = 0;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? layout.height : 1;
      destination.z = clamp(destination.z + event.deltaY * units * .66, -.33 * layout.focal, .66 * layout.focal);
      schedule();
    }, { signal, passive: false });

    measure();
    if (intro && !reduceMotion.matches) {
      pose = { x: -.035 * layout.width, y: .025 * layout.height, z: .19 * layout.focal };
      draw();
      moveTo(homePose, 950);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    const filter = stage.parentElement?.querySelector('.photography-city-filter');
    if (filter) observer.observe(filter);
    return () => {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      camera.current = null;
    };
  }, [photos, geography, intro]);

  const isFocused = selected !== null;
  useLayoutEffect(() => {
    if (isFocused) closeButton.current?.focus({ preventScroll: true });
    else opener.current?.focus({ preventScroll: true });
  }, [isFocused]);

  function open(index, button) {
    if (button) opener.current = button;
    setSelected(index);
    camera.current?.focus(index);
  }

  function close() {
    setSelected(null);
    camera.current?.back();
  }

  function move(direction) {
    open((selected + direction + photos.length) % photos.length);
  }

  return <div className="photo-space" ref={space} data-focused={isFocused ? '' : undefined}
    onKeyDown={event => {
      if (isFocused && event.key === 'Escape') { event.preventDefault(); close(); return; }
      const horizontal = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      const vertical = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
      if (!horizontal && !vertical) return;
      event.preventDefault();
      if (isFocused) move(horizontal || vertical);
      else camera.current?.step(horizontal * .13, vertical * .13);
    }}>
    <div className="photo-space-stage" role="group" aria-label={t('Photographs by location', '按地点排列的摄影集')}>
      {isFocused && <div className="photo-space-dismiss" aria-hidden="true" onClick={close} />}
      <svg ref={network} className="photo-geography" aria-hidden="true">
        {geography.lines.map(({ trunk }, index) => <g key={index} ref={node => { lines.current[index] = node; }}>
          <path className={trunk ? 'photo-geography-trunk' : 'photo-geography-branch'} />
          {!trunk && <circle className="photo-geography-tip" />}
        </g>)}
        {geography.locations.map(({ id, photo }, index) => {
          const left = id === 'switzerland' || id === 'italy';
          return <g key={id} ref={node => { markerNodes.current[index] = node; }}>
            <circle className="photo-geography-node" />
            <text className="photo-geography-label" x={left ? -9 : 9} y={left ? -7 : 4}
              textAnchor={left ? 'end' : 'start'}>{t(photo.cityEn, photo.cityZh)}</text>
          </g>;
        })}
      </svg>
      {photos.map((photo, index) => {
        const active = selected === index;
        return <button type="button" className="photo-space-print" key={photo.id}
          ref={node => { printNodes.current[index] = node; }}
          data-selected={active ? '' : undefined}
          aria-label={t(`Open ${photo.labelEn}`, `打开 ${photo.labelZh}`)}
          tabIndex={isFocused ? -1 : undefined}
          aria-hidden={isFocused && !active ? true : undefined}
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
          onClick={event => { if (!isFocused) open(index, event.currentTarget); }}>
          <img className="photo-space-image" src={photoUrl(photo.ring)} alt={t(photo.altEn, photo.altZh)}
            width={photo.ringWidth} height={photo.ringHeight} decoding="async" draggable={false} />
          {active && <img className={`photo-space-image photo-space-image--large ${loadedId === photo.id ? 'is-loaded' : ''}`}
            src={photoUrl(photo.large)} alt="" width={photo.width} height={photo.height} decoding="async"
            draggable={false} onLoad={() => setLoadedId(photo.id)} />}
        </button>;
      })}
    </div>
    <div className="photo-space-controls">
      {isFocused ? <>
        <button type="button" onClick={() => move(-1)} aria-label={t('Previous photograph', '上一张照片')}>←</button>
        <span aria-live="polite">{t(photos[selected].labelEn, photos[selected].labelZh)}</span>
        <button type="button" onClick={() => move(1)} aria-label={t('Next photograph', '下一张照片')}>→</button>
        <button type="button" ref={closeButton} onClick={close} aria-label={t('Close photograph', '关闭照片')}>×</button>
      </> : <>
        <p className="photo-space-hint--desktop">{t('Drag to explore · Scroll to move closer', '拖动浏览 · 滚动拉近')}</p>
        <p className="photo-space-hint--touch">{t('Drag to explore · Tap to get closer', '拖动浏览 · 轻点拉近')}</p>
        <button type="button" onClick={() => camera.current?.reset()}>{t('Reset view', '回到起点')}</button>
      </>}
    </div>
  </div>;
}
