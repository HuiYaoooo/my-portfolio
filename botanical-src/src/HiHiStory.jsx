import {useRef, useState} from 'react';
import {useLanguage} from './i18n.jsx';
import {ExternalArrow} from './ExternalArrow.jsx';
import './hihi-story.css';
import companion from './media/hihi/companion.jpg';
import lineup from './media/hihi/lineup.jpg';

const art=mood=>'/hihi-demo/assets/hihi/hihi-original-'+mood+'.png';
const stages=[
  {id:'before', name:['Before','餐前'], face:'curious', heading:['What feels right for dinner?','今晚想吃点什么？'],
    note:['Start with your mood and appetite. HiHi asks whether you want a suggestion, a conversation or quiet company.','先选心情和饥饿程度，再告诉 HiHi，你想听一个建议、聊几句，还是安静地吃饭。']},
  {id:'during', name:['During','餐中'], face:'normal', heading:['Company at your own pace','边吃边聊，不必找话题'],
    note:['Tap a quick reply while you eat, or type your own when you have more to say.','点一句快捷回复，也可以自己输入。手里还拿着筷子时，不用写一段话就能和 HiHi 聊下去。']},
  {id:'after', name:['After','餐后'], face:'love', heading:['How do you feel now?','吃完之后，感觉如何？'],
    note:['Record how full you feel and how your mood changed. Add a photo or a note if you want to remember something about this meal.','记下饱腹感和此刻的心情。想留住这顿饭的细节，还可以加一张照片或一句话。']}
];

function StageIcon({id}){
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
    {id==='before'?<path d="M3 11h18a9 9 0 0 1-18 0ZM9 21h6M9 8c2-2-2-2 0-5m5 5c2-2-2-2 0-5"/>
    :id==='during'?<path d="M20.8 11.5a8.8 8 0 0 1-11.7 7.6l-5.9 2 1.5-5a8.8 8 0 1 1 16.1-4.6ZM8 11h.1M12 11h.1M16 11h.1"/>
    :<path d="M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m3-10 2 2 4-4"/>}
  </svg>;
}

export function HiHiStory({project,projects,Demo,children}){
  const {t}=useLanguage();
  const [request,setRequest]=useState({id:'before',rev:0});
  const [current,setCurrent]=useState('before');
  const [interactive,setInteractive]=useState(false);
  const [documentOpen,setDocumentOpen]=useState(false);
  const tabs=useRef(null);
  const stage=stages.find(s=>s.id===current)||stages[0];
  function moveTo(node,block='start'){
    if (!node) return;
    const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
    const reader=node.closest('.phone .content-view');
    if(!reader) return node.scrollIntoView({block,behavior});
    // Limit scrolling to this reader: a preview may itself be inside a scaled iframe.
    const visible=reader.getBoundingClientRect(), target=node.getBoundingClientRect();
    const room=visible.height-target.height;
    const gap=block==='center' ? Math.max(0,room/2) : 8;
    const delta=target.top-visible.top-gap;
    if(Math.abs(delta)>1)reader.scrollBy({top:delta,behavior});
  }
  function choose(id){
    setCurrent(id);
    setRequest(req=>({id,rev:req.rev+1}));
    if(matchMedia('(max-width:700px)').matches)moveTo(tabs.current);
  }
  return <article className="hihi-story">
    <section className="hh-meal">
      <div className="hh-copy">
        <header>
          <span className="hh-label">{t('02 / Product & interaction','02 / 产品与交互')}</span>
          <div className="hh-wordmark">
            <h1>HiHi</h1>
            <div className="hh-mascot" aria-hidden="true">{stages.map(s=><img alt="" key={s.id} className={stage.id===s.id?'visible':''} src={art(s.face)}/>)}</div>
          </div>
          <p className="hh-lead">{t('A little company for a solo dinner.','一个人吃晚餐，也有人陪。')}</p>
          <p className="hh-role">{t('Core member · Independently built the product demo','核心成员 · 独立搭建产品 Demo')}</p>
        </header>
        <div ref={tabs} className="hh-phases" role="group" aria-label={t('Try a meal stage','选择用餐阶段')} style={{'--stage':stages.indexOf(stage)}}>
          {stages.map(s=><button key={s.id} data-phase={s.id} type="button" aria-pressed={stage.id===s.id}
            onClick={()=>choose(s.id)}><StageIcon id={s.id}/>{t(...s.name)}</button>)}
        </div>
        <div className="hh-description" aria-live="polite" aria-atomic="true">
          {stages.map(s=><div key={s.id} hidden={stage!==s}><h2>{t(...s.heading)}</h2><p>{t(...s.note)}</p></div>)}
        </div>
        <small className="hh-privacy">{t('Sample replies · Records stay in this preview','模拟对话 · 记录仅在本次预览中保留')}</small>
        <button type="button" className="hh-read" onClick={()=>{
          const notes=document.getElementById('hihi-design-notes');
          notes.focus({preventScroll:true});moveTo(notes);
        }}>{t('Behind the design','查看设计过程')} ↓</button>
      </div>
      <div className="hh-experience">
        <div className="hh-device">
          <Demo title={t('HiHi interactive demo','HiHi 交互演示')} src={project.demo} kind="hihi"
              phase={request.id} phaseRevision={request.rev} onPhaseChange={setCurrent}/>
          {!interactive&&<button className="hh-activate" onClick={event=>{
            const device=event.currentTarget.closest('.hh-experience');
            setInteractive(true);
            moveTo(device,'center');
          }}>
            <span>{t('Tap to try HiHi','轻点体验 HiHi')}</span></button>}
        </div>
        <div className="hh-tools">
          {interactive&&<button className="hh-exit" onClick={()=>{setInteractive(false);moveTo(tabs.current);}}>{t('Back to page','返回阅读')}</button>}
          <button onClick={()=>choose('before')}>{t('Back to check-in','回到餐前')}</button>
        </div>
      </div>
    </section>
    <HiHiNotes project={project}/>
    <section className="hh-archive">
      <details onToggle={event=>setDocumentOpen(event.currentTarget.open)}>
        <summary><span>{t('Read the full project','阅读完整设计稿')}</span><small>{t('27 pages','27 页')}</small></summary>
        {documentOpen&&children}
      </details>
      {!documentOpen&&<div className="hh-originals">
        <a href={project.pdf} target="_blank" rel="noreferrer">{t('Original PDF','原始 PDF')} <ExternalArrow/></a>
        <a href={project.demo} target="_blank" rel="noreferrer">{t('Original App','原版 App')} <ExternalArrow/></a>
      </div>}
    </section>
    <nav className="detail-pagination" aria-label={t('More projects','更多作品')}>
      {projects.filter(work=>work.number!==project.number).map(work=><a key={work.number} href={work.route}>{work.number} / {work.title}</a>)}
    </nav>
  </article>;
}

