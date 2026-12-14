import { useEffect, useRef, useState } from 'react';
import { useMobileMedia } from './useMobileMedia.js';
import { bindBoardGestures } from './boardGestures.js';
import { useLanguage } from './i18n.jsx';
import { ExternalArrow } from './ExternalArrow.jsx';
import water from './media/floodplain/water-section.webp';
import waterSmall from './media/floodplain/water-section-small.webp';
import './floodplain-story.css';

const titles=[
  ['Waste trade and health risks','废塑料贸易与健康风险'],
  ['Flooding along the Pampanga River','邦板牙河沿岸的洪水'],
  ['Living conditions and water culture','居住条件与水文化'],
  ['Hydrology and flood hydraulics','水文与洪水水力分析'],
  ['Overlapping risks in San Simon','San Simon 的洪水、生态与聚落风险'],
  ['Community resilience and circularity','社区韧性与资源循环'],
  ['Overall strategy','总体策略'],['Master plan','总平面图'],
  ['The community factory','社区回收工厂'],['Housing','居住模式'],
  ['Emergency housing','应急居住方案'],['Vegetated sediment control corridor','植被固沙廊道'],
  ['A digital platform for collaboration','多阶段协作数字平台']
];
const files=import.meta.glob('./media/floodplain/board-*.webp',{eager:true,import:'default'});
const drawings=Object.fromEntries(titles.map((label,index)=>{
  const page=index+1, id=String(page).padStart(2,'0');
  return [page,{page,label,alt:label,width:1700,height:830,src:files['./media/floodplain/board-'+id+'.webp']}];
}));
drawings.water={src:water,width:2500,height:1005,small:waterSmall,smallWidth:1440,size:'68vw',
  label:['Water section','水系统剖面'],
  alt:['Section from the houses on the left, through a settling pond and reservoir, to irrigated fields on the right.','剖面从左侧的住宅，经沉砂池和蓄水池，延伸至右侧的灌溉农田。']};

const sites = [
  {x:32,y:66, outline:'M280 368 316 278 372 278 357 368 357 406 280 406Z', label:['Settling pond','沉砂池'], text:[
    'Runoff from the neighborhood enters a shallow pond first. Slowing the water here gives sediment a place to settle before it reaches the reservoir.',
    '街区径流先汇入较浅的前池。水流在这里减速，泥沙沉降后，水再进入蓄水池。',
  ]},
  {x:51,y:64, outline:'M405 385 415 251 638 251 702 357 702 455 405 455Z', label:['Reservoir','蓄水池'], text:[
    'The reservoir holds water between the homes and the fields. Planted wetlands help filter it before reuse.',
    '蓄水池位于聚落与农田之间，暂存来水。人工湿地借助植被过滤水体，为后续回用做准备。',
  ]},
  {x:80,y:66, outline:'M741 375 781 375 806 346 998 346 M805 346 691 246 596 124 M988 346 730 124', label:['Irrigation network','灌溉管网'], text:[
    'Gates and pumps control the release of stored water. Pipes carry it back to the fields for irrigation.',
    '闸门和水泵调节出水量，灌溉管线把储存的水送回农田。',
  ]},
];

