import { useEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';
import './urban-booking-fields.css';

// Only these fictional details can be entered. No personal data is requested.
const fields = [
  {key:'name', label:['Fill sample name','填入演示姓名'], sample:'示例访客'},
  {key:'id', label:['Fill sample ID','填入演示证件号'], sample:'000000••••••••0000'},
  {key:'phone', label:['Fill sample phone','填入演示手机号'], sample:'000••••0000'},
  {key:'time', label:['Choose a sample time','选择模拟预约时间']},
  {key:'location', label:['Choose a sample location','选择模拟预约位置']},
];

// Example meeting places, not reported sightings or scheduled events.
const activities = {
  swift: ['北京雨燕', ['正阳门 · 城楼外', '永定门 · 城楼外']],
  mallard: ['绿头鸭', ['北海公园 · 湖岸', '什刹海 · 前海岸边']],
  chipmunk: ['金花鼠', ['香山公园 · 林间步道', '国家植物园 · 林缘']],
  owl: ['长耳鸮', ['天坛公园 · 柏林外缘', '景山公园 · 林缘']],
  cricket: ['中华斗蟋', ['中山公园 · 草地边缘', '地坛公园 · 林下步道']],
};
const hours = ['09:00', '10:30', '14:00', '15:30'];

function nextDates() {
  // Use Beijing dates even for visitors in a different time zone.
  const today = new Date(Date.now() + 8 * 3600000);
  return Array.from({length:6}, () => {
    today.setUTCDate(today.getUTCDate() + 1);
    return {
      date: today.toISOString().slice(0,10).replaceAll('-', '.'),
      day: '周' + '日一二三四五六'[today.getUTCDay()],
    };
  });
}

function BookingSheet({field,initial,activity,onConfirm,onClose}) {
  const panel = useRef(null);
  const [dates] = useState(nextDates);
  const [species, places] = activity;
  const isTime = field === 'time';
  const title = isTime ? '选择预约时间' : '选择预约位置';
  const [date,setDate] = useState(dates.find(item => initial.startsWith(item.date))?.date);
  const [hour,setHour] = useState(hours.find(time => initial.endsWith(time)));
  const [place,setPlace] = useState(places.includes(initial) ? initial : '');
  const value = isTime ? (date && hour && date + ' ' + hour) : place;

  useEffect(() => {
    const previous = document.activeElement;
    panel.current.focus({preventScroll:true});
    return () => previous?.focus({preventScroll:true});
  }, []);

  function keyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    } else if (event.key === 'Tab') {
      const buttons = panel.current.querySelectorAll('button:enabled');
      const first = buttons[0], last = buttons[buttons.length-1];
      if (event.shiftKey ? [first,panel.current].includes(event.target) : event.target === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
  }

  return <div className="urban-sheet-layer" onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <div className="urban-booking-sheet" role="dialog" aria-modal="true" aria-label={title}
      lang="zh-CN" ref={panel} tabIndex={-1} onKeyDown={keyDown}>
      <div className="urban-sheet-heading">
        <strong>{title}</strong>
        <button type="button" onClick={onClose}>取消</button>
      </div>
      <div className="urban-sheet-caption">{species} · 模拟预约</div>
      {isTime ? <>
        <div className="urban-sheet-label">日期</div>
        <div className="urban-sheet-options dates" role="group" aria-label="日期">
          {dates.map(item=><button type="button" key={item.date} aria-pressed={date===item.date}
            onClick={()=>setDate(item.date)}>{item.day}<small>{item.date}</small></button>)}
        </div>
        <div className="urban-sheet-label">北京时间</div>
        <div className="urban-sheet-options hours" role="group" aria-label="北京时间">
          {hours.map(item=><button type="button" key={item} aria-pressed={hour===item}
            onClick={()=>setHour(item)}>{item}</button>)}
        </div>
      </> : <div className="urban-sheet-options places" role="group" aria-label="模拟位置">
        {places.map(item=><button type="button" key={item} aria-pressed={place===item}
          onClick={()=>setPlace(item)}>{item}</button>)}
      </div>}
      <button className="urban-sheet-confirm" type="button" disabled={!value} onClick={()=>onConfirm(value)}>
        {isTime ? '确认时间' : '确认位置'}
      </button>
    </div>
  </div>;
}

export function UrbanBookingFields({form, setForm, animal='swift', site, missing, request}) {
  const {t} = useLanguage();
  const [open,setOpen] = useState(null);
  const [species,places] = activities[animal] || activities.swift;

  useEffect(() => {
    if (missing === 'time' || missing === 'location') setOpen(missing);
  }, [missing,request]);

  function update(key, value) {
    setForm(previous => ({...previous, [key]:value}));
  }

  return <>
    <span className="urban-booking-species" lang="zh-CN">{species} · 模拟预约</span>
    <div className="urban-booking-fields" role="group" aria-label={t('Sample appointment details','模拟预约信息')}>
      {fields.map(({key,label,sample}) => {
        const value = form[key] || '';
        return <div className="urban-booking-field" key={key}>
          <button type="button" aria-label={t(...label)+(value ? ' · '+value : '')}
            aria-pressed={sample ? Boolean(value) : undefined} aria-haspopup={sample ? undefined : 'dialog'}
            onClick={()=>sample ? update(key, value ? '' : sample) : setOpen(key)}/>
          <span className="urban-booking-value" aria-hidden="true" lang="zh-CN">{value}</span>
        </div>;
      })}
    </div>
    {open && <BookingSheet key={animal+open} field={open} initial={form[open] || ''}
      activity={[species, site ? [site,...places.filter(place=>place.split(' · ')[0]!==site)] : places]} onClose={()=>setOpen(null)}
      onConfirm={value=>{update(open,value);setOpen(null);}}/>}
  </>;
}
