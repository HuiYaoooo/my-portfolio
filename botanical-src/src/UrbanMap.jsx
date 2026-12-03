import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {animals} from './UrbanRoutes.jsx';
import {useLanguage} from './i18n.jsx';
import {sites,landmarks} from './urban-sites.js';
import {prepare,point,drawMap} from './urban-geography.js';
import url from './media/wildlife/beijing-map.json?url';
import './urban-map.css';

const signs=import.meta.glob('./media/wildlife/sign-*.webp',{eager:true,import:'default'});
const points=sites.map(([, ,lng,lat])=>point([lng,lat]));
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
let dataset;
function load(){
  return dataset??=fetch(url).then(r=>{
    if(!r.ok)throw Error('Map unavailable');
    return r.json();
  }).then(prepare).catch(error=>{dataset=null;throw error;});
}

function attach(root,data,memory) {
  const canvas=root.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const buttons=Array.from(root.querySelectorAll('.urban-pin'));
  const [w,n,e,s]=data.bounds;
  const gestures=new Map(), listeners=new AbortController();
  const on=(type,fn,opts)=>root.addEventListener(type,fn,{signal:listeners.signal,...opts});
  let width,height,ratio,min,max,home,view,raf,dragged=false;
  function draw(){
    raf=0;
    const {x,y,z}=view;
    const markers=points.map(([a,b],i)=>{
      const px=(a-x)*z+width/2,py=(b-y)*z+height/2;
      buttons[i].style.transform='translate('+px+'px,'+py+'px) translate(-50%,-100%)';
      buttons[i].hidden=px<0||px>width||py<0||py>height+38;
      return [px,py];
    });
    drawMap(ctx,data,view,width,height,ratio,markers,landmarks);
  }
  function update({x,y,z}){
    z=clamp(z,min,max);
    const dx=width/(2*z),dy=height/(2*z);
    view={x:clamp(x,w+dx,e-dx),y:clamp(y,n+dy,s-dy),z};
    memory.current={...view,scale:z/home.z};
    if(!raf)raf=requestAnimationFrame(draw);
  }
  function resize(){
    width=root.clientWidth;height=root.clientHeight;
    if(!width||!height)return;
    ratio=Math.min(devicePixelRatio||1,3);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    min=Math.max(.069,width/(e-w),height/(s-n));
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const size=arr=>Math.max(...arr)-Math.min(...arr);
    const z=Math.max(min,Math.min((width-65)/size(xs),(height-132)/size(ys)));
    home={z,x:Math.min(...xs)+size(xs)/2,y:Math.min(...ys)+size(ys)/2-14/z};
    max=z*5;
    const saved=memory.current;
    update(saved?{...saved,z:saved.scale*z}:home);
    cancelAnimationFrame(raf);draw();
  }
  function change(factor,from=[0,0],to=from){
    const z=clamp(view.z*factor,min,max);
    update({z,x:view.x+from[0]/view.z-to[0]/z,y:view.y+from[1]/view.z-to[1]/z});
  }
  function local(event){
    const r=root.getBoundingClientRect();
    return [event.clientX-r.left-r.width/2,event.clientY-r.top-r.height/2];
  }
  function pair(){
    const [a,b=a]=gestures.values();
    return {mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],span:Math.hypot(a[0]-b[0],a[1]-b[1])};
  }
  on('pointerdown',event=>{
    if(event.button!==0||gestures.size>=2||event.target.closest('.urban-map-ui'))return;
    dragged=gestures.size>0;
    gestures.set(event.pointerId,local(event));
    (event.target.closest('button')||root).setPointerCapture(event.pointerId);
  });
  on('pointermove',event=>{
    const id=event.pointerId,prev=gestures.get(id);
    if(!prev)return;
    const next=local(event);
    if(!dragged&&Math.hypot(next[0]-prev[0],next[1]-prev[1])<4)return;
    dragged=true;
    const before=pair();gestures.set(id,next);const after=pair();
    change(before.span>2&&after.span>2?after.span/before.span:1,before.mid,after.mid);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    on(type,event=>gestures.delete(event.pointerId));
  on('click',event=>{
    if(event.detail && dragged && !event.target.closest('.urban-map-ui')){
      event.preventDefault();event.stopPropagation();
    }
  },{capture:true});
  on('wheel',event=>{
    if(!event.deltaY)return;
    event.preventDefault();event.stopPropagation();
    const delta=event.deltaY*(event.deltaMode===1?16:1);
    change(Math.exp(clamp(-delta*(event.ctrlKey ? .013 : .002),-.45,.45)),local(event));
  },{passive:false});
  on('dblclick',event=>{
    if(!event.target.closest('button,a'))change(1.55,local(event));
  });
  on('keydown',event=>{
    const step={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[event.key];
    if(step)change(1,[0,0],step);
    else if(event.key==='+'||event.key==='=')change(1.45);
    else if(event.key==='-')change(1/1.45);
    else if(event.key==='Home')update(home);
    else return;
    event.stopPropagation();event.preventDefault();
  });
  on('click',event=>{
    const control=event.target.closest('[data-zoom]')?.dataset.zoom;
    if(control==='all')update(home);
    else if(control)change(Number(control));
  });
  const observer=new ResizeObserver(resize);observer.observe(root);
  resize();
  return ()=>{observer.disconnect();listeners.abort();cancelAnimationFrame(raf);};
}

export function UrbanMap({visit,memory}){
  const {t}=useLanguage();
  const host=useRef(null);
  const [state,setState]=useState('loading');
  useEffect(()=>{
    if(state!=='loading')return;
    let active=true;
    load().then(data=>{if(active)setState(data);},()=>{if(active)setState('error');});
    return ()=>{active=false;};
  },[state]);
  useLayoutEffect(()=>{
    if(typeof state==='object')return attach(host.current,state,memory);
  },[state,memory]);
  return <div className="urban-map" ref={host} tabIndex={0} role="region"
    aria-label={t('Beijing map with proposed workshop sites','北京装置分布地图，可拖动缩放')}>
    {state==='loading'?<span role="status">正在载入北京地图…</span>:
     state==='error'?<button onClick={()=>setState('loading')}>地图未加载，点此重试</button>:<>
      <canvas aria-hidden="true"/>
      <span className="urban-map-tag">点位示意</span>
      {sites.map(([animal,site])=><button type="button" key={animal} className="urban-pin"
        title={site+' · '+animals[animal][0]} aria-label={t('Explore '+animals[animal][1]+' site',site+' · '+animals[animal][0])}
        onClick={()=>visit(6,{site,animal})}>
        <img draggable="false" alt="" src={signs['./media/wildlife/sign-'+animal+'.webp']}/>
      </button>)}
      <div className="urban-map-tools urban-map-ui">
        <button type="button" aria-label={t('Zoom in','放大')} data-zoom={1.45}>+</button>
        <button type="button" aria-label={t('Zoom out','缩小')} data-zoom={1/1.45}>−</button>
        <button type="button" aria-label={t('Show all sites','显示所有点位')} title="显示所有点位" data-zoom="all">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/><circle cx="12" cy="12" r="2.5"/>
          </svg>
        </button>
      </div>
      <div className="urban-map-credit urban-map-ui">
        <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      </div>
    </>}
  </div>;
}
