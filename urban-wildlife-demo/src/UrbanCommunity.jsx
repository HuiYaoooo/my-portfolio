import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import { UserAvatar, initialProfile } from './UrbanMe.jsx';
import './urban-community.css';

const author = '鸟类科普博主小A';
const feed = './assets/urban-wildlife-ui/03-community-hd.png';
const profileArt = './assets/urban-wildlife-ui/05-profile-hd.png';

// Reuse the illustrations from the two original artboards.
const stories = {
  owl: {title:'天坛公园的夜猫子——长耳鸮习性科普', crop:[feed,64,526,352]},
  birds: {title:'🦜鸟类习性科普🦜', crop:[feed,418,526,376],
    text:'看鸟时，可以先观察它怎样停留、起飞和觅食。雨燕在空中捕食，长耳鸮白天常藏在树冠里休息。记录时间、环境和动作，比只记羽毛的颜色更有助于辨认它们。'},
  chipmunk: {title:'又在天坛公园遇到小🐿️咯～', crop:[feed,64,1024,380],
    text:'树干上的金花鼠有一条条深色背纹。它们会沿着树干和地面快速移动。下次在公园遇见它们，留出一点距离，看看它们怎样往返于树木之间。不要投喂，也不要追赶。'},
  wetland: {title:'湿地设计案例分享', crop:[feed,418,1008,334],
    text:'湿地边缘有深水、浅水和草丛，水鸟可以在不同的位置休息和觅食。回归计划为绿头鸭设计了浮岛，让它们在远离岸边人流的地方停留。'},
  program: {title:'什么是城市野生动物回归计划？', crop:[profileArt,64,950,352],
    text:'这项设计从北京老城出发，为雨燕、金花鼠、长耳鸮、绿头鸭和蟋蟀设计栖息空间。居民可以通过街头导视寻找动物，在地图上查看装置，也可以预约参与搭建。'},
  swift: {title:'快来看看你都对野生鸟类了解多少？', crop:[profileArt,418,950,376],
    text:'在北京，古建筑檐下的缝隙是雨燕熟悉的筑巢地点。回归计划把仿斗拱的巢箱融入建筑，让雨燕有地方栖息。想知道巢箱长什么样，可以去装置地图看看。'},
  city: {title:'动物友好型城市', crop:[profileArt,64,1448,200],
    text:'屋檐、树冠、水面和草丛，都是城市里动物的生活空间。项目把栖息装置与居民的步行路线联系起来，让人们在日常出行中认识身边的野生动物。'},
  signs: {title:'沿街寻找动物的线索', crop:[profileArt,418,1472,180],
    text:'回归计划把五种动物的轮廓画进导视标识。沿着街道，从远处的方向标走到装置旁的说明牌，居民可以逐步了解动物的习性，以及它们与这片街区的联系。'},
};

function Picture({crop:[url,x,y,h],width=304}) {
  return <span className="uc-picture" style={{
    aspectRatio:width+'/'+h, backgroundImage:'url('+url+')',
    backgroundSize:(786/width*100)+'% auto',
    backgroundPosition:(x/(786-width)*100)+'% '+(y/(1704-h)*100)+'%',
  }} />;
}

