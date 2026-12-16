import { Component, memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import { projectZh } from './i18n-copy.js';
import { projects, materialModes as modes, projectGroups as groups, currentRoute, articleLayouts } from './portfolio-config.js';
import { PortfolioPages, preloadProjectContent } from './PortfolioPages.jsx';

const about = /^#(experience|education|internships|projects|entrepreneurship|honors)$/;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const two = n => String(n).padStart(2, '0');
const localized = (work, language) => language === 'zh'
  ? { ...work, ...projectZh[work.number], ...work.zh } : work;

function describePage(route) {
  const index = projects.findIndex(item => item.route === route);
  const project = projects[index];
  const view = project ? 'project' : about.test(route) ? 'experience' :
    route === '#contact' ? 'contact' : route === '#work' ? 'work' : 'home';
  return { route, view, project, index, key:project?.number ?? view };
}

// Use one live exit layer. This avoids taking a GPU snapshot of the whole
// screen or waiting for an iframe before responding to the next navigation.
function usePhoneNavigation() {
  const [stack, setStack] = useState(() => ({ page:describePage(currentRoute()), previous:null, direction:'initial' }));
  const show = useCallback(hash => {
    const page = describePage(hash);
    const instant = reduced();
    setStack(state => {
      const last = state.page;
      if (last.route === hash) return state;
      if (last.key === page.key) return { ...state, page };
      const direction = page.view === 'home' ? 'home' : last.view === 'home' ? 'open'
        : last.project && page.view === 'work' ? 'back'
        : last.project && page.project ? 'next' : 'forward';
      return { page, direction, previous:instant || last.view === 'home' ? null : last };
    });
  }, []);
  useEffect(() => {
    const sync = () => show(currentRoute());
    window.addEventListener('hashchange',sync);
    window.addEventListener('popstate',sync);
    return () => {
      window.removeEventListener('hashchange',sync);
      window.removeEventListener('popstate',sync);
    };
  }, [show]);
  const finish = useCallback(() => {
    setStack(s => s.previous ? {...s, previous:null} : s);
  }, []);
  useEffect(() => {
    if (!stack.previous) return;
    // A visibility change or switching on reduced motion can cancel animationend.
    const id = setTimeout(finish, 525);
    return () => clearTimeout(id);
  }, [stack.previous, finish]);
  return [stack, show, finish];
}

// Keep the back link and language control usable if a deferred reader fails.
class ReaderBoundary extends Component {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    return this.state.failed ? <ReaderRecovery/> : this.props.children;
  }
}
function ReaderRecovery() {
  const {t}=useLanguage();
  return <section className="content-view" role="alert">
    <p>{t('This page couldn’t load. Check your connection and try again.', '页面未能载入，请检查连接后重试。')}</p>
    <button onClick={()=>location.reload()}>{t('Reload page','重新载入')}</button>
  </section>;
}

function press(event) {
  if (!event.isPrimary || event.button !== 0 || reduced()) return;
  const item = event.target.closest('button,a,summary');
  if (!item?.animate || item.disabled || item.closest('.phone-materials')) return;
  // Only animate the label on controls that also serve as a touch surface.
  const label = item.matches('.hh-activate') ? item.firstElementChild : item;
  if (label.matches('.hh-activate,.photo-space button,.fp-surface')) return;
  const previous = label.getAnimations().find(a => a.id === 'phone-press');
  previous?.cancel();
  const nudge = item.matches('.phone-primary a,.phone-index a') ? '5px' : item.matches('.phone-back') ? '-3px' : '0px';
  label.animate([
    {scale:'1', translate:'0px', easing:'ease-out'},
    {scale:label.clientWidth > 160 ? '.985' : '.96', translate:nudge, offset:.21, easing:'cubic-bezier(.2,.85,.22,1)'},
    {scale:'1', translate:'0px'}
  ], {id:'phone-press', duration:310, easing:'linear'});
}

function Arrow({ back = false }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'}/>
  </svg>;
}

