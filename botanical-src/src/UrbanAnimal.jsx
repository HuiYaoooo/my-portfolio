import eaves from './media/swift-eaves.webp';
import post from './media/swift-post.webp';
import hotel from './media/wildlife/cricket-hotel.webp';
import island from './media/wildlife/mallard-island.webp';
import chipmunk from './media/wildlife/ui-chipmunk.webp';
import habitat from './media/wildlife/ui-chipmunk-habitat.webp';
import cricket from './media/wildlife/ui-cricket.webp';
import mallard from './media/wildlife/ui-mallard.webp';
import owl from './media/wildlife/ui-owl.webp';
import gardens from './media/wildlife/ui-owl-gardens.webp';
import signs from './media/wildlife/ui-owl-signs.webp';
import './urban-animal.css';

// Chinese in-app copy and illustrations follow the species studies (pp. 8–12)
// and design proposals (pp. 18–20). Workshop bookings are illustrative.
const animals = {
  swift: {
    name:'雨燕',
    life:'雨燕的翅膀狭长，尾端略有分叉，飞翔时两翼像一把弯弓。每年春天，北京雨燕从非洲返回北京，在正阳门等古建筑的檐下筑巢、育雏。到了夏末，它们又启程南飞。',
    activity:'制作木质巢箱',
  },
  mallard: {
    name:'绿头鸭',portrait:mallard,
    life:'在什刹海、北海公园和颐和园都能见到绿头鸭。雄鸭的头部泛着绿色光泽。它们在水边取食植物的嫩芽和种子，也吃水生昆虫和小型甲壳动物。',
    design:'生态浮岛',
    how:'什刹海的岸边有些地方筑起了陡直的石壁，鸭子难以上岸。设计在湖边加了一座贴近水面的浮岛，让绿头鸭有地方歇脚。',
    drawing:island,dimensions:[1800,733],alt:'湖岸边的生态浮岛效果图',
    note:'浮岛底层用回收的塑料瓶提供浮力，上层铺设种植板，栽种水生植物。',
    activity:'制作生态浮岛',
  },
  chipmunk: {
    name:'金花鼠',portrait:chipmunk,
    life:'金花鼠的背上有五条纵纹，尾巴几乎和身体一样长。它擅长攀树，两颊的颊囊可以暂存食物。它把种子带到林间各处，也帮助树木传播种子。',
    design:'林下栖息地与导视牌',
    how:'北京古典园林里的松柏为金花鼠提供食物和藏身处。它在隐蔽处挖洞筑巢。方案在树下围出一小片地，保留落叶、枯枝和石头。',
    drawing:habitat,dimensions:[889,232],alt:'用枯枝、落叶和石头营造林下栖息地的示意图',
    note:'附近的导视牌把动物剪影印在可转动的木块上。转动木块，可以辨认金花鼠和同一片林地里的鸟。',
    activity:'制作金花鼠导视牌',
  },
  cricket: {
    name:'中华斗蟋',portrait:cricket,
    life:'中华斗蟋体长约 13–18 毫米，通体黑褐色。它们常躲在地面的石隙、墙缝里，也会自己挖洞。嫩叶、幼苗和瓜果都可以成为它们的食物。',
    design:'叠瓦昆虫旅馆',
    how:'胡同的砖墙和屋瓦之间有许多小缝。设计借用弧形瓦片叠起时留下的空隙，给斗蟋和其他昆虫留出藏身处。',
    drawing:hotel,dimensions:[1800,799],alt:'叠瓦昆虫旅馆的街区设计图',
    note:'我们在工作坊里把纸筒、石块和瓦片组合起来，保留宽窄不同的空隙。',
    activity:'搭建昆虫旅馆',
  },
  owl: {
    name:'长耳鸮',portrait:owl,
    life:'长耳鸮头顶两侧竖起的羽簇很像一对长耳朵。它的褐色羽毛带着深色纵纹，停在树干旁很难辨认。白天它在树枝上休息，黄昏才开始活动，主要捕食鼠类。',
    design:'园林里的导视牌',
    how:'冬天，长耳鸮有时会聚在一起，在天坛等园林里过冬。高大的树木供它们停栖，林间的空地则提供觅食空间。',
    drawing:gardens,dimensions:[883,280],alt:'故宫、国子监、颐和园和天坛的园林拼贴',
    note:'设计把长耳鸮和树木画成一个符号，放在方向牌上。玻璃框景装置上的剪影与身后的树枝重叠，让人看出它平时停在哪里。',
    activity:'制作长耳鸮导视牌',
  },
};

