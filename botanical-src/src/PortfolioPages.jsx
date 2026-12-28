import { ProjectIntro } from './ProjectIntro.jsx';
import { NextProject } from './NextProject.jsx';
import { InternshipLink } from './InternshipLink.jsx';
import { experienceSection } from './internships.js';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import experienceHtml from './content/experience.html?raw';
import contactHtml from './content/contact.html?raw';
import habitatMap from './media/wildlife/habitat-map.webp';
import { FloodplainStory } from './FloodplainStory.jsx';
import firstBoard from './media/floodplain/board-01.webp';
import { JournalStory } from './JournalStory.jsx';
import { InlineDemo } from './InlineDemo.jsx';
import { HiHiStory } from './HiHiStory.jsx';
import { WildlifeStory } from './WildlifeStory.jsx';
import './experience.css';
import { useLanguage } from './i18n.jsx';
import { localizeHtml, localizeProject } from './i18n-copy.js';
import { addContactIcons } from './contact-icons.js';
import './project-narrative.css';
import './contact-polish.css';
import './media-loading.css';

function moduleLoader(importModule,exportName){
  let pending;
  return()=>pending??=importModule().then(module=>({default:module[exportName]})).catch(error=>{pending=null;throw error;});
}
const loadPdf=moduleLoader(()=>import('./InlinePdf.jsx'),'InlinePdf');
const loadMap=moduleLoader(()=>import('./ResearchExplorer.jsx'),'ResearchExplorer');
const loadGallery=moduleLoader(()=>import('./PhotographyGallery.jsx'),'PhotographyGallery');
const loadEvaluation=moduleLoader(()=>import('./EvaluationStory.jsx'),'EvaluationStory');
const EvaluationStory=lazy(loadEvaluation);
const InlinePdf=lazy(loadPdf);
const WildlifePdf=lazy(moduleLoader(()=>import('./WildlifePdf.jsx'),'InlinePdf'));
const ResearchExplorer=lazy(loadMap);
const PhotographyGallery=lazy(loadGallery);
const coverLoads=new Map();

function warmCover(src){
  if(!src||typeof Image==='undefined')return Promise.resolve();
  if(coverLoads.has(src))return coverLoads.get(src);
  const pending=new Promise((resolve,reject)=>{
    const image=new Image();
    image.decoding='async';
    image.onload=()=>resolve();
    image.onerror=()=>{coverLoads.delete(src);reject(new Error('Portfolio cover could not be prefetched'));};
    image.src=src;
  });
  coverLoads.set(src,pending);
  return pending;
}

export function preloadProjectContent(project){
  const pending=[];
  if(project?.evaluation)return Promise.allSettled([loadEvaluation()]);
  if(project?.demoKind==='urban')return Promise.allSettled([warmCover(habitatMap)]);
  if(project?.demoKind==='hihi')return Promise.allSettled([warmCover('/hihi-demo/assets/hihi/hihi-original-curious.png')]);
  if(project?.layout==='is-floodplain')return Promise.allSettled([warmCover(firstBoard)]);
  if(project?.pdf)pending.push(loadPdf());
  if(project?.site)pending.push(loadMap());
  if(project?.gallery)pending.push(loadGallery());
  if(project?.cover)pending.push(warmCover(project.cover));
  // Imports and the original cover only: authored PDFs/iframes remain lazy.
  return Promise.allSettled(pending);
}

function MediaLoading({kind,project}){
  const {t}=useLanguage();
  if(kind==='pdf')return <div className={`media-loading media-loading--pdf ${project.presentation==='poster'?'media-loading--poster':''}`} aria-busy="true">
    <div className="media-loading-toolbar" aria-hidden="true" />
    <div className="media-loading-cover">
      {project.cover&&<img src={project.cover} alt={t(`${project.title} portfolio cover`,`${project.title} 作品集封面`)} decoding="async" />}
      <p className="media-loading-status" role="status">{t('Loading portfolio…','正在载入作品集…')}</p>
    </div>
  </div>;
  const message=kind==='demo'?t('Loading demo…','正在载入演示…'):kind==='map'?t('Loading map…','正在载入地图…'):t('Loading photographs…','正在载入照片…');
  return <div className={`media-loading media-loading--${kind}`} aria-busy="true">
    {kind==='demo'?<><div className="media-loading-phone"><p className="media-loading-status" role="status">{message}</p></div><div className="media-loading-demo-tools" aria-hidden="true" /></>:<p className="media-loading-status" role="status">{message}</p>}
  </div>;
}

