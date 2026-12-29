import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { useLanguage } from './i18n.jsx';
import './inline-gate.css';

// The blurred paper is a public illustration. No scoring rubrics, samples,
// experiment values or reader modules belong in the public application.
const topics = {
  dewu: {
    zh: ['导购对话的五维评测','用户说「再轻一点」时，助手能否记住之前的预算和用途？一段多轮对话需要从五个维度分别判断。',
      '从同一段对话的两种回答出发，对照人工评分标准，再看分阶段引导的 A/B 实验结果。', ['理解与分类','消歧与澄清','鲁棒性','推理与引导','信息丰富度']],
    en: ['Five dimensions of shopping assistance','When a shopper asks for something lighter, does the assistant remember their budget and intended use? Five criteria guide a review of the conversation.',
      'Compare two replies, explore the scoring rubric and see how the guidance performed in an A/B test.', ['Understanding','Clarification','Robustness','Reasoning','Information depth']],
  },
  nio: {
    zh: ['从异常对话到版本复验','同一个问题换了版本，回答改善了吗？沿着一次问题排查，查看平台如何把使用数据、对话和评测记录串在一起。',
      '查看运营平台的功能设计、对话与执行链路的关联方式，以及从测试到上线的维护流程。',['使用总览','对话检索','问题归因','评测标注','版本对比']],
    en: ['From a flagged reply to a version check','Did the next release resolve the issue? Follow a conversation from the usage dashboard to version comparison.',
      'Explore the platform, the connection between queries and execution traces, and the path from testing to release.', ['Usage overview','Conversations','Issue analysis','Review','Version checks']],
  },
  zhihuishu: {
    zh: ['知识卡片的证据核验','一篇论文可能与主题相关，却无法支撑卡片里的具体结论。评审时需要把结论和引用段落放在一起核对。',
      '查看不同模型如何分工，沿着引用回到原文，再按知识卡片的质量标准逐项复核。',['模型分工','文献筛选','证据核验','质量评审','入库复核']],
    en: ['Evidence behind a knowledge card','A paper can be relevant to a topic without supporting a specific claim. Reviewers need to see the claim and its source passage together.',
      'See how models share the work, trace a citation to its source and apply the quality criteria for publication.', ['Model roles','Source selection','Claim checks','Quality review','Publication']],
  },
};
const origin = new URL(import.meta.env.VITE_CASE_ORIGIN || 'https://cases.yaohui.me').origin;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
async function access(slug,action,data,signal) {
  const response = await fetch(origin+'/inline/'+slug+'/'+action, {
    credentials:'include',
    method:data?'POST':'GET', body:data?new URLSearchParams(data):undefined, cache:'no-store', signal,
  });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
function Glyph({name}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name==='close'?<path d="m6 6 12 12M6 18 18 6"/>:name==='arrow'?<path d="M3 12h17m-6-6 6 6-6 6"/>:name==='mail'?<><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></>:<>
      <rect x="4.6" y="10" width="14.8" height="11.3" rx="2.6"/><path d="M7.6 10V7a4.4 4.4 0 0 1 8.8 0v3M12 15v2"/><circle cx="12" cy="14.5" r=".5"/>
    </>}
  </svg>;
}