function pointOnImage(event) {
  if(!event.detail)return [.5,.5];
  const r=event.currentTarget.getBoundingClientRect();
  return [(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height];
}

function Drawing({id,zoom,children}) {
  const {t}=useLanguage();
  const {src,small,smallWidth,size,label,alt,width,height,page}=drawings[id];
  const mobile=useMobileMedia();
  const surface=useRef(null);
  const [near,setNear]=useState(page===1);
  useEffect(()=>{
    if(!mobile||near)return;
    if(!('IntersectionObserver' in window)){setNear(true);return;}
    // Browser lazy-loading thresholds can fetch nearly all thirteen sheets on
    // a phone. Reserve the space and fetch just one board beyond the reader.
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){setNear(true);observer.disconnect();}
    },{root:surface.current.closest('.content-view'),rootMargin:'240px 0px'});
    observer.observe(surface.current);
    return ()=>observer.disconnect();
  },[mobile,near]);
  return <figure className="fp-drawing" ref={surface}>
    <div className="fp-surface">
      <button className="fp-image" style={mobile?{aspectRatio:width/height}:undefined} type="button" onClick={event=>zoom({id,point:pointOnImage(event)})}
        aria-label={t('Enlarge ','放大')+t(...label)} aria-haspopup="dialog">
        {(!mobile||near)&&<img src={small||src} srcSet={small&&small+' '+smallWidth+'w, '+src+' '+width+'w'}
          sizes={size&&'(max-width:860px) 90vw, '+size} width={width} height={height}
          alt={t(...alt)} loading={mobile||page===1?'eager':'lazy'}
          decoding={mobile?'async':undefined} fetchPriority={mobile&&page===1?'high':undefined}/>}
      </button>
      {children}
    </div>
    <button className="fp-enlarge" onClick={()=>zoom({id})} aria-haspopup="dialog" aria-label={t('Enlarge ','放大')+t(...label)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 6V1H6 M10 1H15V6 M1 10V15H6 M10 15H15V10"/></svg>
    </button>
  </figure>;
}