function Topic({children,en}) {
  return <h4>{children} <span lang="en">/ {en}</span></h4>;
}

function SwiftBoxes(){
  return <>
    <Topic en="Installation">如何安装装置？</Topic>
    <b>Step 1 · 查看制作说明</b>
    <p>在活动现场扫描二维码，查看巢箱图纸和所需工具。下图为原型示意。根据场地条件，选择以下两种方案之一。</p>
    <div className="ua-tools" role="img" aria-label="手机扫码与巢箱制作工具示意图"/>
    <b>Step 2 · 檐下巢箱</b>
    <p>屋檐够高时，可以沿屋檐或阳台下缘固定长条形巢箱。箱体的结构借鉴了古建筑斗拱间的空隙，入口朝向街巷。</p>
    <img className="ua-drawing" width="900" height="1000" src={eaves} alt="檐下巢箱装配分解图"/>
    <b>Step 3 · 独立支架</b>
    <p>遇到低矮的平房或开阔的绿地，则把多个巢箱组合在同一根独立支架上，把巢位抬高。</p>
    <img className="ua-drawing" width="900" height="1000" src={post} alt="独立支架巢箱装配分解图"/>
  </>;
}

export function UrbanAnimal({animal='swift',onBook,canBook=true}) {
  const entry=animals[animal];
  return <div key={animal} lang="zh-CN" className="urban-animal" data-animal={animal}>
    <h3><span lang="en">About</span> {entry.name}</h3>
    {entry.portrait&&<img className="ua-portrait" src={entry.portrait} alt=""/>}
    <article tabIndex="0" className="urban-read-scroll" aria-label={entry.name+'科普与装置设计'}>
      <Topic en="Species">动物科普</Topic>
      <p>{entry.life}</p>
      {animal==='swift'?<SwiftBoxes/>:<>
        <Topic en="Design">{entry.design}</Topic>
        <p>{entry.how}</p>
        <img className="ua-drawing" width={entry.dimensions[0]} height={entry.dimensions[1]} src={entry.drawing} alt={entry.alt}/>
        <p>{entry.note}</p>
      </>}
      <Topic en="Demo activity">模拟活动</Topic>
      <p>{entry.activity}</p>
    </article>
    <button className="urban-book" type="button" onClick={onBook}>{canBook?'确认预约':'去地图'}</button>
  </div>;
}

const owlSigns=[
  ['互动装置','把长耳鸮和其他鸟的剪影印在小木块上。翻动木块，对照不同鸟类的轮廓。'],
  ['框景装置','玻璃上的剪影与远处的树木叠在一起，即使看不到鸟，也能辨认它的停栖环境。'],
  ['方向牌','牌上的长耳鸮符号标出栖息地的方向。树枝和鸟一起构成图案。'],
];

export function OwlArticle(){
  return <article tabIndex="0" lang="zh-CN" className="urban-read-scroll urban-owl" aria-label="长耳鸮与北京古城">
    <Topic en="The long-eared owl & Beijing">长耳鸮与北京古城</Topic>
    <img className="ua-drawing" width="883" height="280" src={gardens} alt={animals.owl.alt}/>
    <Topic en="Guide design">三级导视设计</Topic>
    {owlSigns.map(([title,body],i)=><div className="ua-sign" key={title}>
      <div><b>{title}</b><p>{body}</p></div>
      <div aria-hidden="true" style={{backgroundImage:'url('+signs+')',backgroundPosition:'center '+(i*50)+'%'}}/>
    </div>)}
    <Topic en="Species">物种习性</Topic>
    <p>{animals.owl.life}</p>
    <Topic en="Urban habitat">园林与越冬</Topic>
    <p>{animals.owl.how}</p>
  </article>;
}
