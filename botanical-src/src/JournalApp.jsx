import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Mark} from './JournalMark.jsx';
import {JournalPractice,careNames,careMinutes} from './JournalPractice.jsx';
import './journal-app.css';

const feelings={
  calm:['Calm','平静'], happy:['Happy','开心'], tired:['Tired','疲惫'],
  anxious:['Anxious','焦虑'], sad:['Sad','难过'], irritated:['Irritated','烦躁']
};
const topics={
  work:['Work / study','工作 / 学业'], relationship:['Relationships','关系互动'], self:['Expectations','自我期待'],
  family:['Family','家庭'], health:['Health','健康'], sleep:['Sleep','睡眠'], money:['Money','金钱'], unknown:['Unsure','说不清']
};
const signals={
  tight:['Tight chest','胸口发紧'], heavy:['Heavy','身体沉重'], restless:['Restless','坐立不安'],
  tired:['Low energy','没力气'], warm:['Warm','身体温暖'], steady:['Steady breathing','呼吸平稳']
};
const suggestions={anxious:'breathe',irritated:'breathe',tired:'music',sad:'music',happy:'move',calm:'move'};
const blank={mood:null,intensity:3,triggers:[],body:[],note:''};
const recordPrefix='emotional-journal/entry/';
function records(){
  // Read personal entries from the previous demo without modifying its data.
  let incomplete=false;
  function read(key){
    try{return JSON.parse(localStorage.getItem(key));}
    catch{incomplete=true;return null;}
  }
  const old=read('hihi-mood-journal-v1');
  if(old&&!Array.isArray(old))incomplete=true;
  const current=Object.keys(localStorage).filter(k=>k.startsWith(recordPrefix)).map(read);
  const entries=[...current,...(Array.isArray(old)?old:[])].filter(e=>{
    if(typeof e?.id==='string'&&e.id.startsWith('sample-'))return false;
    if(typeof e?.id==='string' && Object.hasOwn(feelings,e.mood)
      && typeof e.createdAt==='string' && Number.isFinite(Date.parse(e.createdAt))
      && typeof e.note==='string' && Number.isInteger(e.intensity)
      && Array.isArray(e.triggers) && Array.isArray(e.body))return true;
    incomplete=true;
    return false;
  }).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return {entries,incomplete};
}