function ExperienceSections() {
  const {t}=useLanguage();
  const [active,setActive]=useState(()=>experienceSection(window.location.hash));
  const [ripple,setRipple]=useState(null);
  useEffect(()=>{
    const change=()=>setActive(experienceSection(window.location.hash));
    window.addEventListener('hashchange',change);
    return()=>window.removeEventListener('hashchange',change);
  },[]);
  const activate=(event,id)=>{
    const rect=event.currentTarget.getBoundingClientRect();
    setActive(id);
    setRipple({id,key:performance.now(),x:event.detail?event.clientX-rect.left:rect.width/2,y:event.detail?event.clientY-rect.top:rect.height/2,size:Math.hypot(rect.width,rect.height)*2});
  };
  return <nav className="resume-sections" aria-label={t('Experience sections','经历分类')}>
    {[['education','Education','教育'],['internships','Internship','实习'],['projects','Projects','项目'],['entrepreneurship','Studio','工作室'],['honors','Honors','荣誉']].map(([id,name,chinese])=><a key={id} href={`#${id}`} aria-current={active===id?'location':undefined} onClick={event=>activate(event,id)}>
      <span>{t(name,chinese)}</span>
      {ripple?.id===id&&<span key={ripple.key} className="resume-tab-ripple" aria-hidden="true" style={{'--ripple-x':`${ripple.x}px`,'--ripple-y':`${ripple.y}px`,'--ripple-size':`${ripple.size}px`}} onAnimationEnd={()=>setRipple(null)} />}
    </a>)}
  </nav>;
}

