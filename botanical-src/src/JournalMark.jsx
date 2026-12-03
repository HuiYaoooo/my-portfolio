// Overlapping fine lines give each sample a distinctive mark in both views.
const marks={
  sad:[2.1,2,7.2,3], irritated:[5.2,9,1,.8], calm:[0,2,1.7,0], happy:[4.7,6,2.2,0],
  anxious:[7,3,4,1], tired:[3.3,4,5.7,2],
};
const drawings = new Map();
function outline(id){
  if(drawings.has(id))return drawings.get(id);
  const [wave,count,slant,phase]=marks[id];
  const rings=Array.from({length:26},(_,i)=>{
    const radius=12+i*.98, twist=i*.04+phase;
    const coords=Array.from({length:104},(_,j)=>{
      const a=2*Math.PI*j/104;
      const r=radius+wave*Math.sin(count*(a-twist))+slant*Math.cos(2*a+twist);
      return (50+r*Math.cos(a)).toFixed(2)+' '+(50+r*Math.sin(a)).toFixed(2);
    });
    return 'M'+coords.join('L')+'Z';
  });
  drawings.set(id,rings.join(''));
  return drawings.get(id);
}
export function Mark({id}){
  return <svg className="ej-mark" viewBox="0 0 100 100" aria-hidden="true"><path d={outline(id)} fill="none" stroke="currentColor" strokeWidth=".65"/></svg>;
}
