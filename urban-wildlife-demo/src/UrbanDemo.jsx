import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import screens from './content/urban-ui.json';
import { useLanguage } from './i18n.jsx';
import { UrbanMe, initialProfile } from './UrbanMe.jsx';
import { UrbanCompose } from './UrbanCompose.jsx';
import { UrbanBookingFields } from './UrbanBookingFields.jsx';
import { UrbanSocial } from './UrbanSocial.jsx';
import { CommunityFeed, ProfileFeed, UrbanCommunity } from './UrbanCommunity.jsx';
import { UrbanAnimal, OwlArticle } from './UrbanAnimal.jsx';
import {UrbanMap} from "./UrbanMap.jsx";
import { Animals, Search, UtilityScreen, isUtility } from './UrbanRoutes.jsx';
import './urban-demo.css';

const back=[0,5,23,10,'back','Back','返回'];
const author=[79,5,19,11,4,'View author profile','查看作者主页'];
const swiftTopic=[7,'Beijing swift','雨燕话题',{animal:'swift'}];
// Invisible navigation targets are registered to the original artboards in percent.
const paths=[
  [[0,0,100,100,1,'Enter Urban Wildlife','进入城市动物回归计划']],
  [[31,78,38,10,2,'Sign in to the demo','演示登录'],[79,4,21,10,'help','Help','帮助'],
   [7,90,31,6,'consent','Accept demo terms','勾选模拟登录协议'],[38,90,55,6,'privacy','Preview information','预览说明']],
  [author,[5,23,21,6,3,'Owl topic','长耳鸮话题'],[26,23,18,6,...swiftTopic],
    [44,23,52,6,7,'Insect hotel','昆虫旅馆',{animal:'cricket'}],
    [7,86.5,18,9,5,'Open device map','打开装置地图'],
    [25,86.5,15,9,'saved','Saved posts','我的收藏'],
    [40,84.5,20,11,'compose','Write a post','发帖子'],
    [60,86.5,15,9,'bookings','My bookings','我的预约'],
    [75,86.5,18,9,'me','My profile','我的主页']],
  [back,author],
  [back,[5,47,20,7,3,'Owl topic','长耳鸮话题'],[25,47,22,7,...swiftTopic],
    [79,46,19,8,'saved','Saved posts','我的收藏'],
    [77,5,21,11,'more','More','更多'],[68,37,29,8,'messages','Messages','消息'],
    [3,37,35,9,'following','Connections','关注']],
  [[0,5,24,7.4,'back','Back','返回'],
    [60,87,12,9,'voice','Voice search preview','语音搜索预览'],[72,87,12,9,'bookings','My bookings','我的预约'],
    [84,87,13,9,'scan','AR preview','AR 识别预览']],
  [back,[31,79,38,11,'choose','Confirm species','确认物种']],
  [back],
  [back,[32,79,36,11,'submit','Confirm demo booking','提交模拟预约']],
  [[0,5,24,10,'home','Back to community','回到社区']],
];

const hints={
  0:['Tap Beijing to begin. No account is needed.','轻点 Beijing 开始，无需账号。'],
  1:['Tap 登录 to enter as a guest.','点「登录」以访客身份进入。'],
  2:['Tap + to post. Start a workshop booking from the map at bottom left.','点 ＋ 发帖。想预约搭建活动，点左下角的地图。'],
  3:['Scroll the story, save it or comment below.','在帖子内往下滑，底部可点赞、收藏和评论。'],
  4:['Follow the author or open a post.','点头像旁的 ＋ 关注作者，或打开下方的帖子。'],
  5:['Drag or pinch to explore Beijing. Tap an animal to book.','拖动地图或双指缩放，点动物标记预约搭建。'],
  6:['Select any of the five animals, then tap 确认.','可改选五种动物中的任意一种，再点「确认」。'],
  7:['Scroll inside the app for the full guide.','在 App 内往上滑，阅读完整科普与搭建步骤。'],
  8:['Choose a time and a place. Personal details are samples.','选择时间和地点。个人资料仅使用示例。'],
  9:['Returning to the community. See My bookings for details.','即将返回社区，可在「我的预约」查看记录。'],
  compose:['Choose a cover, write a note and add a topic. Drafts stay in this preview.','选封面、写笔记、加话题。草稿仅留在本次预览。'],
  me:['Edit your profile or open your notes and bookings.','可编辑个人资料、查看笔记与预约。'],
  edit:['Change your avatar, nickname, city and bio.','可更换头像、昵称、城市和简介。'],
  bookings:['View or cancel your demo bookings.','查看或取消本次演示中的预约。'],
};
const fallback=['Changes stay in this preview.','操作仅在本次预览中保留。'];
const frame=(screen,params={})=>({screen,params});
const artIndex=id=>Number.isInteger(id)?id:2;
const loaded=new Map();
function loadScreen(i){
  if(!loaded.has(i)){
    const image=new Image();
    image.src=screens[i].src;
    loaded.set(i,image.decode().then(()=>image).catch(error=>{loaded.delete(i);throw error;}));
  }
  return loaded.get(i);
}