export function PortfolioPages({view,project:sourceProject,projects:sourceProjects, mobile=false, children}) {
  const {language,t}=useLanguage();
  const localProject = work => localizeProject(work, language);
  const project=sourceProject?localProject(sourceProject):null;
  const paper=mobile && project?.presentation==='poster';
  const abstract=paper ? t(
    'How much can a model learn from a language that makes up just 10% of its training data? In a three-language experiment, Dutch and Indonesian each reached about three times the token efficiency of their monolingual baselines.',
    '如果一种语言只占训练数据的 10%，模型能从中学到多少？在三语实验中，荷兰语和印度尼西亚语的词元使用效率都约为各自单语基线的 3 倍。'
  ) : project?.summary;
  const projects=sourceProjects.map(localProject);
  const experienceContent=useMemo(()=>{
    if(view!=='experience')return '';
    const html=localizeHtml(experienceHtml,language);
    return mobile?html.replace(/># /g,'>'):html;
  },[language,mobile,view]);
  const contactContent=useMemo(()=>{
    if(view!=='contact')return '';
    const html=addContactIcons(localizeHtml(contactHtml,language));
    return mobile?html.replace('LET’S CONNECT','Let’s connect'):html;
  },[language,mobile,view]);
  const next = !mobile && project && projects[(projects.findIndex(p=>p.number===project.number)+1)%projects.length];
  const nextLink = next && <NextProject project={next} total={projects.length} prepare={()=>preloadProjectContent(next)}/>;
  const workspace=view==='project'&&!project.gallery;
  if(project?.gallery)return <section className="content-view content-view--project content-view--gallery content-view--photo-canvas" aria-label={project.title}>
    <header className="photo-space-heading">
      {!mobile&&<a className="back-to-scene" href="#home">← {t('BACK TO INDEX','返回作品目录')}</a>}
      <h1>{project.fullTitle||project.title}</h1>
      {!mobile && <p className="photography-summary">{t('Photography by Hui Yao · 43 photographs from five destinations in Europe', '惠尧摄影 · 来自欧洲五地的 43 张照片')}</p>}
    </header>
    <Suspense fallback={<MediaLoading kind="gallery" />}><PhotographyGallery canvasPreview /></Suspense>
    {nextLink}
  </section>;
  return <section className={`content-view content-view--${view} ${workspace?'content-view--workspace':''} ${project?.gallery?'content-view--gallery':''}`} aria-label={view==='experience'?t('Experience','经历'):view==='contact'?t('Contact','联系方式'):project.title}>
    {!mobile&&<a className="back-to-scene" href="#home">← {t('BACK TO INDEX','返回作品目录')}</a>}
    {view==='experience'&&<>
      {mobile ? <header className="page-heading"><h1>{t('About Me','关于我')}</h1></header> :
      <header className="page-heading"><span className="eyebrow">{t('BACKGROUND / EXPERIENCE','背景 / 经历')}</span><h1>{t('A little about','我的经历')}<br />{t('the work behind it.','与创作实践')}</h1></header>}
      <ExperienceSections />
      <div className="existing-content" dangerouslySetInnerHTML={{__html:experienceContent}} />
    </>}
    {view==='contact'&&<>
      <div className="existing-content" dangerouslySetInnerHTML={{__html:contactContent}} />
      <footer className="contact-information" aria-labelledby="contact-information-title">
        <h2 id="contact-information-title">{t('Information','网站信息')}</h2>
        <p>{t('The galaxy background uses Pegasus Galaxy by Frank Hugenroth, adapted for Three.js by Sebastián Vasquez / CosmosMuseum.','星河背景采用 Frank Hugenroth 的 Pegasus Galaxy，由 Sebastián Vasquez / CosmosMuseum 适配至 Three.js。')}</p>
        <a href="https://github.com/CosmosMuseum/cosmos-museum-galaxy" target="_blank" rel="noreferrer">{t('Galaxy shader · Source','星河着色器 · 项目来源')}</a>
      </footer>
    </>}
    {project?.demoKind==='urban'&&<WildlifeStory project={project} mobile={mobile}>
      <Suspense fallback={<MediaLoading kind="pdf" project={project}/>}><WildlifePdf src={project.pdf} cover={project.cover} title={project.title} direction={project.pdfDirection} initialOpen/></Suspense>
    </WildlifeStory>}
    {project?.demoKind==='hihi'&&<HiHiStory project={project} mobile={mobile} Demo={InlineDemo}>
      <Suspense fallback={<MediaLoading kind="pdf" project={project}/>}><WildlifePdf src={project.pdf} cover={project.cover} title={project.title} originalApp={project.demo} direction="vertical" initialOpen/></Suspense>
    </HiHiStory>}
    {project?.demoKind==='mood'&&<JournalStory project={project} mobile={mobile}/>}
    {project?.layout==='is-floodplain'&&<FloodplainStory project={project} mobile={mobile}/>}
    {view==='project'&&project.evaluation&&<Suspense fallback={<header className="project-intro" aria-busy="true"><h1>{project.title}</h1></header>}>
      <EvaluationStory key={project.route} project={project}/>
    </Suspense>}
    {view==='project'&&!project.layout&&!project.evaluation&&<>
      {mobile && !project.outcome ? <header className="page-heading"><span className="eyebrow">{project.category}</span><h1>{paper?project.title:project.fullTitle||project.title}</h1>
        {project.site&&<a className="project-platform-link" href={project.site} target="_blank" rel="noopener noreferrer"><span>{t('Explore the full platform','打开废塑料探索平台')}</span><svg className="external-arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a>}
        {project.role&&<p>{paper?t('Group research project','小组合作研究'):project.role}</p>}
        <p className="project-overview">{abstract}</p></header> : <ProjectIntro project={project}/>}
        {project.pdf&&<div className={`project-workspace ${!project.demo&&!project.demoKind?'project-workspace--document':''}`}>
          <div className="project-pdf-column"><Suspense fallback={<MediaLoading kind="pdf" project={project} />}><InlinePdf src={project.pdf} cover={project.cover} title={project.title} direction={project.pdfDirection} presentation={project.presentation} /></Suspense></div>
          {(project.demo||project.demoKind)&&<aside className="project-demo-column" aria-label={t(`${project.title} app experience`,`${project.title}应用体验`)}>
            <span className="media-label">{t('TRY THE EXPERIENCE','交互体验')}</span>
            <Suspense fallback={<MediaLoading kind="demo" />}><InlineDemo src={project.demo} title={t(`${project.title} interactive demo`,`${project.title}交互演示`)} kind={project.demoKind} /></Suspense>
          </aside>}
        </div>}
        {!project.pdf&&project.demo&&<div className="project-demo-solo"><Suspense fallback={<MediaLoading kind="demo" />}><InlineDemo src={project.demo} title={t(`${project.title} interactive demo`,`${project.title}交互演示`)} kind={project.demoKind} /></Suspense></div>}
        {project.site&&<Suspense fallback={<MediaLoading kind="map" />}><ResearchExplorer /></Suspense>}
      {(project.details?.length>0||project.tables?.length>0)&&<div className="project-narrative" aria-label={t('Project details and results','项目详情与结果')}>
        {project.presentation==='poster'&&<section className="project-narrative-section"><h2>{project.fullTitle}</h2>{mobile && <p>{project.summary}</p>}</section>}
        {project.details?.map(section=><section key={section.heading} className="project-narrative-section">
          <h2>{section.heading}</h2>
          {section.modules && <dl className="platform-modules">
            {section.modules.map(([name,description])=><div key={name}><dt lang="en">{name}</dt><dd>{description}</dd></div>)}
          </dl>}
          {section.paragraphs?.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
          {section.items?.length>0&&<ul>{section.items.map(item=><li key={item}>{item}</li>)}</ul>}
        </section>)}
        {project.tables?.map(table=><section key={table.title} className="project-result-section"><h2>{table.title}</h2><div className="project-result-scroll" tabIndex={0} role="region" aria-label={table.title}><table><thead><tr>{table.columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{table.rows.map((row,index)=><tr key={index}>{row.map((cell,column)=><td key={column}>{cell}</td>)}</tr>)}</tbody></table></div><p className="project-table-caption">{table.caption}</p></section>)}
        {!mobile && project.presentation==='poster' && <p className="research-credit">{t('Collaborative research · Hui Yao, co-author. The full author list appears on the poster.', '小组合作研究 · 惠尧为共同作者之一，完整署名见海报。')}</p>}
      </div>}
    </>}
    {project && <InternshipLink project={project} />}
    {nextLink}
    {children}
  </section>;
}