function Photo({file,alt='笔记照片'}) {
  const ref = useRef();
  useEffect(() => {
    const src = URL.createObjectURL(file);
    ref.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return <img className="uc-photo" ref={ref} alt={alt} draggable="false" />;
}

function Byline({profile=initialProfile}){
  return <span className="uc-byline">
    <span aria-hidden="true"><UserAvatar profile={profile}/></span>
    <span>{profile.name}</span>
  </span>;
}

function Gallery({photos}) {
  const track=useRef();
  const [index,setIndex]=useState(0);
  if(!photos.length)return null;
  if(photos.length===1)return <Photo file={photos[0]}/>;
  function go(i){
    if(i<0||i>=photos.length)return;
    const viewport=track.current;
    viewport.scrollTo({
      left:viewport.getBoundingClientRect().width*i,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',
    });
  }
  return <section className="uc-gallery" aria-label="笔记照片">
    <div className="uc-track" ref={track} onScroll={e=>{
      const node=e.currentTarget;
      const i=Math.round(node.scrollLeft/node.getBoundingClientRect().width);
      setIndex(Math.max(0,Math.min(photos.length-1,i)));
    }} onClick={e=>{
      const box=e.currentTarget.getBoundingClientRect();
      go(index+(e.clientX<box.left+box.width/2?-1:1));
    }}>
      {photos.map((file,i)=><Photo key={i} file={file} alt={'照片 '+(i+1)}/>)}
    </div>
    <div className="uc-gallery-controls">
      <button type="button" disabled={index===0} aria-label="上一张照片" onClick={()=>go(index-1)}>‹</button>
      <span aria-live="polite">{index+1} / {photos.length}</span>
      <button type="button" disabled={index===photos.length-1} aria-label="下一张照片" onClick={()=>go(index+1)}>›</button>
    </div>
  </section>;
}

function Cards({items,visit,profile}) {
  const {t} = useLanguage();
  const grid = useRef();
  const keys = items.map(item=>item.id || item).join('/');
  useLayoutEffect(() => {
    // Allow photos of different heights to stack without leaving holes between posts.
    const cards = Array.from(grid.current.children);
    const measure = () => {
      const gap = parseFloat(getComputedStyle(grid.current).columnGap);
      const heights = cards.map(card => Math.ceil(card.offsetHeight + gap));
      cards.forEach((card,i) => { card.style.gridRowEnd = 'span '+heights[i]; });
    };
    const observer = new ResizeObserver(measure);
    cards.forEach(card => observer.observe(card));
    measure();
    return () => observer.disconnect();
  },[keys]);
  return <div ref={grid} className="uc-grid">
    {items.map(item => {
      const story = typeof item === 'string' ? stories[item] : null;
      const cover=item.photos?.[0]||item.photo;
      return <button type="button" className="uc-card" key={story ? item : item.id}
        aria-label={item==='owl' ? t('Read the owl story','阅读长耳鸮的故事') : undefined}
        onClick={() => item==='owl' ? visit(3) : story ? visit('story',{slug:item}) : visit('post',{id:item.id})}>
        {story ? <Picture crop={story.crop}/> : cover && <Photo file={cover}/>}
        <span className="uc-card-title">{story?.title || item.title || item.text || '我的照片'}</span>
        {!story&&<Byline profile={profile}/>}
      </button>;
    })}
  </div>;
}

export function CommunityFeed({posts,visit,profile}) {
  return <div className="uc-feed" lang="zh-CN">
    <div className="uc-list" key={posts[0]?.id} aria-label="社区帖子">
      <Cards profile={profile} items={[...posts,'owl','birds','chipmunk','wetland','program','swift','city','signs']} visit={visit}/>
    </div>
    <div className="uc-bottom" aria-hidden="true"><span/></div>
  </div>;
}

export function ProfileFeed({visit}) {
  return <div className="uc-feed uc-profile" lang="zh-CN">
    <div className="uc-list" aria-label="作者帖子">
      <Cards items={['program','swift','city','signs']} visit={visit}/>
    </div>
  </div>;
}

function Messages({social,setSocial}) {
  const [draft,setDraft] = useState('');
  const list=useRef();
  useEffect(()=>{list.current.scrollTop=list.current.scrollHeight;},[social.messages]);
  return <div className="uc-chat">
    <div className="uc-note">仅在本次预览中可见，消息不会发给对方。</div>
    <div ref={list} aria-live="polite" className="uc-messages">
      {social.messages?.map((line,i)=><div key={i}>{line}</div>)}
    </div>
    <form onSubmit={event=>{
      event.preventDefault();
      const line=draft.trim();
      if (!line) return;
      setSocial(s=>({...s,messages:[...(s.messages || []),line]}));
      setDraft('');
    }}>
      <input type="text" placeholder="输入消息" aria-label="消息内容" maxLength={500}
        value={draft} onChange={e=>setDraft(e.target.value)}/>
      <button type="submit" className="uc-primary" disabled={!draft.trim()}>发送</button>
    </form>
  </div>;
}

function Detail({item,id,visit,social,setSocial,profile}) {
  if (!item) return <div className="uc-note">帖子已不可用</div>;
  return <article className="uc-detail">
    {item.crop && <Picture crop={item.crop}/>}
    {!item.crop&&<>
      <Byline profile={profile}/>
      <Gallery key={id} photos={item.photos || (item.photo ? [item.photo] : [])}/>
    </>}
    {item.title && <strong>{item.title}</strong>}
    {item.text&&<div>{item.text}</div>}
    {!!item.tags?.length&&<div className="uc-tags">{item.tags.map(tag=><span key={tag}>#{tag.replace(/^#+/,'')}</span>)}</div>}
    {item.location&&<div className="uc-location">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/>
        <circle cx="12" cy="10" r="2.5"/>
      </svg>
      {item.location}
    </div>}
    {['likes','saves'].map((key,i)=>{
      const active = !!social[key]?.[id];
      return <button key={key} type="button" className="uc-pill" aria-pressed={active}
        onClick={()=>setSocial(s=>({...s,[key]:{...s[key],[id]:!s[key]?.[id]}}))}>
        {active ? ['已点赞','已收藏'][i] : ['点赞','收藏'][i]}
      </button>;
    })}
    {item.crop && <button type="button" className="uc-pill" onClick={()=>visit(5)}>装置地图</button>}
  </article>;
}

const headings={post:'我的笔记',saved:'我的收藏',story:'社区帖子',following:'我的关注',messages:author,more:'更多'};

export function UrbanCommunity({screen,params,visit,posts,social,setSocial,profile}) {
  const {t}=useLanguage();
  if (!Object.hasOwn(headings,screen)) return null;
  const saved=[...posts.filter(p=>social.saves?.[p.id]),...Object.keys(stories).filter(key=>
    key==='owl' ? social.saved : social.saves?.[key])];
  return <div className="uc-screen" key={screen} lang="zh-CN">
    <header>
      <button type="button" aria-label={t('Back','返回')} onClick={()=>visit('back')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
      </button>
      <strong>{headings[screen]}</strong>
    </header>
    <div className="uc-content">
      {screen==='messages' && <Messages social={social} setSocial={setSocial}/>}
      {['story','post'].includes(screen) && <Detail profile={profile} visit={visit} social={social} setSocial={setSocial}
        id={params.slug || params.id} item={stories[params.slug] || posts.find(p=>p.id===params.id)} />}
      {screen==='saved' && (saved.length ? <Cards profile={profile} items={saved} visit={visit}/> : <>
        <div className="uc-note">还没有收藏。点帖子里的书签，就能在这里找到它。</div>
        <button type="button" className="uc-primary" onClick={()=>visit('home')}>浏览社区</button>
      </>)}
      {screen==='following' && <>
        {!social.following && <div className="uc-note">还没有关注的作者</div>}
        <div className="uc-member">
          <button type="button" onClick={()=>visit(4)}>
            <Picture crop={[feed,642,126,96]} width={96}/>{author}
          </button>
          <button type="button" className="uc-pill" aria-pressed={!!social.following}
            onClick={()=>setSocial(s=>({...s,following:!s.following}))}>{social.following?'已关注':'关注'}</button>
        </div>
      </>}
      {screen==='more' && <>
        {['compose','saved','following','messages'].map(target=>
          <button className="uc-row" type="button" key={target} onClick={()=>visit(target)}>
            {target==='compose' ? '发布笔记' : target==='messages' ? '私信' : headings[target]} <span aria-hidden="true">›</span>
          </button>)}
        {posts.length>0 && <><div className="uc-note">我的笔记</div><Cards profile={profile} items={posts} visit={visit}/></>}
      </>}
    </div>
  </div>;
}
