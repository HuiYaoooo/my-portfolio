import {lazy, Suspense, useRef, useState} from 'react';
import {useLanguage} from './i18n.jsx';
import {ExternalArrow} from './ExternalArrow.jsx';
import './journal-story.css';
import {Mark} from './JournalMark.jsx';
const JournalApp=lazy(()=>import('./JournalApp.jsx'));

// Translated copies of the four sample entries in mood-demo. The public reader
// never accesses journal storage or includes a visitor's entries.
const sleep=['Sleep','睡眠'];
const steady=['Steady breathing','呼吸平稳'];
const move=['A little movement · 3 min','微小活动 · 3 分钟'];
const entries=[
  {id:'tired',days:6,name:['Tired','疲惫'],score:3,topic:sleep,body:steady,
    note:['I’ve stayed up late for several nights. Today I can’t concentrate.','连续几天睡得比较晚，今天注意力很散。'],care:['Choose a familiar song · 5 min','情绪歌单 · 5 分钟']},
  {id:'happy',days:4,name:['Happy','开心'],score:4,topic:['Relationships','关系互动'],body:steady,
    note:['I went for a walk with a friend. As we talked, I felt understood.','和朋友散步聊天，感觉自己被理解了。'],care:move},
  {id:'anxious',days:2,name:['Anxious','焦虑'],score:4,topic:['Work / study','工作 / 学业'],body:['Tight chest','胸口发紧'],
    note:['A last-minute request for changes came in. My mind went straight to the worst that could happen.','临时收到修改意见，脑子里一下出现很多最坏结果。'],care:['Focus on breathing · 1 min','回到呼吸 · 1 分钟']},
  {id:'calm',days:1,name:['Calm','平静'],score:2,topic:sleep,body:steady,
    note:['I went to bed a little earlier. This morning I felt less rushed.','昨晚早睡了一点，早上醒来没那么赶。'],care:move}
];

function dateOf(today,days){
  const d=new Date(today);
  d.setDate(d.getDate()-days);
  return [d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
}

export function JournalStory({project,projects,mobile=false}){
  const {t, language}=useLanguage();
  const [today]=useState(()=>new Date());
  const [entry,select]=useState(entries[2]);
  const [started,setStarted]=useState(false);
  const [visible,setVisible]=useState(false);
  const modal=useRef(null);
  const launch=()=>{setStarted(true);setVisible(true);modal.current.showModal();};
  const dismiss=()=>modal.current?.close();
  return <article className="journal-story">
    <header>
      <p className="ej-label">{!mobile&&'03 / '}{project.role}</p>
      <h1>{project.title}</h1>
      <p className="ej-intro">{t('Revisit a feeling, what was happening and one small thing you could do.','回看一种感受，想起当时发生了什么，也给自己留一件可以做的小事。')}</p>
    </header>
    <section className="ej-week" aria-label={t('Read a sample week','阅读一周示例')}>
      <div className="ej-list">
        <p>{t('Sample week','一周示例')}</p>
        <div className="ej-dates">
          {entries.map(item=><button key={item.id} data-entry={item.id} data-mood={item.id}
           aria-pressed={entry===item} aria-controls="ej-page" onClick={()=>select(item)}>
            <Mark id={item.id}/><span>{dateOf(today,item.days)}</span><b>{t(...item.name)}</b>
          </button>)}
        </div>
      </div>
      <div id="ej-page" className="ej-paper" data-mood={entry.id} aria-live="polite" aria-atomic="true">
        <div key={entry.id}>
          <div className="ej-page-top">
            <div><h2>{t(...entry.name)}</h2>
              <p>{dateOf(today,entry.days)}<span> / </span>{t('Intensity','强度')} {entry.score}/5</p></div>
            <Mark id={entry.id}/>
          </div>
          <blockquote>{t(...entry.note)}</blockquote>
          <dl>
            <div><dt>{t('Context','相关事件')}</dt><dd>{t(...entry.topic)}</dd></div>
            <div><dt>{t('Body','身体感受')}</dt><dd>{t(...entry.body)}</dd></div>
            <div><dt>{t('Suggested activity','关怀建议')}</dt><dd>{t(...entry.care)}</dd></div>
          </dl>
        </div>
      </div>
      <button type="button" className="ej-compose" onClick={launch}>
        <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true"><path d="m4 16 13-13 4 4L8 20l-5 1zM15 5l4 4"/></svg>
        {started?t('Resume journal','继续体验日记'):t('Write an entry','试写一条日记')}
      </button>
    </section>
    <section className="ej-notes">
      <h2>{t('Why keep the context?','为什么要记下情绪之外的事？')}</h2>
      <p>{t('Two entries mention sleep. One describes a distracted day after several late nights. The other describes an unhurried morning. Keeping the words next to the feeling makes that difference visible when you look back.','同样和睡眠有关，一次是连续晚睡后注意力很散，另一次是早睡后不再匆忙的早晨。把当时写下的那句话和情绪放在一起，回看时才能发现两次体验的不同。')}</p>
      <p>{t('The app suggests a short activity based on the selected mood. The examples above come from the prototype. Personal entries are saved in this browser and stay out of this sample week.','App 根据所选心情匹配简短的关怀练习。上面四条来自原型内的示例，自己写的日记保存在当前浏览器里，不会出现在这段示例中。')}</p>
      <a href={project.demo+'&lang='+language} target="_blank" rel="noreferrer">{t('Open journal in new tab','在新窗口打开日记')} <ExternalArrow/></a>
    </section>
    <nav className="detail-pagination" aria-label={t('More projects','更多作品')}>
      {projects.filter(work=>work.number!==project.number).map(work=><a key={work.number} href={work.route}>{work.number} / {work.title}</a>)}
    </nav>
    <dialog className="ej-dialog" ref={modal} onClose={()=>setVisible(false)} aria-label={project.title} onClick={e=>{if(e.target===modal.current)dismiss();}}>
      <div>
        {started&&<Suspense fallback={<p role="status">{t('Opening journal…','正在打开日记…')}</p>}>
          <JournalApp visible={visible} dismiss={dismiss} initialLocale={language}/>
        </Suspense>}
      </div>
    </dialog>
  </article>
}
