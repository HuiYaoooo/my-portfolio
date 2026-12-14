import { useEffect, useMemo, useRef, useState } from 'react';
import './inline-demo.css';
import { useLanguage } from './i18n.jsx';
import { ExternalArrow } from './ExternalArrow.jsx';
import { connectMealPreview } from './hihi-demo-bridge.js';

const IPHONE = { width: 511, height: 968 };

// Both existing demos use the same phone-stage / phone-device shell. Override
// only that shell, keeping the bezel asset, screen geometry and app UI intact.
const transparentShell = `
  :root, html, body, #root, .phone-stage, .phone-scale-box, .phone-device {
    background: transparent !important;
    background-color: transparent !important;
  }
  html, body, #root { width:100% !important; height:100% !important; margin:0 !important; padding:0 !important; }
  html { color-scheme:dark !important; }
  .phone-device, .device-screen { color-scheme:light !important; }
  body { min-width:0 !important; overflow:hidden !important; }
  .phone-stage { padding:0 !important; min-height:0 !important; width:100% !important; height:100% !important; display:grid !important; place-items:center !important; }
  .device-menu-bar { display:none !important; }
  .phone-scale-box { width:var(--portfolio-device-width) !important; height:var(--portfolio-device-height) !important; }
  .phone-device { transform:scale(1) !important; transform-origin:0 0 !important; }
`;

function localDemoSource(src, kind) {
  const defaultPath = kind === 'mood' ? '/mood-demo/index.html' : '/hihi-demo/index.html';
  try {
    const url = new URL(src || defaultPath, window.location.href);
    // Keep access same-origin so the existing demo's exterior can be made
    // transparent in development (proxy) and on the deployed portfolio.
    if (/^\/(?:hihi-demo|mood-demo)(?:\/|$)/.test(url.pathname)) return url.pathname + url.search + url.hash;
    return url.href;
  } catch { return defaultPath; }
}