export default function JournalApp({visible=true, dismiss,initialLocale}){
  const [locale,setLocale]=useState(initialLocale);
  const [tab,setTab]=useState('write');
  const [step,setStep]=useState(0);
  const [draft,setDraft]=useState(blank);
  const [saved,setSaved]=useState([]);
  const [detail,setDetail]=useState(null);
  const [activity,setActivity]=useState(null);
  const [issue,setIssue]=useState('');
  const pane=useRef(null);
  useEffect(()=>setLocale(initialLocale),[initialLocale]);
  useEffect(()=>{
    const refresh=()=>{try{const {entries,incomplete}=records();setSaved(entries);setIssue(incomplete?'read':'');}catch{setIssue('read');}};
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  useLayoutEffect(()=>{
    pane.current.scrollTop=0;
    pane.current.focus({preventScroll:true});
  },[step,tab,detail,activity]);
  const zh=locale==='zh', t=(en,cn)=>zh?cn:en;
  const date=(value,options)=>new Date(value).toLocaleDateString(t('en-GB','zh-CN'),options);
  const stamp=value=>date(value,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const update=change=>setDraft(prev=>({...prev,...change}));
  const save=()=>{
    const entry={...draft, note:draft.note.trim(),id:crypto.randomUUID(),createdAt:new Date().toISOString()};
    try{localStorage.setItem(recordPrefix+entry.id,JSON.stringify(entry));}
    catch{setIssue('save');return;}
    setIssue('');setSaved(prev=>[entry,...prev]);setDetail(entry);
    setDraft(blank);setStep(0);setTab('archive');
  };
  const pick=(field,items)=> <div className="ja-tags">{Object.entries(items).map(([key,words])=>{
    const active=draft[field].includes(key);
    return <button key={key} aria-pressed={active} onClick={()=>update({[field]:active?draft[field].filter(v=>v!==key):[...draft[field],key]})}>{t(...words)}</button>;
  })}</div>;
  const labels=entry=>[...entry.triggers.map(k=>topics[k]),...entry.body.map(k=>signals[k])].filter(Array.isArray).map(words=>t(...words)).join(' · ');
  const shown=tab==='write'?draft:tab==='archive'?detail||saved[0]:null;
  const mood=shown?.mood||({music:'tired',move:'happy'}[activity]||'calm');
  const level=shown?.mood?shown.intensity:3;
  const displayDate=shown?.createdAt||Date.now();
  const care=detail&&suggestions[detail.mood];
  const tabs={write:t('Write','写日记'),archive:t('Entries','回顾'),practice:t('Pause','练习')};
  const previous=()=>step>0&&setStep(step-1);
  return <section lang={zh?'zh-CN':'en'} className="journal-app" data-feeling={mood}>
    <div className="ja-titlebar">
      <span>{t('Emotional Journal','情绪日记')}</span>
      <button className="ja-lang" onClick={()=>setLocale(zh?'en':'zh')}>{t('中文','EN')}</button>
      {dismiss?<button className="ja-x" aria-label={t('Back to entries','返回示例')} onClick={dismiss}>×</button>:<a href="/#project-mood" aria-label={t('Back to project','返回项目')} className="ja-x">×</a>}
    </div>
    <div className="ja-book">
      <aside className="ja-cover" style={{'--size':.63+level*.088}}>
        <time>{date(displayDate,{year:'numeric',month:'long',day:'numeric'})}</time>
        <div className="ja-print"><Mark key={mood} id={mood}/></div>
        <div className="ja-caption">{shown?.mood?t(...feelings[mood]):tab==='write'?t('Today','今天'):tabs[tab]}
          {shown?.mood&&<small>{level} / 5</small>}</div>
      </aside>
      <div className="ja-sheet">
        <nav className="ja-nav">{Object.entries(tabs).map(([key,word])=><button key={key}
          aria-current={tab===key?'page':undefined} onClick={()=>{if(key==='archive')setDetail(null);setTab(key);}}>{word}</button>)}</nav>
        <div ref={pane} tabIndex={-1} className="ja-pane">
          {tab==='write'&&<div className="ja-content" key={step}>
            {step===0&&<>
              <h2>{t('How do you feel?','此刻的心情如何？')}</h2>
              <div className="ja-feelings">{Object.entries(feelings).map(([id,name])=><button key={id} data-feeling={id}
                aria-pressed={draft.mood===id} onClick={()=>update({mood:id})}><Mark id={id}/>{t(...name)}</button>)}</div>
              <label className="ja-level">{t('Intensity','感受强度')} <b>{draft.intensity} / 5</b>
                <input aria-label={t('Intensity','感受强度')} type="range" min="1" max="5" value={draft.intensity} onChange={e=>update({intensity:+e.target.value})}/>
              </label>
              <div className="ja-between ja-meta"><span>{t('Faint','轻微')}</span><span>{t('Strong','强烈')}</span></div>
            </>}
            {step===1&&<>
              <h2>{t('What did you notice?','你留意到了什么？')}</h2>
              <p className="ja-meta">{t('Select any that fit, or skip this page.','可以多选，也可以跳过这一页。')}</p>
              <h3>{t('On your mind','相关的事')}</h3>{pick('triggers',topics)}
              <h3>{t('In your body','身体的感受')}</h3>{pick('body',signals)}
            </>}
            {step===2&&<>
              <h2>{t('A moment to remember','想记住哪个瞬间？')}</h2>
              <p className="ja-meta">{labels(draft)}</p>
              <textarea value={draft.note} onChange={e=>update({note:e.target.value})}
                aria-label={t('Journal note','日记内容')} placeholder={t('A few words, if you like…','写几句，也可以留白…')}/>
              <p className="ja-meta">{t('Saved only in this browser.','仅保存在当前浏览器里。')}</p>
              {issue==='save'&&<p role="alert">{t('Could not save. Copy your note before leaving.','保存失败，请先复制内容再离开。')}</p>}
            </>}
          </div>}
          {tab==='archive'&& (detail?<div className="ja-content">
            <button className="ja-back" onClick={()=>setDetail(null)}>← {t('All entries','全部记录')}</button>
            <h2>{t(...feelings[detail.mood])}</h2>
            <p className="ja-meta">{stamp(detail.createdAt)} · {detail.intensity}/5</p>
            {detail.note&&<blockquote>{detail.note}</blockquote>}
            <p>{labels(detail)}</p>
            <h3>{t('One thing to try','可以试试')}</h3>
            <button className="ja-link" onClick={()=>{setActivity(care);setTab('practice');}}>{t(...careNames[care])} · {careMinutes[care]} {t('min','分钟')} →</button>
          </div>:<div className="ja-content">
            <h2>{t('Your journal','我的日记')}</h2>
            {issue==='read'&&<p role="alert">{t('Some saved entries could not be read.','无法读取部分已存记录。')}</p>}
            {saved.length?<><p className="ja-meta">{t('Last 7 days · latest feeling each day','近七天 · 每天最近一次心情')}</p>
              <div className="ja-week">{Array.from({length:7},(_,i)=>{
                const day=new Date();day.setDate(day.getDate()+i-6);
                const entry=saved.find(e=>new Date(e.createdAt).toDateString()===day.toDateString());
                return <button key={i} disabled={!entry} aria-label={entry&&stamp(entry.createdAt)+' '+t(...feelings[entry.mood])} data-feeling={entry?.mood} onClick={()=>setDetail(entry)}>
                  {entry?<Mark id={entry.mood}/>:<span>·</span>}{day.getDate()}</button>;
              })}</div>
              {saved.map(e=><button key={e.id} className="ja-entry" onClick={()=>setDetail(e)} data-feeling={e.mood}>
                <Mark id={e.mood}/><span>{t(...feelings[e.mood])} · {e.intensity}/5<small>{stamp(e.createdAt)}</small></span><span>→</span>
              </button>)}</>:<><p>{t('Your first entry will appear here.','写完第一条日记，就能在这里回顾。')}</p>
                <button className="ja-link" onClick={()=>setTab('write')}>{tabs.write} →</button></>}
          </div>)}
          {tab==='practice'&&<JournalPractice activity={activity} setActivity={setActivity} t={t} visible={visible}/>}
        </div>
        {tab==='write'&&<div className="ja-actions">
          <button disabled={!step} onClick={previous}>{step>0&&'← '}{t('Back','上一步')}</button>
          <span className="ja-meta">0{step+1} / 03</span>
          <button disabled={!draft.mood} onClick={()=>step===2?save():setStep(step+1)}>{step===2?t('Save entry','保存日记'):t('Next','下一步')} →</button>
        </div>}
      </div>
    </div>
  </section>;
}
