// The static build expects an API. For the embedded walkthrough, return sample
// responses in this iframe only. No chat, meal notes or photos leave the page.
function sampleReply({session,messages}) {
  const text=messages.at(-1)?.content;
  const replies={
    '想吃暖暖的':'要不要来一碗热汤面？',
    '想要清爽一点':'拌面和蔬菜卷，哪一个更合你现在的胃口？',
    '只想快速解决':'饭团或三明治怎么样？',
    '今天有点累':'今天辛苦啦。想聊一会儿，还是让我安静陪你？',
    '其实发生了一件小事':'慢慢说，我在这里听。',
    '我想聊一句':'好呀。今天有什么想和我分享的？',
  };
  const quiet=text==='你在就好'||text==='先安静陪我';
  const choices=['想吃暖暖的','想要清爽一点','只想快速解决'];
  const choose=session.mode==='choose'||text==='帮我选吃的';
  const reply=quiet?'好，我在这里陪你。':Object.hasOwn(replies,text)?replies[text]:
    choose?'想吃热一点的，还是清爽一点的？':'我在这里陪着你。你也可以点下面的选项，试试另一种陪伴。';
  return {
    reply,primary_need:'meal_support',response_depth:'brief',advice_permission:'not_asked',
    response_strategy:'support',response_blocks:[{kind:'closing',text:reply}],
    intent:choose?'meal_choice':'other',emotion:'unknown',
    next_action:quiet?'quiet_presence':choose?'offer_choices':'listen',
    quick_replies:choose?choices:['帮我选吃的','先安静陪我','我想聊一句'],
    memory_candidate:{should_offer:false,summary:''},safety:{reason:''},
    meta:{source:'fallback',latency_ms:0,retry_count:0},
  };
}

function localMeals(win){
  const doc=win.document;
  const fetch=win.fetch;
  const meals=[];
  let current;
  const releasePhoto=meal=>{
    if(meal?.metadata.photo)win.URL.revokeObjectURL(meal.metadata.photo.url);
  };
  const startFresh=event=>{
    if(event.target.closest('.home-hero .primary-button')){
      releasePhoto(current);
      current=null;
    }
  };
  win.document.addEventListener('click',startFresh,true);
  const json=value=>new Response(JSON.stringify(value),{headers:{'content-type':'application/json'}});
  win.fetch=async(input,init={})=>{
    const path=new URL(input.url||input,win.location.href).pathname;
    if(!path.startsWith('/api/'))return fetch.call(win,input,init);
    if(path==='/api/sessions/history')return json({sessions:meals});
    if(path==='/api/memories')return json({memories:[]});
    const data=typeof init.body==='string'?JSON.parse(init.body):null;
    if(path==='/api/agent/respond')return json(sampleReply(data));
    if(path==='/api/sessions'&&init.method==='POST'){
      // Native check-in starts again after navigating back. Retain this
      // meal's photo unless the visitor started a new meal from home.
      current={...data,id:win.crypto.randomUUID(),metadata:current?.metadata||{}};
      return json({session:current,persisted:true});
    }
    const base='/api/sessions/'+current?.id;
    if(current&&path===base+'/photo'){
      releasePhoto(current);
      const photo={url:win.URL.createObjectURL(init.body.get('photo'))};
      current.metadata.photo=photo;
      return json({photo});
    }
    if(current&&path===base&&init.method==='PATCH'){
      const {note,remember_meal,fullness,mood_after}=data;
      const session={...current,completed_at:new Date().toISOString(),mood_after,
        metadata:{...current.metadata,note,fullness,remember_meal}};
      if(remember_meal)meals.unshift(session);
      else releasePhoto(current);
      current=null;
      return json({session,persisted:true});
    }
    return new Response(null,{status:404});
  };
  return ()=>{
    doc.removeEventListener('click',startFresh,true);
    releasePhoto(current);
    meals.forEach(releasePhoto);
    win.fetch=fetch;
  };
}

// The standalone app has no deep links. Use its own navigation and validation,
// including back, to keep all the visitor's selected values when moving around.
export function connectMealPreview(doc,onPhaseChange,onError){
  const disconnect=localMeals(doc.defaultView);
  const phases=['before','during','after'];
  let goal,reported,revision,frame,timeout;
  function sync(){
    frame=null;
    const page=doc.querySelector('.flow-screen[data-flow-current=true]');
    if(!page)return;
    const number=parseInt(doc.querySelector('.app-header__title span')?.textContent,10);
    const phase=phases[number-1];
    if(!goal){
      const active=phase||(page.querySelector('.home-hero')?'before':null);
      if(active&&reported!==active){
        reported=active;
        onPhaseChange(active);
      }
      return;
    }
    if(phase===goal){
      reported=goal;
      goal=null;
      clearTimeout(timeout);
      page.querySelector('.mobile-scroll')?.scrollTo({top:0});
      return;
    }
    let button;
    if(phase==='before'){
      // Hunger and mode already default to 有点饿 and 想聊聊. Fill only a missing mood.
      button=page.querySelector('.mood-option.is-selected')
        ?page.querySelector('.primary-button')
        :[...page.querySelectorAll('.mood-option')].find(option=>option.textContent.includes('平静'));
    }else if(phase==='during'&&goal==='after'){
      button=doc.querySelector('.meal-finish-chip');
    }else{
      button=doc.querySelector('.app-header button[aria-label="返回"]')
        ||page.querySelector('.home-hero button.primary-button,.summary-screen button.primary-button')
        ||doc.querySelector('.bottom-nav button');
    }
    if(button&&!button.disabled)button.click();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
  const observer=new MutationObserver(schedule);
  observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,
    attributeFilter:['data-flow-current','disabled','aria-checked']});
  return {
    go(phase,sequence){
      if(!goal&&reported===phase&&sequence===revision)return;
      goal=phase;
      revision=sequence;
      clearTimeout(timeout);
      timeout=setTimeout(()=>{goal=null;onError();},8000);
      schedule();
    },
    dispose(){
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      observer.disconnect();
      disconnect();
    },
  };
}