// A small contour drawing echoes the five lobes of the sculpture.
function Bloom() {
  return <svg className="ig-bloom" viewBox="-85 -85 170 170" aria-hidden="true">
    {Array.from({length:29},(_,i)=>{
      let path='';
      for(let j=0;j<=180;j++) {
        const a=j*Math.PI/90, r=(17+i*1.85)*(1+.115*Math.sin(5*a+.065*i)+.045*Math.cos(a*3));
        const x=(Math.cos(a)*r+.21*Math.sin(a)*r), y=Math.sin(a)*r*.84;
        path+=(j?'L':'M')+ x.toFixed(2)+' '+y.toFixed(2);
      }
      return <path key={i} d={path+'Z'} opacity={.24+i*.018}/>;
    })}
  </svg>;
}
function Glimpse({data, open, status}) {
  const {t}=useLanguage();
  return <div className="ig-sample">
    <h2>{data[0]}</h2>
    <p>{data[1]}</p>
    <div className="ig-paper">
      <div aria-hidden="true" className="ig-lines">
        {data[3].map((title,i)=><div className="ig-line" key={title}>
          <span><small>0{i+1}</small>{title}</span>
          <div><i style={{width:[84,98,75,90,67][i]+'%'}}/><i style={{width:[49,53,65,44,60][i]+'%'}}/></div>
          <b>{[0,1,2,3,4].map(k=><i key={k}/>)}</b>
        </div>)}
      </div>
      <button className="ig-trigger" onClick={open} aria-haspopup="dialog">
        <Glyph name="lock"/>{status==='pending'?t('Check request','查看申请进度'):t('View full case','查看完整内容')}<Glyph name="arrow"/>
      </button>
    </div>
  </div>;
}

function Embedded({slug,reveal,reset}) {
  const {t,language}=useLanguage();
  const frame=useRef(null);
  const [phase,setPhase]=useState('loading');
  const [attempt,retry]=useState(0);
  useLayoutEffect(()=>{
    const node=frame.current;
    setPhase('loading');
    const timeout=setTimeout(()=>setPhase('failed'),20000);
    function update(event){
      if(event.origin!==origin||event.source!==node.contentWindow||!event.data)return;
      const {type,height,top}=event.data;
      if(type==='hui:error'){
        clearTimeout(timeout);
        setPhase('failed');
      }else if(type==='hui:height'&&Number.isInteger(height)&&height>0&&height<=100000){
        clearTimeout(timeout);
        node.style.height=height+'px';
        setPhase('ready');
      }else if(type==='hui:jump'&&Number.isFinite(top)&&top>=0&&top<=node.offsetHeight){
        let pane=node.parentElement;
        while(pane&&!/^(auto|scroll)$/.test(getComputedStyle(pane).overflowY))pane=pane.parentElement;
        const offset=node.getBoundingClientRect().top+top-(pane?.getBoundingClientRect().top||0)-26;
        (pane||window).scrollBy({top:offset,behavior:reduce()?'instant':'smooth'});
      }
    }
    window.addEventListener('message',update);
    return ()=>{clearTimeout(timeout);window.removeEventListener('message',update)};
  },[slug,language,attempt]);
  useLayoutEffect(()=>{
    if (phase!=='ready'||!reveal.current) return;
    reveal.current=false;
    const bar=frame.current.previousElementSibling;
    bar.focus({preventScroll:true});
    bar.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});
  },[phase,reveal]);
  return <div className="ig-unlocked" data-phase={phase}>
    <div className="ig-heading" tabIndex="-1">
      <h2>{t('Full case study','完整案例')}</h2>
      <button className="ig-text" onClick={reset}>{t('Sign out','退出阅读')}</button>
    </div>
    <iframe ref={frame} key={language+attempt} title={t('Full case study','完整案例')} className="ig-reader"
      src={origin+'/inline/'+slug+'/embed?lang='+language} referrerPolicy="no-referrer"/>
    {phase==='loading'&&<p role="status">{t('Loading case…','正在载入案例…')}</p>}
    {phase==='failed'&&<div role="alert">{t('The case could not load.','暂时无法载入案例。')} <button className="ig-text" onClick={()=>retry(n=>n+1)}>{t('Retry','重试')}</button>
      {' · '}<a className="ig-text" href={origin+'/'+slug+'?lang='+language}>{t('Open separately','单独打开')}</a></div>}
  </div>;
}

