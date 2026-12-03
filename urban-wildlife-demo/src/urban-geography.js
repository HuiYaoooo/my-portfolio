// WGS84 to local meters at central Beijing. All features and sites share this projection.
export function point([lng,lat]) { return [(lng-116.38)*85400,(39.90-lat)*111100]; }
const groups={
  motorway:3,trunk:3,primary:3,secondary:2,tertiary:2,
  residential:1,unclassified:1,living_street:1,minor:1,service:0,path:0,footway:0
};
export function prepare({bounds:[west,south,east,north],roads,areas,landmarks}){
  function feature([kind,name,coords]){
    const vertices=coords.map(point);
    const box=[Infinity,Infinity,-Infinity,-Infinity];
    for(const [x,y] of vertices){
      box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
    }
    const path=new Path2D();
    vertices.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
    return {path,box,kind,name,rank:groups[kind]??1,center:vertices[Math.floor(vertices.length/2)]};
  }
  return {bounds:[...point([west,north]),...point([east,south])],
    places:landmarks.map(([name,coords])=>[name,...coords]),
    roads:roads.map(feature).sort((a,b)=>b.rank-a.rank),areas:areas.map(feature)};
}

export function drawMap(ctx, data, view, width, height, ratio, markers, places) {
  const {x,y,z}=view, ox=width/2-x*z,oy=height/2-y*z;
  const left=-ox/z,right=(width-ox)/z,top=-oy/z,bottom=(height-oy)/z;
  const visible=({box:b})=>b[0]<=right&&b[1]<=bottom&&b[2]>=left&&b[3]>=top;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#eeeae0';ctx.fillRect(0,0,width+1,height+1);
  ctx.setTransform(z*ratio,0,0,z*ratio,ox*ratio,oy*ratio);
  const fills={park:'#cadfae',water:'#a6d7ea',building:'#ded9ce'};
  for(const a of data.areas){
    if(!visible(a))continue;
    ctx.fillStyle=fills[a.kind]||fills.park;
    ctx.fill(a.path);
  }
  const roads=data.roads.filter(r=>visible(r)&&(r.rank>0||z>.145));
  const layers=Array.from({length:4},()=>new Path2D());
  for(const r of roads)layers[r.rank].addPath(r.path);
  const widths=[.8,1.45,2.6,4].map(v=>v*Math.max(.84,Math.sqrt(z/.105)));
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const outline of [true,false]) for(const [i,path] of layers.entries()){
    ctx.lineWidth=(widths[i]+(outline?(i>=2?1.45:.65):0))/z;
    ctx.strokeStyle=outline?(i>=2?'#cbc5bc':'#dcd8d1'):i===3?'#fff6d8':'#fff';
    ctx.stroke(path);
  }
  // Avoid overlapping labels, pins and map controls.
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const occupied=markers.map(([a,b])=>[a-20,b-46,a+20,b+2]);
  occupied.push([width-43,height-146,width,height],[0,0,76,33],[0,height-21,width,height]);
  const placed=new Set();
  ctx.textAlign='center';ctx.textBaseline='middle';
  function label(name,[mx,my],landmark,vertical=false){
    if(!name||placed.has(name))return;
    let a=ox+mx*z,b=oy+my*z;
    if(a<-10||b<-10||a>width+10||b>height+10)return;
    const s=landmark?12:10.5;
    ctx.font=(landmark?'600 ':'400 ')+s+'px "PingFang SC", sans-serif';
    const hw=vertical?9:ctx.measureText(name).width/2+6,hh=vertical?name.length*6+4:10;
    function clear(x,y){
      return x>=hw&&x+hw<=width&&y>=hh&&y+hh<=height&&
        !occupied.some(([l,t,r,d])=>x+hw>l&&x-hw<r&&y+hh>t&&y-hh<d);
    }
    if(!clear(a,b)){
      if(!landmark||a<0||a>width||b<0||b>height)return;
      const side=Math.max(hw,Math.min(a,width-hw));
      const available=[[side,b],[side,b+13],[side,b-13],[a-hw-8,b],[a+hw+8,b]]
        .find(([x,y])=>clear(x,y));
      if(!available)return;
      [a,b]=available;
    }
    occupied.push([a-hw,b-hh,a+hw,b+hh]);placed.add(name);
    ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.9)';
    ctx.fillStyle=landmark?'#46555d':'#706b63';
    function paint(str,at){ctx.strokeText(str,a,at);ctx.fillText(str,a,at);}
    if(vertical)[...name].forEach((letter,i)=>paint(letter,b+12*(i-(name.length-1)/2)));
    else paint(name,b);
  }
  for(const [name,lng,lat] of [...data.places,...places])label(name,point([lng,lat]),true);
  for(const r of roads){
    if(!r.name||r.name.length>10||!/[\u3400-\u9fff]/.test(r.name)||(z<.19&&r.rank<2))continue;
    const [l,t,b,d]=r.box;
    label(r.name,r.center,false,(d-t)>(b-l)*2);
  }
}