export function InlineDemo({ src, title = 'Interactive demo', kind = 'hihi', phase, phaseRevision, onPhaseChange, writeEntry=false, onDismiss }) {
  const {t}=useLanguage();
  const container = useRef(null);
  const iframe = useRef(null);
  const frameCleanup = useRef(() => {});
  const mealPreview = useRef(null);
  const guided = kind === 'hihi' && Boolean(phase);
  const mealProps = useRef(null);
  mealProps.current = { phase, phaseRevision, onPhaseChange };
  const [width, setWidth] = useState(0);
  const [device, setDevice] = useState(IPHONE);
  const [version, setVersion] = useState(0);
  const source = useMemo(() => localDemoSource(src, kind), [src, kind]);
  const frameKey = `${source}-${version}`;
  const currentFrameKey = useRef(frameKey);
  currentFrameKey.current = frameKey;
  const [loadState, setLoadState] = useState(() => ({ key: frameKey, status: 'loading' }));
  const status = loadState.key === frameKey ? loadState.status : 'loading';
  const setStatus = next => {
    if (currentFrameKey.current === frameKey) setLoadState({ key: frameKey, status: next });
  };
  // The iframe load event can be delayed indefinitely on a lost connection.
  // Start the timeout on mount and keep the rest of the project readable.
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('unavailable'), 9000);
    return () => window.clearTimeout(timer);
  }, [frameKey, status]);

  useEffect(() => {
    if (guided) mealPreview.current?.go(phase, phaseRevision);
  }, [guided, phase, phaseRevision]);

  useEffect(() => {
    const element = container.current;
    const measure = () => setWidth(element?.getBoundingClientRect().width || 0);
    measure();
    const observer = new ResizeObserver(measure);
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status === 'external' || status === 'unavailable') frameCleanup.current();
    return () => { if (!iframe.current) frameCleanup.current(); };
  }, [status]);

  function prepareDemo(event) {
    if (event.currentTarget !== iframe.current) return;
    frameCleanup.current();
    let doc;
    try { doc = iframe.current?.contentDocument; }
    catch { setStatus('external'); return; }
    if (!doc || !doc.head || !doc.body || !doc.querySelector('#root')) {
      setStatus('unavailable');
      return;
    }

    const style = doc.createElement('style');
    style.dataset.portfolioDemoShell = 'true';
    style.textContent = transparentShell;
    doc.head.appendChild(style);
    let stopWatching = () => {};
    let stopEntry;
    if (kind === 'mood' && writeEntry) {
      const escape = event => {
        if (event.key==='Escape'&&!event.defaultPrevented)onDismiss?.();
      };
      doc.addEventListener('keydown',escape);
      const observer=new MutationObserver(openComposer);
      function openComposer(){
        const button=doc.querySelector('.flow-screen[data-flow-current="true"] .checkin-hero__copy button');
        if(button){observer.disconnect();button.click();}
      }
      observer.observe(doc.body,{childList:true,subtree:true});
      openComposer();
      stopEntry=()=>{observer.disconnect();doc.removeEventListener('keydown',escape);};
    }
    if (guided) {
      mealPreview.current = connectMealPreview(doc,
        next => mealProps.current.onPhaseChange?.(next), () => setStatus('unavailable'));
    }

    const fitPhone = () => {
      const phone = doc.querySelector('.phone-device, [data-testid="phone-frame"]');
      if (!phone) return false;
      const nativeWidth = Number.parseFloat(phone.style.width) || phone.offsetWidth || IPHONE.width;
      const nativeHeight = Number.parseFloat(phone.style.height) || phone.offsetHeight || IPHONE.height;
      const next = { width: nativeWidth, height: nativeHeight };
      doc.documentElement.style.setProperty('--portfolio-device-width', `${nativeWidth}px`);
      doc.documentElement.style.setProperty('--portfolio-device-height', `${nativeHeight}px`);
      setDevice(previous => previous.width === next.width && previous.height === next.height ? previous : next);
      mealPreview.current?.go(mealProps.current.phase, mealProps.current.phaseRevision);
      setStatus('ready');
      return true;
    };

    if (!fitPhone()) {
      const observer = new MutationObserver(() => {
        if (fitPhone()) observer.disconnect();
      });
      observer.observe(doc.documentElement, { childList: true, subtree: true });
      stopWatching = () => observer.disconnect();
    }
    frameCleanup.current = () => {
      frameCleanup.current = () => {};
      stopWatching();
      stopEntry?.();
      mealPreview.current?.dispose();
      mealPreview.current = null;
    };
  }

  const scale = width ? width / device.width : 1;
  const retry = () => { setStatus('loading'); setVersion(value => value + 1); };
  const unavailable = status === 'external' || status === 'unavailable';

  return <section className={`inline-demo inline-demo--${kind}`} aria-label={title} data-ready={status === 'ready'}>
    <div className="inline-demo-viewport" ref={container} style={{ aspectRatio: `${device.width} / ${device.height}` }}>
      {!unavailable && <iframe key={frameKey} ref={iframe} src={source} title={title}
        className={status === 'ready' ? 'is-ready' : ''}
        style={{ width: device.width, height: device.height, transform: `scale(${scale})` }}
        onLoad={prepareDemo} onError={() => setStatus('unavailable')}
        loading="eager" />}
      {status === 'loading' && <p className="inline-demo-status" role="status">{t('Loading demo…','正在载入演示…')}</p>}
      {unavailable && <div className="inline-demo-status" role="status">
        <p>{t('The demo couldn’t load.','演示暂时无法载入。')}</p>
        <button className="hh-retry" type="button" onClick={retry}>{t('Try again','重试')}</button>
        <a href={source} target="_blank" rel="noreferrer">{t('Open original app','打开原版应用')} <ExternalArrow /></a>
      </div>}
    </div>
    {!guided && <div className="inline-demo-tools"><button type="button" onClick={retry} aria-label={t(`Reset ${title}`,`重置 ${title}`)}>{t('RESET','重置')}</button><a href={source} target="_blank" rel="noreferrer">{t('OPEN DEMO','打开演示')} <ExternalArrow /></a></div>}
  </section>;
}
