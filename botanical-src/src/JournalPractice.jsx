import {useEffect, useState} from 'react';
import './journal-practice.css';

export const careNames={
  breathe:['Focus on breathing','回到呼吸'],
  music:['Choose a familiar song','情绪歌单'],
  move:['A little movement','微小活动'],
};
export const careMinutes={breathe:1,music:5,move:3};
const prompts={
  breathe:['Breathe in for 4 seconds and out for 6. Pause whenever you like.',
    '吸气 4 秒，呼气 6 秒。按自己的节奏来，随时可以暂停。'],
  music:['Play a familiar song on your device. Listen for one sound you enjoy.',
    '用自己的播放器放一首熟悉的歌，听听里面哪一种声音让你喜欢。'],
  move:['Gently roll your shoulders or take a slow walk. Choose a movement that feels comfortable.',
    '慢慢转动肩膀，或起身走一走。选一个让身体觉得舒服的动作。'],
};

function duration(id,t){
  return careMinutes[id]+t(' min',' 分钟');
}

// Expand the overlapping ink lines with the breath. The written cues and
// timer still work when the visitor has turned off motion.
const lines=Array.from({length:17},(_,i)=>{
  const y=4.5*(i-8);
  return 'M2 49 C65 '+(44-y)+' 109 '+(12-y)+' 164 47 S249 '+(62+y)+' 318 48';
}).join(' ');

function PracticeTimer({activity,setActivity,visible,t}){
  const length=careMinutes[activity]*60000;
  const [elapsed,setElapsed]=useState(0);
  const [start,setStart]=useState(null);
  const running=start!==null;
  const done=elapsed>=length;
  const phase=elapsed%10000;
  const breathing=activity==='breathe';
  const step=phase<4000?phase/4000:(10000-phase)/6000;
  const rhythm=.42+.58*(1-Math.cos(Math.PI*step))/2;
  const left=Math.ceil((length-elapsed)/1000);

  useEffect(()=>{
    if(start===null)return;
    // Keep the phase cue and countdown on the same elapsed-time clock.
    const tick=()=>{
      const ms=Math.min(length,performance.now()-start);
      setElapsed(ms);
      if(ms===length||!visible||document.hidden)setStart(null);
    };
    tick();
    const interval=setInterval(tick,100);
    document.addEventListener('visibilitychange',tick);
    return ()=>{
      clearInterval(interval);
      document.removeEventListener('visibilitychange',tick);
    };
  },[start,visible,length]);

  function toggle(){
    if(running){
      setElapsed(Math.min(length,performance.now()-start));
      setStart(null);
    }else{
      if(done)setElapsed(0);
      setStart(performance.now()-(done?0:elapsed));
    }
  }

  const action=running?t('Pause','暂停'):done?t('Repeat','再做一次'):
    elapsed?t('Resume','继续'):t('Start','开始');
  const cue=done?t('Practice complete','练习完成'):
    !running?(elapsed?t('Paused','已暂停'):t('Ready when you are','准备好就开始')):
    breathing?(phase<4000?t('Breathe in','吸气'):t('Breathe out','呼气')):
    activity==='music'?t('Listen','聆听'):t('Move gently','轻轻活动');

  return <section className="jp-practice">
    <button type="button" className="jp-back" onClick={()=>setActivity(null)}>
      {t('Back to practices','返回练习列表')}
    </button>
    <h3>{t(...careNames[activity])}</h3>
    <p>{t(...prompts[activity])}</p>
    <svg viewBox="0 0 320 96" className="jp-lines" aria-hidden="true">
      <path d={lines} style={{'--rhythm':breathing?rhythm:1}} vectorEffect="non-scaling-stroke"/>
    </svg>
    <div className="jp-reading">
      <span role="status">{cue}</span>
      <span role="timer" aria-label={t('Time remaining','剩余时间')}>
        {Math.floor(left/60)}:{String(left%60).padStart(2,'0')}
      </span>
    </div>
    <div className="jp-track" aria-hidden="true"><span style={{transform:'scaleX('+elapsed/length+')'}}/></div>
    <button type="button" className="jp-action" onClick={toggle}>{action}</button>
  </section>;
}

export function JournalPractice({activity,setActivity,visible=true,t}){
  if(activity)return <PracticeTimer key={activity} {...{activity,setActivity,visible,t}}/>;
  return <section className="jp-practice">
    <h3>{t('Choose a practice','选一个练习')}</h3>
    {Object.keys(careNames).map(id=><button key={id} className="jp-row"
      type="button" onClick={()=>setActivity(id)}>
      <span>{t(...careNames[id])}</span><small>{duration(id,t)}</small>
    </button>)}
  </section>;
}