export function ReadingGate({project}) {
  const {language,t}=useLanguage();
  const slug=project.caseSlug;
  const data=topics[slug][language];
  const area=useRef(null), dialog=useRef(null), input=useRef(null);
  const reveal=useRef(false),mailSent=useRef(false),seq=useRef(0);
  const [session,save]=useState({state:'locked'}), [step,show]=useState('welcome');
  const [email,edit]=useState(''),[error,warn]=useState(''),[busy,wait]=useState(false);
  const sizeBefore=useRef(0);
  const go=next=>{
    const node=dialog.current;
    sizeBefore.current=node?.open && !reduce() && step!==next ? node.offsetHeight : 0;
    warn('');show(next);
  };
  const granted=session.state==='granted';
  const begin=()=>{
    go(session.state==='locked'?(mailSent.current?'mail':'welcome'):session.state);
    dialog.current.showModal();
    dialog.current.querySelector('h2')?.focus({preventScroll:true});
  };
  const close=()=>dialog.current?.close();
  const setAccess=(reply,jump=false)=>{
    if(reply.state==='granted'){
      close();
      reveal.current=jump;
    }
    save(reply);
    go(reply.state==='locked'?'welcome':reply.state);
  };
  useEffect(()=>{
    const c=new AbortController();
    const refresh=async()=>{
      if(document.hidden)return;
      const id=++seq.current;
      try{
        const reply=await access(slug,'status',null,c.signal);
        if(c.signal.aborted||id!==seq.current)return;
        const here=new URL(location.href);
        const returning=here.searchParams.get('read')===slug && here.hash===project.route;
        if(returning){
          here.searchParams.delete('read');
          history.replaceState(history.state,'',here);
        }
        const active=dialog.current?.open;
        if(reply.state==='granted'){
          reveal.current=Boolean(active||returning||mailSent.current);
          mailSent.current=false;
          close();
        }else if(returning||(active&&reply.state!=='locked')){
          mailSent.current=false;
          show(reply.state==='locked'?'email':reply.state);
          if(!active)dialog.current.showModal();
        }else if(active&&reply.state==='locked'){
          show(prev=>['pending','request','denied'].includes(prev)?'email':prev);
        }
        save(reply);
      }catch{
        if(!c.signal.aborted&&id===seq.current)save({state:'locked'});
      }
    };
    refresh();
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',refresh);
    const timer=setInterval(()=>{
      if(mailSent.current||area.current?.matches('[data-state="pending"],[data-state="granted"]'))refresh();
    },30000);
    return ()=>{c.abort();clearInterval(timer);window.removeEventListener('pageshow',refresh);document.removeEventListener('visibilitychange',refresh)};
  },[slug,project.route]);
  useLayoutEffect(()=>{
    const node=dialog.current;
    if (sizeBefore.current && node?.open) {
      const height=sizeBefore.current;
      sizeBefore.current=0;
      node.getAnimations().filter(a=>a.id==='ig-resize').forEach(a=>a.cancel());
      node.animate([{height:height+'px'},{height:node.offsetHeight+'px'}],{id:'ig-resize',duration:330,easing:'cubic-bezier(.2,.75,.25,1)'});
      node.scrollTop=0;
    }
    if(step==='email')input.current?.focus({preventScroll:true});
    else if(dialog.current?.open)dialog.current.querySelector('[data-primary]')?.focus({preventScroll:true});
  },[step]);
  async function run(action,fields) {
    if (busy) return;
    warn('');wait(true);seq.current++;
    try {
      const result=await access(slug,action,fields);
      seq.current++;
      if(action==='start'){
        mailSent.current=true;
        go('mail');
      }else{
        mailSent.current=false;
        if(action==='logout')edit('');
        setAccess(result,true);
        if(result.state==='locked'&&dialog.current?.open)go('email');
      }
    }catch(e){
      const msg=e.message==='429'?t('Please wait before trying again.','发送过于频繁，请稍后重试。')
        :e.message==='422'?t('Please check your details.','请检查填写的信息。')
        :t('Could not continue. Please try again.','暂时无法继续，请稍后重试。');
      warn(msg);
    }finally{wait(false)}
  }
  const send=e=>{
    e.preventDefault();
    run('start',{email:email.trim().toLowerCase(),lang:language});
  };
  const primary=(label,action)=><button data-primary className="ig-primary" type={action?'button':'submit'} disabled={busy} onClick={action}>{busy?t('One moment…','请稍候…'):label}<Glyph name="arrow"/></button>;
  const change=<button type="button" className="ig-text" disabled={busy} onClick={()=>run('logout',{})}>{t('Use another email','换个邮箱')}</button>;
  const title={
    welcome:t('Read the full case','阅读完整案例'),email:t('Read as a guest','访客阅读'),mail:t('Check your inbox','查看验证邮件'),
    request:t('Request access','申请阅读'),pending:t('Request submitted','申请已提交'),denied:t('Request declined','申请未通过'),
  }[step];
  return <section ref={area} data-state={session.state} className="ig-access" aria-label={t('Detailed case study','项目详细内容')}>
    {granted?<Embedded slug={slug} reveal={reveal} reset={()=>run('logout',{})}/>:
      <Glimpse data={data} status={session.state} open={begin}/>}
    <dialog className="ig-dialog" aria-labelledby="ig-dialog-title" ref={dialog} onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <div className="ig-glass">
        {step==='welcome'&&<Bloom/>}
        <button className="ig-close" aria-label={t('Close','关闭')} onClick={close}><Glyph name="close"/></button>
        <div className="ig-kicker"><Glyph name={step==='mail'?'mail':'lock'}/>{project.number} <span>/</span> {project.title}</div>
        <div key={step} className="ig-stage">
          <h2 id="ig-dialog-title" tabIndex="-1" style={{outline:'none'}}>{title}</h2>
          {step==='welcome'&&<>

            <p>{data[2]}</p>
            {primary(t('Read as a guest','访客阅读'),()=>go('email'))}
          </>}
          {step==='email'&&<form onSubmit={send}>
            <p>{t('Guests on the list can read immediately after verifying their email. Others can request access.','已获授权的邮箱验证后即可阅读，其他访客可在验证后申请。')}</p>
            <label>{t('Email address','邮箱地址')}
              <input type="email" name="email" ref={input} maxLength={254} required value={email} onChange={e=>{edit(e.target.value);warn('')}} placeholder="name@company.com" autoComplete="email"/>
            </label>
            {primary(t('Send access link','发送访问链接'))}
            <small>{t('Your email, access time and result are logged. The case is watermarked.','系统会记录邮箱、访问时间与结果。案例带有访客水印。')}</small>
          </form>}
          {step==='mail'&&<>
            <p>{t('Open the link in your email to continue. It expires in 15 minutes.','点击邮件中的链接继续阅读，链接在 15 分钟内有效。')}</p>
            <small>{email}</small>
            <button type="button" className="ig-text" disabled={busy} onClick={()=>{mailSent.current=false;go('email')}}>{t('Change email or resend','修改邮箱或重新发送')}</button>
          </>}
          {step==='request'&&<form onSubmit={e=>{e.preventDefault();run('request',Object.fromEntries(new FormData(e.currentTarget)))}}>
            <p>{t('Email verified. Please add your organization and role. Your application will be saved for review.','邮箱已验证。请补充公司和职位，供站主审核。系统会保存申请信息。')}</p>
            <div className="ig-rows">
              <label>{t('Organization','公司或机构')}<input name="company" required maxLength={100} pattern=".*\S.*"/></label>
              <label>{t('Role','职位')}<input name="position" required maxLength={100} pattern=".*\S.*"/></label>
            </div>
            <label>{t('Purpose (optional)','访问目的（选填）')}<textarea name="purpose" maxLength={400} rows="2"/></label>
            {primary(t('Submit request','提交申请'))}
            {change}
          </form>}
          {step==='pending'&&<>
            <p>{t('You can keep browsing while your request is reviewed.','等待站主审核期间，可以先浏览其他作品。')}</p>
            {primary(t('Check status','查看申请进度'),()=>run('status',null))}
            {change}
          </>}
          {step==='denied'&&<><p>{t('You can still view the project summary.','你仍可浏览公开的项目介绍。')}</p>{change}</>}
        </div>
        {error&&<div role="alert">{error} <a className="ig-text" href="mailto:huiyao0607@sjtu.edu.cn">{t('Email me','邮件联系')}</a></div>}
      </div>
    </dialog>
    {error&& !dialog.current?.open && <div role="alert">{error}</div>}
  </section>;
}