// Only create WebGL on the first visit to Home. The same canvas survives every
// list, article and language change, including the browser's back gesture.
const Specimen = memo(function Specimen({ page }) {
  const { t } = useLanguage();
  const host = useRef(null);
  const scene = useRef(null);
  const [status, setStatus] = useState('idle');
  const [mode, setMode] = useState(0);
  const home = page === 'home';

  useEffect(() => {
    if (!home || scene.current || status !== 'idle') return;
    let cancelled = false;
    const start = requestAnimationFrame(async () => {
      try {
        const {createBotanicalScene} = await import('./scene.js');
        if (cancelled) return;
        const instance = createBotanicalScene(host.current, {
          intro: !reduced(), onReady: () => setStatus('ready'),
          onUnavailable: () => setStatus('unavailable'),
        });
        scene.current = instance;
        instance.setProject(projects[0], 0);
        instance.setPlaying(!reduced());
        // The orbit is part of the artwork. Keep its English lettering in both locales.
        instance.setLanguage('en');
        instance.setMode(modes[mode][0]);
        instance.setMobilePage('home');
      } catch (error) {
        console.error(error);
        setStatus('unavailable');
      }
    });
    return () => { cancelled = true; cancelAnimationFrame(start); };
  }, [home, status, mode]);

  useEffect(() => () => {
    scene.current?.dispose();
    scene.current = null;
  }, []);
  useEffect(() => {
    scene.current?.setMobilePage(page);
    scene.current?.setReadingMode(page !== 'home');
  }, [page]);
  useEffect(() => { scene.current?.setMode(modes[mode][0]); }, [mode]);
  useEffect(() => {
    if (!home || status !== 'ready' || reduced()) return;
    const timer = setInterval(() => {
      if (!document.hidden) setMode(i => (i + 1) % modes.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [home, status, mode]);

  return <>
    <div ref={host} className="scene-host" aria-hidden={!home} inert={!home}
      role="img" aria-label={t('Morning glory in a vase. Drag sideways to turn.', '牵牛花与花瓶，左右拖动旋转。')} data-state={status}/>
    <div className="phone-home" aria-hidden={!home} inert={!home}>
      <h1 className="scene-heading-only">{t('Hui Yao — Creative AI Product Builder', '惠尧 · 创意 AI 产品设计与开发')}</h1>
      {status === 'ready' && <div className="phone-materials" role="group" aria-label={t('Material', '材质')}>
        {modes.map(([key, en, zh], i) => <button key={key} aria-label={t(en,zh)} aria-pressed={mode === i}
          onClick={() => setMode(i)}><span/></button>)}
      </div>}
      <nav className="phone-primary" aria-label={t('Main navigation','主导航')}>
        <a href="#work">{t('Work','作品')}</a>
        <a href="#experience">{t('About','关于')}</a>
        <a href="#contact">{t('Contact','联系')}</a>
      </nav>
    </div>
  </>;
});

function TopBar({ section, project, total }) {
  const { t, language, setLanguage } = useLanguage();
  useEffect(() => {
    const original = document.title;
    document.title = t('Hui Yao — Portfolio', '惠尧 · 个人作品集');
    return () => { document.title = original; };
  }, [t]);
  return <header className="phone-bar">
    {section === 'home' ? <span className="phone-name">{t('Hui Yao', '惠尧')}</span> :
      <a key={project ? 'work':'home'} href={project ? '#work' : '#home'} className="phone-back" data-up>
        <Arrow back/>{project ? t('Work','作品') : t('Home','首页')}
      </a>}
    {project && <span className="phone-position" key={project.number}>{project.number}<i>/</i>{two(total)}</span>}
    <button className="phone-language" type="button" aria-label={t('Switch to Chinese','切换为英文')}
      onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}>
      <span lang="en" data-current={language === 'en'}>EN</span>
      <i aria-hidden="true">/</i>
      <span lang="zh-CN" data-current={language === 'zh'}>中文</span>
    </button>
  </header>;
}

function WorkList({ projects, groups, memory, active }) {
  const { t, language } = useLanguage();
  const list = useRef(null);
  useLayoutEffect(() => {
    if (!active) return;
    const node = list.current;
    node.scrollTop = memory.current.scroll;
    const last = node.querySelector('[data-last]');
    if (last) {
      last.focus({preventScroll:true});
      const bounds = last.getBoundingClientRect();
      if (bounds.top < node.getBoundingClientRect().top || bounds.bottom > node.getBoundingClientRect().bottom) {
        last.scrollIntoView({block:'nearest'});
      }
    }
    return () => { memory.current.scroll = node.scrollTop; };
  }, [memory,active]);
  return <nav className="phone-index" aria-label={t('Project index','作品目录')} ref={list}>
    <h1>{t('Work','作品')}<sup>{two(projects.length)}</sup></h1>
    {groups.map((group, i) => <section key={group.id} style={{'--group': i}}>
      <h2>{t(group.title, group.zh)}</h2>
      {projects.filter(p => group.numbers.includes(p.number)).map(project =>
        <a key={project.route} href={project.route}
          data-last={memory.current.last === project.route || undefined}
          onPointerDown={() => preloadProjectContent(project)}>
          <span>{project.number}</span>{localized(project, language).title}
        </a>)}
    </section>)}
  </nav>;
}

function NextWork({ next, total }) {
  const { t, language } = useLanguage();
  return <a className="phone-next" href={next.route} data-next onPointerDown={() => preloadProjectContent(next)}>
    <span>{t('Next project','下一个作品')} <span>{next.number} / {two(total)}</span></span>
    <span>{localized(next, language).title}<Arrow/></span>
  </a>;
}

// Removing the exit layer shouldn't re-render the article or its demo.
const PhoneReader = memo(function PhoneReader({layer}) {
  const next = layer.project && projects[layer.index+1];
  return <div className="reading-layer is-current">
    <ReaderBoundary>
      <PortfolioPages view={layer.view} project={layer.project} projects={projects} mobile>
        {next && <NextWork next={next} total={projects.length}/>}
      </PortfolioPages>
    </ReaderBoundary>
  </div>;
});

export function MobilePortfolio() {
  const [{page, previous, direction}, setRoute, finish] = usePhoneNavigation();
  const root = useRef(null);
  const memory = useRef({ scroll: 0, last: null });
  const {route,view,project} = page;
  const reading = view !== 'home' && view !== 'work';

  // Replace sibling articles, so even after "Next" the back gesture takes a
  // visitor to their list. A direct bookmark has no parent entry to pop.
  function navigate(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target) return;
    const hash = link.hash;
    const subsection = about.test(hash) && view === 'experience';
    const up = link.hasAttribute('data-up');
    const next = link.hasAttribute('data-next');
    event.preventDefault();
    if (subsection) {
      history.replaceState(history.state, '', hash);
      if (route === hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({behavior:reduced() ? 'instant' : 'smooth'});
      } else setRoute(hash);
      return;
    }
    if (up && history.state?.portfolioParent === hash) {
      history.back();
      return;
    }
    if (next || up) {
      history.replaceState(next ? history.state : null, '', hash);
    } else {
      history.pushState({portfolioParent: view === 'home' ? '#home' : route}, '', hash);
    }
    setRoute(hash);
  }

  useLayoutEffect(() => {
    if (project) memory.current.last = route;
    const pane = root.current.querySelector('.phone-sheet:not([data-exit]) .content-view');
    if (view === 'experience' && route !== '#experience') {
      pane?.querySelector('#' + route.slice(1))?.scrollIntoView({block:'start',behavior:reduced() ? 'instant' : 'smooth'});
    } else if (reading) {
      pane?.scrollTo(0,0);
      root.current.querySelector('.phone-back')?.focus({preventScroll:true});
    }
  }, [route, view, project, reading]);

  return <main ref={root} className={`observatory phone ${reading?'is-content':''} ${project?.gallery?'is-photo-space':''} ${articleLayouts[project?.number]||''}`}
    data-page={view} data-direction={direction} onPointerDownCapture={press} onClick={navigate}>
    <Specimen page={reading?'reading':view}/>
    <TopBar section={view} project={project} total={projects.length}/>
    {[previous,page].map(layer => {
      if (!layer || layer.view === 'home') return null;
      const active = layer === page;
      return <div key={layer.key} className="phone-sheet" data-view={layer.view} data-gallery={layer.project?.gallery || undefined}
        onAnimationEnd={active ? undefined : event => {if (event.currentTarget === event.target) finish();}}
        inert={!active} aria-hidden={!active} data-exit={!active || undefined}>
        {layer.view === 'work'
          ? <WorkList projects={projects} groups={groups} memory={memory} active={active}/>
          : <PhoneReader layer={layer}/>}
      </div>;
    })}
  </main>;
}
