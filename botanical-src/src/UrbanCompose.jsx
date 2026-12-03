import { useEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import './urban-compose.css';

const photoLimit=9;
const paths={
  back:'m15 5-7 7 7 7', next:'m9 5 7 7-7 7', plus:'M5 12h14M12 5v14',
  photo:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8M3 17l5-5 5 5 3-3 5 5M14 5h8m-4-4v8M8 8h.01',
  pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  hash:'M10 4 7 20m10-16-3 16M5 9h15M4 15h15',
  trash:'M4 6h16M10 3h4m4 3-1 14H7L6 6m4 4v6m4-6v6',
};
function Icon({name}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d={paths[name]}/>
  </svg>;
}

function Thumbnail({file,index,active,onClick}) {
  const ref=useRef();
  useEffect(()=>{
    const url=URL.createObjectURL(file);
    ref.current.src=url;
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  useEffect(()=>{
    if(!active)return;
    const button=ref.current.parentElement;
    const strip=button.parentElement;
    strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.clientWidth)/2;
  },[active,index]);
  return <button className="up-thumb" type="button" aria-label={'编辑第'+(index+1)+'张照片'}
    aria-expanded={active} onClick={onClick}>
    <img ref={ref} alt=""/>
    <span>{index===0?'封面':index+1}</span>
  </button>;
}

async function readable(file) {
  const image=new Image();
  const url=URL.createObjectURL(file);
  image.src=url;
  try { await image.decode(); return true; }
  catch { return false; }
  finally { URL.revokeObjectURL(url); }
}

export function UrbanCompose({visit,setPosts,draft,setDraft}) {
  const {t}=useLanguage();
  const {title='',text='',photos=[],topics='',location=''}=draft;
  const [selected,setSelected]=useState(-1);
  const [pending,setPending]=useState(false);
  const [error,setError]=useState('');
  const picker=useRef();
  const update=(key,value)=>setDraft(prev=>({...prev,[key]:value}));
  const tags=[...new Set(topics.split(/[\s#＃,，、]+/).filter(Boolean))];
  const canPublish=Boolean(title.trim()||text.trim()||photos.length);

  async function pick(event) {
    const files=Array.from(event.target.files);
    event.target.value='';
    if(!files.length)return;
    const next=[...photos];
    let issue='';
    setPending(true);
    for(const file of files){
      if(next.length===photoLimit){issue='最多选择 9 张照片。';break;}
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024||!await readable(file)){
        issue='有照片无法读取，请选 15 MB 以内的 JPG、PNG 或 WebP。';
        continue;
      }
      next.push(file);
      if(!picker.current)return;
    }
    if(!picker.current)return;
    update('photos',next);
    if(next.length>photos.length)setSelected(photos.length);
    setError(issue);
    setPending(false);
  }

  function move(index) {
    const next=[...photos];
    const [photo]=next.splice(selected,1);
    if(index>=0)next.splice(index,0,photo);
    update('photos',next);
    setSelected(index);
    setError('');
  }

  function publish() {
    if(!canPublish||pending)return;
    const post={
      id:crypto.randomUUID?.()||('post-'+Date.now()),
      title:title.trim(), text:text.trim(), photos, photo:photos[0], tags, location:location.trim()
    };
    setPosts(prev=>[post,...prev]);
    setDraft({});
    visit('home');
  }

  return <div className="urban-publish" lang="zh-CN">
    <header>
      <button type="button" aria-label={t('Back','返回')} onClick={()=>visit('back')}><Icon name="back"/></button>
      <strong>发布笔记</strong>
    </header>
    <div className="up-body">
      <input hidden ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pick}/>
      <div className="up-photos" aria-label="笔记照片">
        {photos.length>0 && <div className="up-strip">
          {photos.map((file,i)=><Thumbnail key={i} file={file} index={i} active={selected===i}
            onClick={()=>setSelected(selected===i?-1:i)}/>)}
        </div>}
        {photos.length<photoLimit && <button className="up-add" type="button" disabled={pending}
          aria-label="添加照片" onClick={()=>picker.current.click()}>
          <Icon name={photos.length?'plus':'photo'}/>
          <span>{pending?'读取中…':photos.length?photos.length+' / 9':'添加照片'}</span>
          {!photos.length && <small>最多 9 张</small>}
        </button>}
      </div>
      {selected>=0 && <div className="up-tools" aria-label="照片顺序">
        <button type="button" aria-label="向前移动" disabled={pending||selected===0}
          onClick={()=>move(selected-1)}><Icon name="back"/></button>
        <button type="button" aria-label="向后移动" disabled={pending||selected===photos.length-1}
          onClick={()=>move(selected+1)}><Icon name="next"/></button>
        <button type="button" disabled={pending||selected===0} onClick={()=>move(0)}>{selected===0?'当前封面':'设为封面'}</button>
        <button type="button" aria-label="移除照片" disabled={pending} onClick={()=>move(-1)}><Icon name="trash"/></button>
      </div>}
      {error && <div role="alert">{error}</div>}
      <label className="up-title">
        <input type="text" aria-label="笔记标题" placeholder="填写标题" value={title}
          onChange={e=>update('title',e.target.value)} maxLength={30}/>
        {title && <span>{title.length}/30</span>}
      </label>
      <textarea rows={4} aria-label="帖子内容" placeholder="分享你在城市里遇见的动物…" value={text}
        onChange={e=>update('text',e.target.value)} maxLength={1000}/>
      <label className="up-extra"><Icon name="hash"/>
        <input type="text" aria-label="话题" placeholder="添加话题，空格分隔" value={topics}
          onChange={e=>update('topics',e.target.value)} maxLength={100}/>
      </label>
      <label className="up-extra"><Icon name="pin"/>
        <input type="text" aria-label="地点" placeholder="添加地点" value={location}
          onChange={e=>update('location',e.target.value)} maxLength={60}/>
      </label>
    </div>
    <footer>
      <small>仅本次预览可见，内容不会上传</small>
      <div>
        <button type="button" disabled={pending||!(canPublish||tags.length||location.trim())}
          onClick={()=>visit('back')}>存草稿</button>
        <button type="button" disabled={pending||!canPublish} onClick={publish}>发布</button>
      </div>
    </footer>
  </div>;
}
