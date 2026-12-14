import { useEffect, useRef, useState } from 'react';
import { MOBILE_QUERY } from './useMobileMedia.js';
import { ExternalArrow } from './ExternalArrow.jsx';
import { UrbanDemo } from './UrbanDemo.jsx';
import { useLanguage } from './i18n.jsx';
import hutong from './media/beijing-swift-hutong.webp';
import eaves from './media/swift-eaves.webp';
import post from './media/swift-post.webp';
import { Research, OtherHabitats, Fieldwork, SourceLine } from './WildlifeChapters.jsx';
import './wildlife-story.css';

const installations = [
  {
    name: ['On a post', '独立支架'],
    drawing: post, x: '66%', y: '41%',
    description: [
      'Several nest boxes share a freestanding support. In a park or a street of low houses, the post gives swifts a place to nest above the ground.',
      '多个巢箱共用一根独立支架。在公园绿地或屋檐较低的胡同里，支架可以把巢箱抬高。',
    ],
  },
  {
    name: ['Under the eaves', '屋檐下'],
    drawing: eaves, x: '92%', y: '47%',
    description: [
      'The long, shallow nest box fits under a roof or balcony. The building gives the box height and shelter, with openings facing the street.',
      '长条形巢箱沿屋檐或阳台下缘安装。建筑本身提供高度与遮蔽，巢箱的入口朝向街巷。',
    ],
  },
];

export function WildlifeStory({project, projects, children}) {
  const {t} = useLanguage();
  const [selected, setSelected] = useState(null);
  const [showDocument, setShowDocument] = useState(false);
  const note = useRef(null);

  function jump(id) {
    const target = document.getElementById(id);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start', behavior:matchMedia(MOBILE_QUERY).matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  }

  useEffect(()=>{
    if(new URLSearchParams(location.search).get('demo')!=='urban')return;
    let active=true;
    document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(active)jump('wildlife-app');
    })));
    return ()=>{active=false;};
  },[]);

  function inspect(site) {
    if (selected === site) {
      setSelected(null);
      return;
    }
    setSelected(site);
    requestAnimationFrame(() => note.current?.scrollIntoView({
      block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',
    }));
  }

  return <article className="wildlife-story">
    <header className="wildlife-heading">
      <h1>{project.fullTitle}</h1>
      <div className="wildlife-byline">
        <span>{project.role}</span>
        <a href={project.pdf} target="_blank" rel="noreferrer">{t('Original PDF','原始 PDF')} <ExternalArrow/></a>
      </div>
      <p>{project.summary}</p>
      <nav className="wildlife-shortcuts" aria-label={t('Jump to an interaction','直达交互体验')}>
        <button type="button" onClick={()=>jump('wildlife-nests')}>{t('Explore nest boxes','查看巢箱')} ↓</button>
        <button type="button" onClick={()=>jump('wildlife-app')}>{t('Try the app','体验 App')} ↓</button>
      </nav>
    </header>
    <Research/>
    <figure className="wildlife-field" tabIndex="-1" id="wildlife-nests">
      <div className="wildlife-crop">
        <div className="wildlife-street">
          <img src={hutong} width="1400" height="573" loading="lazy"
            alt={t('A Beijing hutong with swift nest boxes under the eaves and on posts.', '北京胡同街景，雨燕巢箱分别安装在屋檐下和街边的支架上。')}/>
          {installations.map(site => <button key={site.name[0]} type="button" className="wildlife-marker"
            style={{left:site.x, top:site.y}} aria-label={t(...site.name)}
            aria-controls="nest-detail" aria-expanded={selected===site} onClick={()=>inspect(site)}>
            <span aria-hidden="true">{selected===site?'−':'+'}</span>
          </button>)}
        </div>
      </div>
      <figcaption>{t('Hutong design proposal · Select a marker to see how the nest box is assembled.', '胡同设计效果图 · 点选标记，查看雨燕巢箱的装配方式。')}</figcaption>
    </figure>
    <div id="nest-detail" ref={note} aria-live="polite">
      {selected&&<section className="nest-panel" key={selected.name[0]}>
        <img src={selected.drawing} width="900" height="1000"
          alt={t(`Exploded view of the nest box — ${selected.name[0]}`, `${selected.name[1]}巢箱的装配分解图`)}/>
        <div>
          <h2>{t(...selected.name)}</h2>
          <p>{t(...selected.description)}</p>
        </div>
      </section>}
    </div>
    <OtherHabitats/>
    <UrbanDemo>
      <SourceLine label={t('App prototype','App 交互原型')} pages="21–22"/>
      <h2>{t('Animal-friendly community','动物友好社区')}</h2>
    </UrbanDemo>
    <Fieldwork/>
    <details className="wildlife-document" onToggle={event=>setShowDocument(event.currentTarget.open)}>
      <summary>{t('Read the full project here','在本页查阅完整设计稿')}</summary>
      {showDocument&&children}
    </details>
    <nav className="detail-pagination" aria-label={t('More projects','更多作品')}>
      {projects.filter(work=>work.number!==project.number).map(work=><a key={work.number} href={work.route}>{work.number} / {work.title}</a>)}
    </nav>
  </article>;
}
