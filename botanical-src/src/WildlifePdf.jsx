import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { prepareEngine, pagesToWarm } from './pdfEngine.js';
import { useMobileMedia } from './useMobileMedia.js';
import pdfPages from './content/pdf-pages.json';
import { useLanguage } from './i18n.jsx';
import { ExternalArrow } from './ExternalArrow.jsx';
import './wildlife-pdf.css';

// Keep one task per page/size so a click can reuse a speculative download.
function renderFrame(document, number, pixelWidth) {
  let load, render, cancelled = false;
  function closePage() {
    const task = load;
    load = null;
    return task?.destroy().catch(() => {});
  }
  const promise = (async () => {
    try {
      if (document.pageUrls) {
        load = document.pdfjs.getDocument({
          url: document.pageUrls[number - 1], worker: document.worker,
          disableRange: true, useSystemFonts: true,
        });
      }
      const source = load ? await load.promise : document;
      if (cancelled) return null;
      const page = await source.getPage(document.pageUrls ? 1 : number);
      if (cancelled) return null;
      const size = page.getViewport({scale: pixelWidth / page.getViewport({scale: 1}).width});
      const canvas = window.document.createElement('canvas');
      canvas.width = Math.ceil(size.width);
      canvas.height = Math.ceil(size.height);
      render = page.render({canvas, canvasContext: canvas.getContext('2d', {alpha: false}), viewport: size});
      await render.promise;
      page.cleanup();
      return cancelled ? null : {number, canvas};
    } finally {
      render = null;
      await closePage();
    }
  })();
  return {number, pixelWidth, promise, cancel() {
    cancelled = true;
    render?.cancel();
    closePage();
  }};
}

// Load only the sheet being inspected, using the same lossless PDFs and worker as the reader.
export async function renderBoard(src, number, width) {
  const engine = await prepareEngine();
  return renderFrame({...engine, pageUrls:pdfPages[src].pages}, number, width);
}

function PdfSheet({frame, title, phase = '', onAnimationEnd}) {
  const {t} = useLanguage();
  const holder = useRef(null);
  useLayoutEffect(() => {
    holder.current.replaceChildren(frame.canvas);
  }, [frame]);
  return <div ref={holder} className={`wildlife-pdf-sheet ${phase}`} data-page={frame.number}
    role="img" aria-hidden={phase === 'is-leaving' || undefined}
    aria-label={t(`${title}, page ${frame.number}`, `${title}，第 ${frame.number} 页`)}
    onAnimationEnd={onAnimationEnd} />;
}