function HiHiNotes({project}){
  const {t}=useLanguage();
  return <section className="hh-notes" id="hihi-design-notes" tabIndex="-1">
    <div className="hh-research">
    <figure><img src={companion} loading="lazy" width="1090" height="1748" alt={t('A person holding HiHi','双手捧起 HiHi 的场景')}/><figcaption>{t('Companion concept · p. 21','陪伴装置概念图 · 第 21 页')}</figcaption></figure>
    <div><span className="hh-label">{t('Design notes · pp. 10–14','设计手记 · 第 10–14 页')}</span>
    <h2>{t('When does company help?','什么时候最需要陪伴？')}</h2>
    <p>{t('The design study follows a university student and a working woman through meals alone. Choosing what to eat, sitting down to eat and looking back on the meal each call for a different kind of support.','我们用大学生和职场女性两类人物画像梳理了独自用餐的过程。从决定吃什么、坐下来吃饭，到吃完回想这顿饭，每个时刻需要的陪伴都不一样。')}</p>
    <p>{t('That is why HiHi asks what kind of company you want before dinner. Quiet company is a choice in its own right. After dinner, the conversation gives way to a short check-in.','所以 HiHi 在用餐前先问你想要哪种陪伴，安静地陪着也是一个完整的选择。吃完饭后，对话就让位给简短的情绪记录。')}</p>
    </div></div>
    <span className="hh-label">{t('Character design · pp. 18–21','角色设计 · 第 18–21 页')}</span>
    <h2>{t('Meet HiHi and friends','认识 HiHi 和它的朋友们')}</h2>
    <p>{t('HiHi has a soft, rounded body and four expressions. In the app, the same character looks up, listens and responds, so the companion at the table is also the face of the conversation.','HiHi 有柔软的团子外形和四种表情。App 里也用同一个角色来倾听、思考和回应，让桌上的陪伴装置和屏幕里的对话有了联系。')}</p>
    <figure><img src={lineup} loading="lazy" width="2050" height="802" alt="Nini, HiHi, Totoo, Bobo, Heihei"/></figure>
    <h3>{project.fullTitle}</h3>
    <p>{project.summary}</p>
    <p className="hh-award">{t('First place · Food Sustainability Track','食品可持续赛道 · 第一名')}</p>
  </section>
}
