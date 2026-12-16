import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createBotanicalScene } from './scene.js';
import { preloadProjectContent } from './PortfolioPages.jsx';
import { ReadingTransition } from './ReadingTransition.jsx';
import { useLanguage } from './i18n.jsx';
import { projectZh } from './i18n-copy.js';
import { ExternalArrow } from './ExternalArrow.jsx';
import { projects, materialModes, projectGroups, currentRoute, articleLayouts } from './portfolio-config.js';
import './home-focus.css';

const nextMode = current => materialModes[(materialModes.findIndex(([key])=>key===current)+1)%materialModes.length][0];

// Cache local text bounds once per layout. The frame loop only translates the
// anchors and passes the matching screen-space text bounds back to Three.js.
function useCallouts(host, nodes, reading, language) {
  const labels = useRef([]);
  useLayoutEffect(() => {
    if (reading) return;
    const index = host.current.parentElement.querySelector('.project-index');
    const measure = () => {
      const right = index.getBoundingClientRect().left - host.current.getBoundingClientRect().left - 22;
      labels.current = Object.entries(nodes.current).map(([key, element]) => {
        const box = element.getBoundingClientRect();
        const copy = element.querySelector('.annotation-copy').getBoundingClientRect();
        const reversed = getComputedStyle(element).flexDirection === 'row-reverse';
        const origin = reversed ? box.right : box.left;
        return {
          key, element, minX: 12 + origin - box.left, maxX: right + origin - box.right,
          offsetX: copy.left + copy.width / 2 - origin, offsetY: copy.top + copy.height / 2 - box.top,
          halfWidth: copy.width / 2, halfHeight: copy.height / 2,
        };
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host.current);
    observer.observe(index);
    Object.values(nodes.current).forEach(node => observer.observe(node));
    measure();
    return () => { observer.disconnect(); labels.current = []; };
  }, [host, nodes, reading, language]);
  return positions => {
    for (const label of labels.current) {
      const { x, y, visible } = positions[label.key];
      const left = Math.max(label.minX, Math.min(x, label.maxX));
      label.element.style.transform = `translate3d(${left}px, ${y}px, 0)`;
      label.element.style.opacity = visible ? 'var(--label-alpha)' : '0';
      label.x = left + label.offsetX;
      label.y = y + label.offsetY;
      label.visible = visible;
    }
    return labels.current;
  };
}

export function App() {
  const {language,setLanguage,t}=useLanguage();
  const localProject=project=>language==='zh'?{...project,...projectZh[project.number],...project.zh}:project;
  const canvasHost = useRef(null);
  const scene = useRef(null);
  const anchorNodes = useRef({});
  const openProjectTimer = useRef(null);
  const preloadTimer=useRef(null);
  const [active, setActive] = useState(0);
  const [openingIndex,setOpeningIndex]=useState(null);
  const [leavingIndex,setLeavingIndex]=useState(false);
  const [mode, setMode] = useState('flow');
  const [playing] = useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [sceneStatus, setSceneStatus] = useState('loading');
  const ready = sceneStatus !== 'loading';
  const still = sceneStatus === 'unavailable';
  const [route,setRoute]=useState(currentRoute);
  const [introComplete,setIntroComplete]=useState(()=>currentRoute()!=='#home'||matchMedia('(prefers-reduced-motion: reduce)').matches);
  const playIntro=useRef(!introComplete);
  const openProject=projects.find(project=>project.route===route);
  const view=openProject?'project':/^#(experience|education|internships|projects|entrepreneurship|honors)$/.test(route)?'experience':route==='#contact'?'contact':'home';
  const reading=view!=='home';
  const positionCallouts = useCallouts(canvasHost, anchorNodes, reading, language);
  const photoSpace=openProject?.gallery===true;
  const prepareProject=(index,delay=0)=>{
    clearTimeout(preloadTimer.current);
    preloadTimer.current=setTimeout(()=>preloadProjectContent(projects[index]),delay);
  };
  const openFromIndex=(event,index)=>{
    const button=event.currentTarget,rect=button.getBoundingClientRect();
    button.style.setProperty('--press-x',`${event.detail?event.clientX-rect.left:rect.width/2}px`);
    button.style.setProperty('--press-y',`${event.detail?event.clientY-rect.top:rect.height/2}px`);
    clearTimeout(openProjectTimer.current);
    clearTimeout(preloadTimer.current);
    preloadProjectContent(projects[index]);
    setOpeningIndex(index);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLeavingIndex(!reduced);
    setActive(index);
    window.location.hash=projects[index].route;
    // Let the click feedback finish while the article enters, rather than
    // making navigation wait for a decorative animation.
    if(reduced){
      setOpeningIndex(null);
    }else openProjectTimer.current=setTimeout(()=>{
      openProjectTimer.current=null;setOpeningIndex(null);setLeavingIndex(false);
    },180);
  };
  useEffect(() => {
    try {
      scene.current = createBotanicalScene(canvasHost.current, {
        intro:playIntro.current,
        onReady: () => setSceneStatus('ready'),
        onUnavailable: () => setSceneStatus('unavailable'),
        onReturnHome: () => {
          if (projects.some(project => project.route === currentRoute())) {
            window.location.hash = '#home';
          }
        },
        onNavigate: direction => setActive(current=>current===null?(direction>0?0:projects.length-1):(current+direction+projects.length)%projects.length),
        onAnchors: positionCallouts,
      });
    } catch (cause) {
      console.warn('Displaying a still of the scene.', cause);
      setSceneStatus('unavailable');
    }
    return () => { scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { scene.current?.setMode(mode); }, [mode]);
  useEffect(() => { scene.current?.setPlaying(playing); }, [playing]);
  // The lettering belongs to the sculpture and keeps its English typography.
  useEffect(() => { scene.current?.setLanguage('en'); }, [language]);
  useEffect(() => { if(active!==null)scene.current?.setProject(projects[active], active); }, [active]);
  useEffect(()=>{
    if(reading){setIntroComplete(true);return;}
    if(!ready||introComplete)return;
    const timer=setTimeout(()=>setIntroComplete(true),1200);
    return()=>clearTimeout(timer);
  },[ready,reading,introComplete]);
  useEffect(()=>{
    const change=()=>{
      const next=currentRoute();
      // Reset together with the route, so the first home frame never exposes
      // the previous project's destination to a quick click.
      if(next==='#home'){
        clearTimeout(openProjectTimer.current);openProjectTimer.current=null;
        setOpeningIndex(null);setLeavingIndex(false);setActive(0);
      }
      setRoute(next);
    };
    window.addEventListener('hashchange',change);return()=>{window.removeEventListener('hashchange',change);clearTimeout(openProjectTimer.current);clearTimeout(preloadTimer.current);};
  },[]);
  useEffect(()=>{
    if(openProject)setActive(projects.indexOf(openProject));
    else if(view==='home')setActive(0);
    const frame=requestAnimationFrame(()=>{
      if(canvasHost.current?.parentElement)canvasHost.current.parentElement.scrollTop=0;
      scene.current?.setReadingMode?.(reading,view==='project'&&!openProject?.gallery,view==='project',photoSpace);
      const pane=document.querySelector('.reading-layer.is-current .content-view');
      const target=route==='#experience'?pane:pane?.querySelector(`#${route.slice(1)}`);
      if(view==='experience'&&target&&route!=='#experience')target.scrollIntoView({block:'start'});
      else {pane?.scrollTo(0,0);pane?.querySelector('.back-to-scene')?.focus({preventScroll:true});}
    });
    return()=>cancelAnimationFrame(frame);
  },[route,reading,openProject,view,photoSpace]);
  useEffect(() => {
    if(!playing||!ready||still)return;
    const timer=setInterval(()=>{if(!document.hidden)setMode(nextMode);},10000);
    return ()=>clearInterval(timer);
  }, [playing,ready,still,mode]);

  return <main className={`observatory ${ready ? 'is-ready' : ''} ${!introComplete?'is-entering':''} ${reading?'hide-labels':''} ${playing?'':'is-paused'} ${reading?'is-content':''} ${openProject&&!photoSpace?'is-project-reader':''} ${photoSpace?'is-photo-space':''} ${articleLayouts[openProject?.number]||''}`}>
    <div className="scene-host" ref={canvasHost} data-state={sceneStatus} role="region" aria-label={t('3D portfolio installation: drag to rotate, use the wheel or arrow keys to browse projects, or swipe on mobile','三维作品装置：鼠标拖动旋转，滚轮或左右方向键切换作品，手机横滑切换')} aria-hidden={reading||still} tabIndex={reading||still?-1:0} />
    <div className="edge-shade" aria-hidden="true" />
    {reading&&!photoSpace&&<div className="content-shade" aria-hidden="true" />}
    <header className="masthead">
      <a className="signature" href="#home">{t(<>HUI<br />YAO</>,'惠尧')}</a>
      <div className="masthead-contact"><button className="language-switch" type="button" aria-label={t('Switch the portfolio to Chinese','切换网站为英文')} onClick={()=>setLanguage(language==='en'?'zh':'en')}><span className={language==='en'?'is-active':''} lang="en">EN</span><i aria-hidden="true">/</i><span className={language==='zh'?'is-active':''} lang="zh-CN">中文</span></button></div>
    </header>
    {!reading&&<h1 className="scene-heading-only"><span>{t('TO BE A CREATIVE','成为富有创造力的')}</span><span>{t('AI PRODUCT BUILDER','AI 产品构建者')}</span></h1>}
    <div className="botanical-annotations" aria-label={t('Project links on the botanical installation','模型上的作品链接')} aria-hidden={reading||still} inert={reading||still}>
      {[['vessel','vessel',0],['corolla','flower',1],['vine','vine',2],['fourth','fourth',3],['fifth','right',4],['sixth','sixth',5],['seventh','right',6]].map(([anchor,style,index])=><a key={anchor} className={`annotation annotation--${style}${active===index?' is-active':''}`} ref={el=>{anchorNodes.current[anchor]=el;}} href={projects[index].route}><span className="anchor-point" /><span className="annotation-rule" /><span className="annotation-copy"><b>{projects[index].number} / {localProject(projects[index]).title.toUpperCase()}</b><small>{t('View project','查看作品')} <ExternalArrow /></small></span></a>)}
      <div className="annotation annotation--future" ref={el=>{anchorNodes.current.future=el;}}><span className="anchor-point" /><span className="annotation-rule" /><span className="annotation-copy"><b>{t('NEXT TO BLOOM…','待绽放…')}</b></span></div>
    </div>
    {(!reading||leavingIndex)&&<nav className={`project-index ${reading?'is-leaving':''}`} aria-label={t('Choose a project','选择作品')} aria-hidden={reading} inert={reading}>
      <span className="eyebrow">{t('INDEX','作品目录')} <span className="index-count">01—{String(projects.length).padStart(2,'0')}</span></span>
      <div className="project-list">{projectGroups.map((group,groupIndex)=><section className="project-group" key={group.id} aria-labelledby={`index-${group.id}`} style={{'--enter-delay':`${300+groupIndex*85}ms`}}>
        <h2 className="project-group-title" id={`index-${group.id}`}>{t(group.title,group.zh)}</h2>
        <div className="project-group-items">{projects.filter(project=>group.numbers.includes(project.number)).map(project=>{
          const index=projects.indexOf(project);
          return <button key={project.number} className={`${active===index?'active':''} ${openingIndex===index?'is-opening':''}`} aria-pressed={active===index} onPointerEnter={event=>{if(event.pointerType==='mouse')prepareProject(index,120);}} onPointerLeave={()=>clearTimeout(preloadTimer.current)} onFocus={()=>prepareProject(index)} onClick={event=>openFromIndex(event,index)}><span className="project-number">{project.number}</span><span className="project-name">{localProject(project).title}<span className="project-indicator"><ExternalArrow /></span></span></button>;
        })}</div>
      </section>)}</div>
    </nav>}
    <ReadingTransition view={view} project={openProject} projects={projects} />
    {!ready && <div className="loading-message" role="status"><span className="loading-orbit" />{t('GROWING A LITTLE WORLD…','正在构建一方小世界…')}</div>}
    <footer className="scene-footer">
      <nav className="section-navigation" aria-label={t('Page navigation','页面导航')}><a href="#home" aria-current={view==='home'||view==='project'?'page':undefined}>{t('Work','作品')}</a><a href="#experience" aria-current={view==='experience'?'page':undefined}>{t('About','经历')}</a><a href="#contact" aria-current={view==='contact'?'page':undefined}>{t('Contact','联系')}</a></nav>
      {!photoSpace&&!still&&<div className="material-selector" role="group" aria-label={t('Material mode','材质模式')}>{materialModes.map(([value, label, title]) => <button key={value} title={t(label,title)} aria-label={t(label,title)} aria-pressed={mode === value} className={mode === value ? 'active' : ''} onClick={() => setMode(value)}><span className="mode-dot" aria-hidden="true" /></button>)}</div>}
    </footer>
  </main>;
}
