import { useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import './urban-social.css';

// Keep every hotspot and changed detail registered to the original PNG.
function box(x, y, w, h) {
  return {left:x/786*100+'%', top:y/1704*100+'%', width:w/786*100+'%', height:h/1704*100+'%'};
}

function OwlPost({social, setSocial}) {
  const {t} = useLanguage();
  const {liked=true, saved=false, comments=[]} = social;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const trigger = useRef(null);

  function showComments(event) {
    trigger.current = event.currentTarget;
    setOpen(true);
  }
  function closeComments() {
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  }
  function sendComment(event) {
    event.preventDefault();
    const comment = draft.trim();
    if (!comment) return;
    setSocial(prev => ({...prev, comments:[comment, ...(prev.comments || [])]}));
    setDraft('');
  }

  return <div className="urban-social">
    <button type="button" className="us-target" style={box(28,1480,354,140)}
      aria-label={t('Write a comment','写评论')} onClick={showComments} />
    <button type="button" className="us-target" style={box(382,1480,128,140)}
      aria-label={t('Like the owl story','点赞长耳鸮的故事')} aria-pressed={liked}
      onClick={() => setSocial(prev => ({...prev, liked:!(prev.liked ?? true)}))} />
    <button type="button" className="us-target" style={box(510,1480,124,140)}
      aria-label={t('Save the owl story','收藏长耳鸮的故事')} aria-pressed={saved}
      onClick={() => setSocial(prev => ({...prev, saved:!prev.saved}))} />
    <button type="button" className="us-target" style={box(634,1480,136,140)}
      aria-label={t('View my comments','查看我的评论')} onClick={showComments} />

    {!liked && <svg aria-hidden="true" className="us-mark" viewBox="0 0 44 44" style={box(398,1529,44,44)}>
      <path d="M22 37C19 34 5 24 5 16C5 6 16 4 22 11C28 4 39 6 39 16C39 24 25 34 22 37Z" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>}
    {saved && <svg aria-hidden="true" className="us-mark" viewBox="0 0 44 44" style={box(524,1527,44,44)}>
      <path d="M8 9Q8 4 13 4H31Q36 4 36 9V39L22 31L8 39Z" fill="#f65655" />
    </svg>}
    {comments.length > 0 && <span className="us-count" style={box(701,1523,74,52)}>{23 + comments.length}</span>}

    {open && <div className="us-comments" onKeyDown={event => {
      if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
        event.stopPropagation();
        closeComments();
      }
    }}>
      <div className="us-shade" onClick={closeComments} aria-hidden="true" />
      <div className="us-sheet" role="dialog" aria-label={t('My comments','我的评论')} lang="zh-CN">
        <div className="us-caption">
          <strong>我的评论</strong>
          <button type="button" aria-label={t('Close comments','关闭评论')} onClick={closeComments}>×</button>
        </div>
        <small>仅在本次预览中可见</small>
        <div className="us-messages" aria-live="polite">
          {comments.map((text,i) => <div key={comments.length-i}>{text}</div>)}
        </div>
        <form onSubmit={sendComment}>
          <input autoFocus type="text" placeholder="写下评论" aria-label={t('Comment text','评论内容')}
            value={draft} onChange={event => setDraft(event.target.value)} maxLength={180} />
          <button type="submit" disabled={!draft.trim()}>发送</button>
        </form>
      </div>
    </div>}
  </div>;
}

export function UrbanSocial({screen, social, setSocial}) {
  const {t} = useLanguage();
  if (screen === 3) return <OwlPost social={social} setSocial={setSocial} />;
  if (screen !== 4) return null;
  return <div className="urban-social">
    <button className="us-target" type="button" style={box(397,230,120,120)}
      aria-label={t('Follow this member','关注该用户')} aria-pressed={!!social.following}
      onClick={() => setSocial(prev => ({...prev, following:!prev.following}))} />
    {social.following && <>
      <svg style={box(431,264,52,52)} viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="23" fill="#f65655" stroke="white" strokeWidth="4"/>
        <path d="m16 26 7 7 14-16" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <span className="us-followers" style={box(47,707,74,52)}>136</span>
    </>}
  </div>;
}
