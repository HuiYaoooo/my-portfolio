import { useEffect, useRef, useState } from 'react';
import swift from './media/wildlife/sign-swift.webp';
import './urban-me.css';

export const initialProfile = {
  name:'檐下听风', bio:'在北京老城散步，寻找屋檐下的雨燕。', city:'北京', avatar:null,
};

function LocalPhoto({file}) {
  const ref = useRef(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={ref} className="um-photo" alt=""/>;
}

export function UserAvatar({profile=initialProfile}) {
  return <span className="um-avatar" aria-hidden="true">
    {profile.avatar ? <LocalPhoto file={profile.avatar}/> : <span/>}
  </span>;
}

function Icon({name}) {
  const paths = {
    back:'M15 5l-7 7 7 7',
    edit:'M4 16l13-13 4 4L8 20l-5 1z M14 6l4 4',
    pin:'M12 21S5 14 5 9a7 7 0 0114 0c0 5-7 12-7 12z M14 9a2 2 0 11-4 0 2 2 0 014 0z',
    message:'M6 18a8 8 0 01-3-6c0-5 4-9 9-9s9 4 9 9-4 8-9 8l-6 2z M8 10h8 M8 14h5',
    saved:'M6 4h12v16l-6-4-6 4z',
    plus:'M12 4v16 M4 12h16',
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={paths[name]}/></svg>;
}

function EditProfile({profile,setProfile,visit}) {
  const [data,setData] = useState(profile);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const picker = useRef(null);
  const update = (key,value)=>setData(p=>({...p,[key]:value}));

  async function choose(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if(!file) return;
    if(!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10*1024*1024) {
      setError('请选择 10 MB 以内的 JPG、PNG 或 WebP 图片。');
      return;
    }
    const url = URL.createObjectURL(file);
    setBusy(true);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      update('avatar',file);
      setError('');
    } catch {
      setError('无法打开这张图片，请换一张。');
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  function save(event) {
    event.preventDefault();
    if(!data.name.trim() || busy) return;
    setProfile({...data,name:data.name.trim(),city:data.city.trim(),bio:data.bio.trim()});
    visit('back');
  }

  return <form className="um-form" autoComplete="off" onSubmit={save}>
    <div className="um-head">
      <button type="button" onClick={()=>visit('back')}>取消</button>
      <strong>编辑资料</strong>
      <button type="submit" disabled={busy || !data.name.trim()}>保存</button>
    </div>
    <div className="um-scroll">
      <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={choose}/>
      <button type="button" className="um-change" disabled={busy} onClick={()=>picker.current.click()}>
        <UserAvatar profile={data}/>{busy?'读取中…':'更换头像'}
      </button>
      {data.avatar&&<button className="um-default" type="button" disabled={busy} onClick={()=>{update('avatar',null);setError('');}}>恢复默认头像</button>}
      {error&&<div role="alert" className="um-tip">{error}</div>}
      <div className="um-inputs">
        <label>昵称<input maxLength={16} placeholder="请输入昵称" required value={data.name} onChange={e=>update('name',e.target.value)}/></label>
        <label>城市<input maxLength={20} placeholder="选填" value={data.city} onChange={e=>update('city',e.target.value)}/></label>
        <label>简介<textarea maxLength={80} rows={3} placeholder="喜欢观察哪种动物？" value={data.bio} onChange={e=>update('bio',e.target.value)}/></label>
      </div>
      <div className="um-tip">资料和头像仅在本次演示中保留。</div>
    </div>
  </form>;
}

function MyPage({profile,visit,posts,bookings,social,draft}) {
  const notes = useRef(null);
  const editing = draft && (draft.title?.trim() || draft.text?.trim() || draft.photos?.length || draft.topics?.length || draft.location);
  const edit = ()=>visit('edit');
  const compose = ()=>visit('compose');
  const start = <button className="um-write" type="button" onClick={compose}><Icon name="plus"/>写笔记</button>;
  return <>
    <div className="um-head">
      <button type="button" className="um-back" aria-label="返回" onClick={()=>visit('back')}><Icon name="back"/></button>
      <button type="button" onClick={edit}><Icon name="edit"/>编辑资料</button>
    </div>
    <div className="um-scroll">
      <div className="um-info">
        <button type="button" className="um-portrait" aria-label="编辑头像" onClick={edit}><UserAvatar profile={profile}/></button>
        <strong>{profile.name}</strong>
        {profile.city&&<span className="um-city"><Icon name="pin"/>{profile.city}</span>}
        {profile.bio&&<div className="um-bio">{profile.bio}</div>}
      </div>
      <div className="um-stats">
        <button type="button" onClick={()=>visit('following')}><b>{Number(Boolean(social.following))}</b>关注</button>
        <button type="button" onClick={()=>{notes.current.focus({preventScroll:true});notes.current.parentElement.scrollTop=notes.current.offsetTop;}}><b>{posts.length}</b>笔记</button>
        <button type="button" onClick={()=>visit('bookings')}><b>{bookings.length}</b>预约</button>
        <button type="button" onClick={()=>visit('messages')}><Icon name="message"/>消息</button>
      </div>
      <div className="um-notes" tabIndex={-1} ref={notes}>
        <div className="um-note-head">
          <strong>我的笔记</strong>
          <button type="button" onClick={()=>visit('saved')}><Icon name="saved"/>收藏</button>
          {posts.length>0&&!editing&&start}
        </div>
        {editing ? <button type="button" className="um-draft" onClick={compose}>
          <span>草稿</span><span>{draft.title || draft.text || draft.location || '未发布的笔记'}</span>继续编辑
        </button> : null}
        {posts.length ? <div className="um-grid">{posts.map(post=>{
          const file=post.photos?.[0] || post.photo;
          return <button type="button" key={post.id} onClick={()=>visit('post',{id:post.id})}>
            {file&&<LocalPhoto file={file}/>}
            <span>{post.title || post.text || '图片笔记'}</span>
            {post.location&&<small><Icon name="pin"/>{post.location}</small>}
          </button>;
        })}</div> : !editing && <div className="um-empty">
          <img src={swift} alt=""/>
          <span>今天在街角遇见了谁？</span>
          {start}
        </div>}
      </div>
    </div>
  </>;
}

export function UrbanMe({screen,...props}) {
  return <section className="urban-me" lang="zh-CN" aria-label={screen==='edit'?'编辑资料':'我的主页'}>
    {screen==='edit'?<EditProfile {...props}/>:<MyPage {...props}/>}
  </section>;
}