function DrawingView({id,point=[.5,.5],close,pdf}) {
  const {t}=useLanguage();
  const dialog=useRef(null), scroll=useRef(null), layer=useRef(null), pan=useRef(null);
  const mobile=useMobileMedia();
  const gestures=useRef(null);
  const [full,setFull]=useState(true);
  const [failed,setFailed]=useState(false);
  const {src,label,alt,width,height,page}=drawings[id];
  useEffect(()=>{
    const node=dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  useEffect(()=>{
    if(!mobile){center(...point);return;}
    const node=scroll.current;
    node.scrollTo(0,0);
    gestures.current=bindBoardGestures(node,width/height,point,setFull);
    return ()=>{gestures.current.dispose();gestures.current=null;};
  },[mobile]);
  useEffect(()=>{
    if(!page)return;
    let cancelled=false, job;
    const target=layer.current;
    async function enhance(){
      const {renderBoard}=await import('./WildlifePdf.jsx');
      if(cancelled)return;
      job=await renderBoard(pdf,page,mobile?4200:5100);
      if(cancelled)job.cancel();
      const frame=await job.promise;
      if(!cancelled&&frame)target.appendChild(frame.canvas);
    }
    enhance().catch(()=>{if(!cancelled)setFailed(true);});
    return ()=>{cancelled=true;job?.cancel();target.replaceChildren();};
  },[page,pdf]);
  function center(x,y) {
    const node=scroll.current;
    if(node)node.scrollTo(x*node.scrollWidth-node.clientWidth/2,y*node.scrollHeight-node.clientHeight/2);
  }
  function resize(x=.5,y=.5) {
    if(gestures.current){gestures.current.toggle();return;}
    setFull(!full);
    if(!full)requestAnimationFrame(()=>center(x,y));
  }
  function start(e){
    pan.current=null;
    if(!full||e.pointerType!=='mouse'||e.button!==0)return;
    pan.current={x:e.clientX,y:e.clientY,l:scroll.current.scrollLeft,t:scroll.current.scrollTop};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e){
    if(!e.currentTarget.hasPointerCapture(e.pointerId)||!pan.current)return;
    const p=pan.current, dx=e.clientX-p.x, dy=e.clientY-p.y;
    if(Math.abs(dx)+Math.abs(dy)>4)p.dragged=true;
    if(p.dragged)scroll.current.scrollTo(p.l-dx,p.t-dy);
  }
  return <dialog className="fp-view" ref={dialog} aria-label={t(...label)} onCancel={close}
    onKeyDown={event=>event.stopPropagation()} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="fp-view-actions">
      <span>{page&&page+' / 13 · '}{t(...label)}</span>
      <button type="button" onClick={()=>resize()}>{full?t('Fit','全图'):t('Zoom in','放大')}</button>
      <button type="button" onClick={close}>{t('Close','关闭')}</button>
    </div>
    {failed&&<a href={pdf+'#page='+page} target="_blank" rel="noreferrer">{t('Preview only. Open original PDF','当前为预览图。打开原始 PDF')}</a>}
    <div className="fp-scroll" ref={scroll} data-full={full} tabIndex={0}>
      <div className="fp-zoomed" style={{'--ratio':width/height}}
        onPointerDown={mobile?undefined:start} onPointerMove={mobile?undefined:move}
        onClick={mobile?undefined:event=>{if(!pan.current?.dragged)resize(...pointOnImage(event));}}>
        <img src={src} alt={t(...alt)} draggable="false"/>
        {page&&<div ref={layer} aria-hidden="true"/>}
      </div>
    </div>
  </dialog>;
}

export function FloodplainStory({project,projects,mobile=false}) {
  const {t}=useLanguage();
  const [site,setSite]=useState(0);
  const [zoom,setZoom]=useState(null);

  const note=useRef(null);
  function inspect(index) {
    setSite(index);
    requestAnimationFrame(()=>note.current?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  }

  return <article className="floodplain-story">
    <header className="fp-head">
      <div className="fp-place">{!mobile&&project.number+' / '}{t('San Simon, Philippines','菲律宾 · San Simon')}</div>
      <h1>{project.title}</h1>
      <div className="fp-byline">{project.role}</div>
      <div className="fp-links">
        {[[1,'01–05',t('Research','研究背景')],[6,'06–08',t('Strategy','规划策略')],[9,'09–13',t('Design','设计方案')]].map(([id,range,title])=>
          <button type="button" key={id} onClick={()=>document.getElementById('board-'+id)?.scrollIntoView({block:'start'})}>{title} <small>{range}</small></button>)}
        <a href={project.pdf} target="_blank" rel="noreferrer">{t('Original PDF','原始 PDF')} <ExternalArrow/></a>
      </div>
    </header>
    {titles.map((label,i)=><section className="fp-board" id={'board-'+(i+1)} key={i}>
      <h2><small>{String(i+1).padStart(2,'0')}</small> {t(...label)}</h2>
      <Drawing id={i+1} zoom={setZoom}/>
      {i===11&&<details className="fp-water">
        <summary>{t('Explore the water section','互动查看水系统剖面')}</summary>
      <p>{t('Select a point on the section to follow the water.','点选剖面上的标记，沿着水流查看每一处的设计。')}</p>
      <Drawing id="water" zoom={setZoom}>
        <svg className="fp-highlight" viewBox="0 85 1000 402" aria-hidden="true">
          <path key={site} d={sites[site].outline} pathLength="1" fill={site===2?'none':'#32a9a0'}/>
        </svg>
        {sites.map((item,i)=><button className="fp-marker" key={item.x} type="button"
          style={{left:item.x+'%',top:item.y+'%'}} aria-label={t(...item.label)}
          aria-pressed={site===i} aria-controls="fp-site-note" onClick={()=>inspect(i)}>
          <span>{i+1}</span>
        </button>)}
      </Drawing>
      <div className="fp-site-note" id="fp-site-note" ref={note} aria-live="polite">
        <h3>{site+1} · {t(...sites[site].label)}</h3>
        <p>{t(...sites[site].text)}</p>
      </div>
      </details>}
    </section>)}
    <div className="fp-archive">
      <details>
        <summary>{t('Project narrative and team scope','完整方案说明与团队工作范围')}</summary>
        <h3>{project.fullTitle}</h3>
        <p>{project.summary}</p>
        {project.details.map(section=><section key={section.heading}>
          <h3>{section.heading}</h3>
          {section.paragraphs.map(p=><p key={p}>{p}</p>)}
          {!!section.items.length&&<ul>{section.items.map(item=><li key={item}>{item}</li>)}</ul>}
        </section>)}
      </details>
    </div>
    <nav className="detail-pagination" aria-label={t('More projects','更多作品')}>
      {projects.filter(work=>work.number!==project.number).map(work=><a key={work.number} href={work.route}>{work.number} / {work.title}</a>)}
    </nav>
    {zoom&&<DrawingView pdf={project.pdf} {...zoom} close={()=>setZoom(null)}/>}
  </article>;
}