export function UrbanDemo({children}){
  const {t}=useLanguage();
  const [stack,setStack]=useState(()=>{
    const q = new URLSearchParams(location.search);
    const entry = q.get('demo')==='urban' && q.get('app');
    if(entry==='map')return [frame(2),frame(5)];
    return ['me','compose'].includes(entry) ? [frame(2),frame(entry)] : [frame(0)];
  });
  const [profile,setProfile]=useState(initialProfile);
  const [draft,setDraft]=useState({});
  const [transition,setTransition]=useState(null);
  const mapMemory=useRef(null);
  const currentArt=useRef(null);
  const [form,setForm]=useState({});
  const [validation,setValidation]=useState({});
  const [posts,setPosts]=useState([]);
  const [bookings,setBookings]=useState([]);
  const [social,setSocial]=useState({});
  const [agreed,setAgreed]=useState(true);
  const [highlight,setHighlight]=useState(false);
  const [notice,setNotice]=useState(null);
  const [near,setNear]=useState(false);
  const [busy,setBusy]=useState(false);
  const phone=useRef(null), serial=useRef(0), offsets=useRef(new WeakMap());
  const page=stack.at(-1);
  const {screen,params}=page;
  const {animal,site,canBook}=params;
  const actions=paths[screen]||[];
  const item=screens[artIndex(screen)];

  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){setNear(true);observer.disconnect();}
    },{rootMargin:'300px'});
    observer.observe(phone.current);
    return ()=>{observer.disconnect();serial.current++;};
  },[]);
  useEffect(()=>{
    if(!near)return;
    for(const i of new Set([...actions.map(p=>p[4]), ...({2:[3],5:[6],6:[7],7:[8],8:[9]}[screen]||[])])){
      if(Number.isInteger(i))loadScreen(i).catch(()=>{});
    }
  },[near,screen]);
  useLayoutEffect(()=>{
    const saved=offsets.current.get(page);
    if(saved)for(const node of phone.current.querySelectorAll('.urban-layer:not([inert]) [class]')){
      const y=saved.get(node.className);
      if(y)node.scrollTop=y;
    }
  },[page]);
  useEffect(()=>{
    if(screen!==9)return;
    const token=serial.current;
    const timer=setTimeout(()=>{if(token===serial.current)visit('home');},2600);
    return ()=>clearTimeout(timer);
  },[screen]);

  useEffect(()=>{
    if(!transition)return;
    // Also release the inactive page if the browser suspends CSS animations.
    const timeout=setTimeout(()=>setTransition(t=>t===transition?null:t),320);
    return ()=>clearTimeout(timeout);
  },[transition]);

  function selectAnimal(key){
    if(key===animal)return;
    setForm({});setValidation({});setNotice(null);
    setStack([...stack.slice(0,-1),frame(6,{animal:key,site})]);
  }

  async function visit(target,data={},direct=false){
    setNotice(null);
    if(target==='consent'){setAgreed(v=>!v);return;}
    if(screen===1&&target===2&&!agreed&&!direct){
      setNotice(['Tick the circle below 登录 to continue.','请先勾选「登录」下方的圆圈。']);return;
    }
    if(target==='choose')return visit(7,{animal,site,canBook:true});
    if(target==='submit'){
      const missing=!form.time?'time':!form.location?'location':null;
      if(missing){
        setValidation(v=>({missing,request:(v.request||0)+1}));
        return;
      }
      target=9;
    }
    let next;
    if(target==='home'||target===2)next=[frame(2)];
    else if(target==='back')next=stack.length>1?stack.slice(0,-1):[frame(2)];
    else if(direct)next=target===5?[frame(2),frame(5)]:[frame(target)];
    else if(target===9)next=[frame(2),frame(9)];
    else next=[...stack,frame(target,data)];
    const request=++serial.current;
    const previous=currentArt.current;
    setBusy(true);
    try{
      await loadScreen(artIndex(next.at(-1).screen));
      if(serial.current!==request)return;
      if(target===0){mapMemory.current=null;setSocial({});setPosts([]);setProfile(initialProfile);setDraft({});setBookings([]);setAgreed(true);}
      if(target===9)setBookings(list=>[
        {animal,time:form.time,location:form.location,id:request},
        ...list.filter(b=>b.animal!==animal||b.time!==form.time||b.location!==form.location)]);
      if([0,6,9].includes(target))setForm({});
      setValidation({});
      offsets.current.set(page,new Map(Array.from(phone.current.querySelectorAll('.urban-layer:not([inert]) [class]'))
        .filter(node=>node.scrollTop>0).map(node=>[node.className,node.scrollTop])));
      if(phone.current.contains(document.activeElement))phone.current.focus({preventScroll:true});
      // A user can tap the bottom navigation while the top of the phone is off
      // screen. Keep the return button reachable without moving a visible phone.
      const rect=phone.current.getBoundingClientRect();
      const footer=phone.current.closest('.observatory')?.querySelector('.scene-footer');
      const bottom=Math.min(innerHeight,footer?.getBoundingClientRect().top || innerHeight);
      if(screen!==9 && rect.height+14<bottom && rect.bottom>0 && rect.top<bottom &&
        (rect.top<0 || rect.bottom>bottom+1)){
        phone.current.style.scrollMarginBottom=(innerHeight-bottom+6)+'px';
        phone.current.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      }
      const name=next.at(-1).screen;
      const motion = name==='compose'?'rise':screen==='compose'?'dismiss':
        direct||screen===9||target==='home'||screen===0?'fade':target==='back'?'back':'forward';
      setTransition(name===screen || matchMedia('(prefers-reduced-motion: reduce)').matches
        ? null : {previous,screen,motion});
      setStack(next);
    }catch{
      if(serial.current===request)setNotice(['Could not load the screen. Tap again to retry.','画面载入失败，请再点一次。']);
    }finally{if(serial.current===request)setBusy(false);}
  }

  const art=<div key={screen} className="urban-inline-screen" data-show-taps={highlight}>
        <img className="urban-art" alt="" src={item.src} width="786" height="1704"
          loading={screen===0?'lazy':'eager'} draggable="false"/>
        {actions.map(([x,y,w,h,target,en,zh,data])=>
          <button key={en} className="urban-action" type="button" aria-label={t(en,zh)}
            aria-pressed={target==='consent'?agreed:undefined}
            style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}} onClick={()=>visit(target,data)}/>)}
        {screen===1&&!agreed&&<span className="urban-unchecked" aria-hidden="true"/>}
        {screen===2&&<CommunityFeed posts={posts} visit={visit} profile={profile}/>}
        {screen===5&&<UrbanMap visit={visit} memory={mapMemory}/>}
        {(screen===2||screen===5)&&<Search map={screen===5} posts={posts} visit={visit}/>}
        {screen===3&&<OwlArticle/>}
        {screen===4&&<ProfileFeed visit={visit}/>}
        {(screen===3||screen===4)&&<UrbanSocial screen={screen} social={social} setSocial={setSocial}/>}
        {screen===6&&<Animals animal={animal} setAnimal={selectAnimal}/>}
        {screen===7&&<UrbanAnimal animal={animal} canBook={!!canBook}
          onBook={()=>canBook?visit(8,{animal,site}):visit(5)}/>}
        {screen===8&&<UrbanBookingFields form={form} setForm={setForm} animal={animal} site={site} {...validation}/>}
        {screen===9&&<div className="urban-success-note" role="status">即将返回社区 · 可在「我的预约」查看</div>}
        {typeof screen==='string'&&(
          screen==='me'||screen==='edit' ? <UrbanMe {...{screen,visit,profile,setProfile,posts,bookings,social,draft}}/>
          : screen==='compose' ? <UrbanCompose {...{visit,setPosts,draft,setDraft}}/>
          : isUtility(screen) ? <UtilityScreen {...{screen,visit,bookings,setBookings}}/>
          : <UrbanCommunity {...{screen,params,visit,profile,posts,social,setSocial}}/>)}
      </div>;
  useLayoutEffect(()=>{currentArt.current=art;});

  return <section className="wildlife-booking" id="wildlife-app" tabIndex="-1">
    <div className="urban-guide">
      {children}
      <nav className="urban-launch" aria-label={t('Prototype shortcuts','原型快捷入口')}>
        {[[0,'Restart','重新开始'],[2,'Community','社区'],[5,'Map','地图']].map(([i,en,zh])=>
          <button key={i} type="button" onClick={()=>visit(i,{},true)}>{t(en,zh)}</button>)}
        <button type="button" aria-pressed={highlight} onClick={()=>setHighlight(v=>!v)}>
          {highlight?t('Hide hints','隐藏提示'):t('Show taps','可点区域')}
        </button>
      </nav>
      <p className="urban-hint" role="status">{t(...(notice||hints[screen]||fallback))}</p>
    </div>
    <div ref={phone} className="urban-inline-demo" tabIndex="-1" role="group" data-step={screen} aria-busy={busy}
      aria-label={t('Interactive app preview','App 交互演示')}>
      <div className="urban-stack" data-motion={transition?.motion}>
        {transition&&<div key={transition.screen} className="urban-layer" inert aria-hidden="true">
          {transition.previous}
        </div>}
        <div key={screen} className="urban-layer"
          onAnimationEnd={event=>{
            if(event.target===event.currentTarget)setTransition(t=>t===transition?null:t);
          }}>{art}</div>
      </div>
    </div>
  </section>;
}
