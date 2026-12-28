import { memo, useId } from 'react';

const series = (n, fn) => Array.from({ length:n }, (_, i) => fn(i));
const xy = (x, y) => x.toFixed(1) + ',' + y.toFixed(1);

// Draw the back half-turns first. Changing the phase and radius in parallel
// creates the contour strands and offset points along each phosphate backbone.
function helixPoint(t, side, offset=0) {
  const theta = t*Math.PI*3.42 + side*Math.PI - .66 + offset*.11;
  const depth = Math.cos(theta);
  const radius = 54 + 4*Math.sin(t*Math.PI*2) + offset*1.6;
  return [(t-.5)*354 + 12*depth + offset*3, radius*Math.sin(theta)+6*Math.cos(5*t), depth];
}
const slices = 124;
const rungs = series(42, i => {
  const t=(i+.5)/42;
  const [x,y] = helixPoint(t,0);
  const [u,v] = helixPoint(t,1);
  return { d:'M'+xy(x,y)+'L'+xy(u,v), gap:Math.hypot(x-u,y-v)/2-2 };
});
const strands = [-1,1].map(layer => [0,1].map(side => {
  return series(17,i=>{
    const offset = (i-8)/3;
    let continuous = false;
    const path = series(slices+1,j=>{
      const [x,y,z]=helixPoint(j/slices,side,offset);
      if (z*layer<-.04) { continuous=false;return ''; }
      const command=continuous?'L':'M';
      continuous=true;
      return command+xy(x,y);
    }).join('');
    return <path key={i} d={path} strokeDasharray={i%4===0?'0.25 3.5':undefined}
      strokeWidth={i%4===0?1.55:i===9?2.1:.85} strokeOpacity={i%4===0?.94:.36 + .52*(1-Math.abs(offset/3))}/>;
  });
}));

function Helix({ id }) {
  return <g transform="translate(200 132) rotate(-22)" stroke="#96f4e1" strokeLinecap="round" fill="none">
    <defs>
      <linearGradient id={id} x1=".055" x2=".945">
        <stop stopColor="#fff" stopOpacity="0"/><stop offset=".18" stopColor="#fff"/>
        <stop offset=".82" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id={id+'strand'} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-59" y2="59">
        <stop stopColor="#5dbcae"/><stop offset=".3" stopColor="#adffe7"/>
        <stop offset=".51" stopColor="#eafff8"/><stop offset=".81" stopColor="#afffee"/>
        <stop offset="1" stopColor="#4da697"/>
      </linearGradient>
      <mask id={id+'fade'}><rect x="-212" y="-82" width="424" height="164" fill={'url(#'+id+')'} stroke="none"/></mask>
    </defs>
    <g strokeWidth=".75" strokeOpacity=".53">
      <path d="M-186 0H186M-145 -65H145M-145 65H145" strokeDasharray="1 4"/>
      <ellipse rx="17" ry="65" strokeDasharray="2 3"/>
      <path d="M-100 -65V65M99 -65V65" strokeDasharray="1 3"/>
      <path d="M-77 -49L-104 -83H-147M81 48L118 87H153"/>
      <circle cx="-77" cy="-49" r="4"/><circle cx="81" cy="48" r="4"/>
      <path d="M-146 62H-82M76 -62H145" strokeDasharray=".25 4" strokeWidth="2"/>
    </g>
    <g mask={'url(#'+id+'fade)'}>
      <g opacity=".41" stroke="#62cec1">{strands[0]}</g>
      {rungs.map(({d,gap}, i)=><g key={i}>
        <path d={d} strokeWidth="2.8" strokeDasharray={gap+' 4'} stroke={i%3===0?'#cefcf0':'#54bcae'} strokeOpacity=".72"/>
        <path d={d} strokeWidth=".8" strokeDasharray="1 2"/>
      </g>)}
      <g stroke={'url(#'+id+'strand)'}>{strands[1]}</g>
    </g>
  </g>;
}

export const EvaluationIllustration = memo(function EvaluationIllustration() {
  const id='eval'+useId().replace(/[^a-z0-9]/gi,'');
  return <svg viewBox="0 0 400 265" width="100%" fill="none" aria-hidden="true" focusable="false">
    <Helix id={id}/>
  </svg>;
});
