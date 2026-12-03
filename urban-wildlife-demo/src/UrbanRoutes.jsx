import {sites} from './urban-sites.js';
import {useState} from 'react';
import {useLanguage} from './i18n.jsx';
import ar from './media/wildlife/ar-marker.webp';
import './urban-routes.css';

// Coordinates mark the centers of the five original symbols on screen 07.
export const animals = {
  chipmunk:['金花鼠','Chipmunk',50,35.5,'导视牌制作'],
  mallard:['绿头鸭','Mallard',16.3,46.5,'生态浮岛搭建'],
  swift:['雨燕','Swift',83.8,46.5,'巢箱制作'],
  cricket:['中华斗蟋','Cricket',28.8,65.5,'昆虫旅馆搭建'],
  owl:['长耳鸮','Long-eared owl',71.4,65.5,'导视牌制作'],
};
export function Animals({animal,setAnimal}){
  const {t}=useLanguage();
  return <div role="group" aria-label={t('Choose a species','选择动物')}>
    {Object.entries(animals).map(([key,[name,en,x,y]])=>
      <button key={key} type="button" className="urban-species" aria-label={t(en,name)}
        aria-pressed={animal===key} style={{left:x+'%',top:y+'%'}} onClick={()=>setAnimal(key)}>
        <span>{name}</span>
      </button>)}
  </div>;
}

export function Search({map,visit,posts}){
  const {t}=useLanguage();
  const [query,setQuery]=useState('');
  const [active,setActive]=useState(false);
  const entries=map
    ? sites.map(([animal,site])=>[site+' · '+animals[animal][0],animals[animal][1],6,{site,animal}])
    : [['长耳鸮与北京古城','owl',3],['鸟类科普博主小A','author profile',4],['装置与分布地图','map',5],
       ...Object.entries(animals).map(([animal,[cn,en]])=>[cn+'科普',en,7,{animal}]),
       ...posts.map(p=>[p.title||p.text||'图片笔记',[p.text,...p.tags,p.location,'post'].join(' '),'post',{id:p.id}])];
  const matches=entries.filter(([cn,en])=>(cn+en).toLowerCase().includes(query.trim().toLowerCase()));
  const choose=([,,target,params])=>visit(target,params);
  return <div className={'urban-search'+(map?' urban-search-map':'')}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setActive(false);setQuery('');}}}>
    <input type="search" autoComplete="off" value={query} onFocus={()=>setActive(true)}
      aria-label={map?t('Find a workshop','搜索活动地点或动物'):t('Search this prototype','搜索原型中的页面')}
      onChange={e=>setQuery(e.target.value)}
      onKeyDown={e=>{
        if(e.key==='Escape'){e.stopPropagation();e.currentTarget.blur();}
        if(e.key==='Enter'&&!e.nativeEvent.isComposing&&matches.length)choose(matches[0]);
      }}/>
    {active&&<div className="urban-results">{matches.length?matches.map((row,i)=>
      <button type="button" key={i} onPointerDown={e=>e.preventDefault()} onClick={()=>choose(row)}>{row[0]}</button>
    ):'没有找到相关内容'}</div>}
  </div>;
}

const titles={bookings:'我的预约',help:'使用帮助',privacy:'预览说明',scan:'AR 识别',voice:'语音搜索'};
export function UtilityScreen({screen,visit,bookings,setBookings}){
  const [cancel,setCancel]=useState(null);
  const title=titles[screen];
  if(!title)return null;
  const row=(label,target,params)=> <button className="ur-row" type="button"
    onClick={()=>visit(target,params)}>{label}<span aria-hidden="true">›</span></button>;
  return <section className="urban-utility" lang="zh-CN" aria-label={title}>
    <header><button type="button" onClick={()=>visit('back')} aria-label="返回">‹</button>{title}</header>
    <div className="ur-body">
      {screen==='bookings'&&<>
        <div className="ur-muted">{bookings.length?'仅保存在本次演示中':'还没有预约，去地图上找一场搭建活动吧。'}</div>
        {bookings.map(b=><div key={b.id} className="ur-card ur-ticket">
          <strong>{animals[b.animal][0]} · {animals[b.animal][4]}</strong>
          <div>{b.time}</div><div>{b.location}</div>
          {cancel===b.id?<div>取消这次预约？
            <button onClick={()=>setCancel(null)}>保留</button>
            <button onClick={()=>{setBookings(all=>all.filter(x=>x.id!==b.id));setCancel(null);}}>确认取消</button>
          </div>:<button onClick={()=>setCancel(b.id)}>取消预约</button>}
        </div>)}
        <button type="button" className="ur-primary" onClick={()=>visit(5)}>打开地图</button>
      </>}
      {screen==='scan'&&<>
        <div className="ur-card ur-ticket">镜头对准手册上的 Beijing 标记，动物角色就会出现在画面里。</div>
        <img src={ar} alt="手册标识上方的 AR 角色"/>
        <div className="ur-muted">原型示意，不会打开相机。</div>
      </>}
      {screen==='voice'&&<>
        <div className="ur-muted">演示不会打开麦克风。选一个示例词，查看对应活动。</div>
        <div className="ur-card">{Object.entries(animals).map(([animal,[name]])=>
          <div key={animal}>{row(name,6,{animal})}</div>)}</div>
      </>}
      {screen==='help'&&<div className="ur-card ur-ticket">
        点「登录」进入社区。底部 ＋ 可以发布图文，左侧地图可以预约搭建活动。点作者头像查看主页。
      </div>}
      {(screen==='help'||screen==='privacy')&&<div className="ur-card ur-ticket">
        这是本地体验用的设计原型，登录、发帖和预约均为模拟操作。重新开始或刷新页面会清空记录。请勿填写真实个人信息。
      </div>}
    </div>
  </section>;
}
export const isUtility=screen=>Object.hasOwn(titles,screen);