export function InlinePdf({src,cover,title,originalApp,direction='horizontal',presentation='pages',initialOpen=false}) {
  const {t}=useLanguage();
  const mobile=useMobileMedia();
  const vertical=direction==='vertical',poster=presentation==='poster';
  const [opened,setOpened]=useState(poster||initialOpen),[pdf,setPdf]=useState(null),[page,setPage]=useState(1);
  const [width,setWidth]=useState(0),[error,setError]=useState('');
  const [retry,setRetry]=useState(0),[frameRetry,setFrameRetry]=useState(0),[expanded,setExpanded]=useState(false);
  const [display,setDisplay]=useState({current:null,previous:null});
  const viewport=useRef(null),readerRef=useRef(null),jobs=useRef(new Map());
  const pixelWidth=Math.min(2600, Math.round(width * Math.min(window.devicePixelRatio || 1, 2)));

  useEffect(()=>{if(poster)setOpened(true);},[poster]);

  // Warm only the reader engine while the cover is visible. PDF bytes remain
  // on demand; visiting one project never downloads the complete portfolio.
  useEffect(()=>{
    if(mobile)return;
    const timer=setTimeout(()=>prepareEngine().catch(()=>{}),180);
    return()=>clearTimeout(timer);
  },[mobile]);

  useEffect(()=>{
    if(!opened)return;
    let cancelled=false,task;
    setError('');setPdf(null);setPage(1);setDisplay({current:null,previous:null});
    (async()=>{
      const {pdfjs,worker}=await prepareEngine();
      if(cancelled)return;
      const pageUrls=pdfPages[src]?.pages;
      if(pageUrls?.length){setPdf({numPages:pageUrls.length,pageUrls,pdfjs,worker});return;}
      task=pdfjs.getDocument({url:src,worker,disableAutoFetch:true,disableStream:true,rangeChunkSize:1048576,useSystemFonts:true});
      const document=await task.promise;
      if(!cancelled)setPdf(document);
    })().catch(cause=>{if(!cancelled){console.error('PDF loading failed',cause);setError('The portfolio could not load. Please try again.');}});
    return()=>{cancelled=true;task?.destroy().catch(()=>{});for(const job of jobs.current.values())job.cancel();jobs.current.clear();};
  },[opened,src,retry]);

  useLayoutEffect(()=>{
    if(!opened||!viewport.current)return;
    const element=viewport.current;
    // Render once at full phone width so expanding the reader reuses its
    // existing pixels and in-flight PDF page instead of requesting it twice.
    const measure=()=>setWidth(mobile?window.innerWidth:Math.round(element.clientWidth));
    measure();
    const observer=new ResizeObserver(measure);observer.observe(element);
    return()=>observer.disconnect();
  },[opened,expanded,mobile]);

  useEffect(() => {
    if (!pdf || !pixelWidth) return;
    let current = true;
    const cache = jobs.current;
    for (const [number, job] of cache) {
      if (job.pixelWidth !== pixelWidth || Math.abs(number - page) > 1) {
        cache.delete(number);
        job.cancel();
      }
    }
    function loadPage(number) {
      if (cache.has(number)) return cache.get(number).promise;
      const job = renderFrame(pdf, number, pixelWidth);
      cache.set(number, job);
      job.promise.catch(() => { if (cache.get(number) === job) cache.delete(number); });
      return job.promise;
    }
    setError('');
    loadPage(page).then(frame => {
      if (!current || !frame) return;
      const animate = !poster && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setDisplay(last => {
        if (last.current === frame) return last;
        return {current: frame, previous: animate && last.current?.number !== page ? last.current : null};
      });
      // Only warm neighbours after the requested page is ready.
      if (!poster) {
        for (const number of pagesToWarm(page, mobile)) {
          if (number > 0 && number <= pdf.numPages) loadPage(number).catch(() => {});
        }
      }
    }).catch(cause => {
      if (!current) return;
      console.error('PDF rendering failed', cause);
      setError('This page could not render. Please try again.');
    });
    return () => { current = false; };
  }, [pdf, page, pixelWidth, poster, frameRetry, mobile]);

  function step(delta) {
    if (!pdf || poster) return;
    setPage(last => Math.max(1, Math.min(pdf.numPages, last + delta)));
  }

  const onKeyDown=event=>{
    if(event.key==='Escape'&&expanded){event.preventDefault();setExpanded(false);return;}
    if(!poster&&event.key===(vertical?'ArrowDown':'ArrowRight')){event.preventDefault();step(1);}
    if(!poster&&event.key===(vertical?'ArrowUp':'ArrowLeft')){event.preventDefault();step(-1);}
    if(event.key==='Tab'&&expanded){const targets=readerRef.current?.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]');if(!targets?.length)return;const first=targets[0],last=targets[targets.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  };

  const [inlineHeight,setInlineHeight]=useState(0);
  function toggleExpanded(){
    if(mobile&&!expanded)setInlineHeight(readerRef.current.getBoundingClientRect().height);
    setExpanded(!expanded);
  }
  const wasExpanded=useRef(false);
  useEffect(()=>{if(expanded)readerRef.current?.focus();else if(wasExpanded.current)readerRef.current?.querySelector('[data-expand-portfolio]')?.focus({preventScroll:true});wasExpanded.current=expanded;},[expanded]);
  useEffect(()=>{if(pdf&&opened&&!poster)viewport.current?.focus({preventScroll:true});},[pdf,opened,poster]);
  const busy = !error && display.current?.number !== page;
  const backward = display.previous && display.current.number < display.previous.number;
  function finishTurn() {
    setDisplay(last => last.current === display.current ? {...last, previous:null} : last);
  }
  function retryPage() {
    setError('');
    if (pdf) setFrameRetry(value => value + 1);
    else setRetry(value => value + 1);
  }
  const reader=<section ref={readerRef} className={`wildlife-pdf wildlife-pdf--${direction} ${poster?'wildlife-pdf--poster':''} ${expanded?'is-expanded':''}`} role={expanded?'dialog':undefined} aria-modal={expanded||undefined} aria-label={t(`${title} portfolio reader`,`${title} 作品集阅读器`)} tabIndex={expanded?-1:undefined} onKeyDown={onKeyDown}>
    <div className="wildlife-pdf-actions">
      {opened&&<button type="button" onClick={toggleExpanded} data-expand-portfolio aria-label={expanded?t('Return to side-by-side layout','返回并排布局'):t('Expand portfolio','展开作品集')}>{expanded?t('MINIMIZE −','收起 −'):t('EXPAND +','展开 +')}</button>}
      <a href={src} target="_blank" rel="noreferrer">{t('ORIGINAL PDF','原始 PDF')} <ExternalArrow /></a>
      {originalApp&&<a className="original-app-link" href={originalApp} target="_blank" rel="noreferrer">{t('ORIGINAL APP','原版 App')} <ExternalArrow /></a>}
    </div>
    {!opened?<button className="wildlife-pdf-cover" type="button" aria-label={t(`Read ${title} PDF`,`阅读 ${title} PDF`)} onPointerEnter={()=>prepareEngine().catch(()=>{})} onFocus={()=>prepareEngine().catch(()=>{})} onClick={()=>setOpened(true)}><img src={cover} alt={t(`${title} portfolio cover`,`${title} 作品集封面`)} draggable="false" /><span>{t('OPEN PORTFOLIO','打开作品集')} <b>+</b></span></button>:<>
      <div className="wildlife-pdf-window">
      <div ref={viewport} className="wildlife-pdf-stage" data-backward={backward || undefined}
        tabIndex={0} role="region" aria-busy={busy} aria-label={t(`${title} PDF pages`,`${title} PDF 页面`)}>
        {display.previous && <PdfSheet key={display.previous.number} frame={display.previous} title={title} phase="is-leaving" />}
        {display.current ? <PdfSheet key={display.current.number} frame={display.current} title={title}
          phase={display.previous ? 'is-entering' : ''} onAnimationEnd={finishTurn} /> :
          !mobile && <img className="wildlife-pdf-preview" src={cover} alt="" draggable="false" />}
      </div>
      {busy && <span className="wildlife-pdf-feedback" role="status">{poster
        ? t('Loading full-resolution poster…','正在载入高清海报…')
        : t(`Loading page ${page}…`,`正在载入第 ${page} 页…`)}</span>}
      {error && <div className="wildlife-pdf-feedback is-error" role="alert">
        <span>{t(error,pdf?'当前页未能显示，请重试。':'作品集未能载入，请重试。')}</span>
        <button type="button" onClick={retryPage}>{t('TRY AGAIN','重试')}</button>
      </div>}
      {pdf&&!error&&!poster&&<div className="wildlife-pdf-hit-zones"><button className="wildlife-pdf-turn-zone is-previous" type="button" aria-label={t(`Click ${vertical?'upper':'left'} half for previous page of ${title}`,`点击${vertical?'上半':'左半'}区域查看 ${title} 上一页`)} title={vertical?t('Previous page · click upper half','上一页 · 点击上半区域'):t('Previous page · click left half','上一页 · 点击左半区域')} disabled={page===1} onClick={()=>step(-1)} /><button className="wildlife-pdf-turn-zone is-next" type="button" aria-label={t(`Click ${vertical?'lower':'right'} half for next page of ${title}`,`点击${vertical?'下半':'右半'}区域查看 ${title} 下一页`)} title={vertical?t('Next page · click lower half','下一页 · 点击下半区域'):t('Next page · click right half','下一页 · 点击右半区域')} disabled={page===pdf.numPages} onClick={()=>step(1)} /></div>}
      </div>
      {pdf&&!poster&&<div className="wildlife-pdf-controls"><button type="button" aria-label={t(`Previous page of ${title}`,`${title} 上一页`)} disabled={page===1} onClick={()=>step(-1)}>{vertical?'↑':'←'}</button><span aria-live="polite">{String(page).padStart(2,'0')} / {String(pdf.numPages).padStart(2,'0')}</span><button type="button" aria-label={t(`Next page of ${title}`,`${title} 下一页`)} disabled={page===pdf.numPages} onClick={()=>step(1)}>{vertical?'↓':'→'}</button></div>}
    </>}
  </section>;
  if(!expanded)return reader;
  // Leave the article at the same reading position while the reader is portalled.
  return <>{mobile&&<div aria-hidden="true" style={{height:inlineHeight}}/>}{createPortal(reader,document.body)}</>;
}
