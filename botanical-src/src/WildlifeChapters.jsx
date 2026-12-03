import { useLanguage } from './i18n.jsx';
import map from './media/wildlife/habitat-map.webp';
import bracket from './media/wildlife/bracket-study.webp';
import wayfinding from './media/wildlife/wayfinding.webp';
import island from './media/wildlife/mallard-island.webp';
import hotel from './media/wildlife/cricket-hotel.webp';
import guide from './media/wildlife/field-guide.webp';
import ar from './media/wildlife/ar-marker.webp';
import nestWorkshop from './media/wildlife/nest-workshop.webp';
import insectWorkshop from './media/wildlife/insect-workshop.webp';

const signs = import.meta.glob('./media/wildlife/sign-*.webp', {eager:true, import:'default'});
const species = [
  ['swift','Beijing swift','北京雨燕','Roof cavities','屋檐空隙'],
  ['chipmunk','Chipmunk','金花鼠','Garden woodland','园林林地'],
  ['mallard','Mallard','绿头鸭','Lake margins','湖岸浅水区'],
  ['cricket','Chinese cricket','中华斗蟋','Cracks in the ground','地表缝隙'],
  ['owl','Long-eared owl','长耳鸮','Winter roosts in trees','越冬的树木'],
];

export function SourceLine({label,pages}) {
  const {t}=useLanguage();
  return <div className="wildlife-source">{label} <span>{t('pp. '+pages,'第 '+pages+' 页')}</span></div>;
}

export function Research() {
  const {t}=useLanguage();
  return <>
    <section className="wildlife-map wildlife-chapter">
      <div>
        <SourceLine label={t('Site research','场地调研')} pages="5–6"/>
        <h2>{t('Where does wildlife fit in old Beijing?', '北京老城里，动物住在哪里？')}</h2>
        <p>{t('We mapped wildlife habitats alongside green spaces and traced how the city had changed. Swifts nest in the timberwork of Zhengyangmen. Long-eared owls spend the winter in the trees at the Temple of Heaven. At Shichahai, hard embankments have left mallards fewer places to come ashore.',
        '我们把动物栖息点和绿地叠在老城地图上，再对照城市建设的变化。正阳门的木构件间有雨燕筑巢，天坛的树木为长耳鸮提供越冬之所。什刹海的湖岸硬化后，绿头鸭能上岸歇脚的地方却变少了。')}</p>
        <p>{t('A gap beneath a roof or a low bank at the water’s edge can make a site usable. We looked for ways to restore those features and help residents recognize them.',
        '一处檐下的空隙、一段贴近水面的缓岸，都可能决定动物能否留在这里。我们想在街区里补回这些细小的栖息空间，也让居民能辨认它们。')}</p>
      </div>
      <figure>
        <img src={map} width="1420" height="1386" alt={t('Habitat and green space map of central Beijing','北京老城栖息点与绿地分布图局部')} fetchPriority="high"/>
        <figcaption>{t('Central Beijing. Brown crosses mark swift habitats, orange dots mark mallard habitats and green dots identify green spaces for improvement.', '北京老城局部。褐色十字是雨燕栖息点，橙点是绿头鸭栖息点，绿点是可更新的绿地。')}</figcaption>
      </figure>
    </section>

    <section className="wildlife-chapter">
      <SourceLine label={t('Species & wayfinding','物种研究与导视')} pages="8–17"/>
      <h2>{t('Five species, five signs to look for', '把五种动物的栖息线索画进路标')}</h2>
      <p>{t('We compared where five species nest, shelter or rest. Each symbol pairs an animal’s outline with a feature of its habitat. The swift sits beneath a roofline. The owl appears against a tree.',
      '我们比较了五种动物筑巢、藏身或停栖的习性，把动物轮廓和栖息环境画在一起。雨燕背后是屋顶线，长耳鸮背后是一棵树。')}</p>
      <svg aria-hidden="true" focusable="false" width="0" height="0" style={{position:'absolute'}}>
        <defs>
          <filter id="wildlife-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 .82  0 0 0 0 .91  0 0 0 0 1  -.4 -1.35 -.15 1.88 0"/>
          </filter>
        </defs>
      </svg>
      <ul className="wildlife-species">
        {species.map(([key,en,zh,habitat,place])=><li key={key}>
          <img src={signs['./media/wildlife/sign-'+key+'.webp']} alt="" loading="lazy"/>
          <div>{t(en,zh)}<small>{t(habitat,place)}</small></div>
        </li>)}
      </ul>
      <figure className="wildlife-wayfinding">
        <img src={wayfinding} width="2400" height="1076" loading="lazy" alt={t('Detail of the neighborhood wildlife map','北京动物搜寻地图局部')}/>
      </figure>
      <p>{t('A neighborhood map tells visitors where to start. Direction signs repeat the animal symbol along the way. At the site, a viewing frame places its silhouette against the actual habitat, so visitors know where to look even when the animal is out of sight.',
      '街区入口的搜寻地图告诉居民从哪儿出发，沿途的方向牌重复同一个物种符号。到了栖息点，框景装置把动物剪影叠在眼前的环境里。即使动物暂时不在，人也知道该往哪里看。')}</p>
    </section>

    <section className="wildlife-chapter" id="wildlife-design" tabIndex="-1">
      <SourceLine label={t('Habitat proposals','栖息装置提案')} pages={t('8, 18–20','8、18–20')}/>
      <h2>{t('What can a nest box borrow from an old roof?', '古建的斗拱，怎样变成雨燕巢箱？')}</h2>
      <p>{t('The survey of swift nests pointed to sheltered gaps between wooden roof brackets. We used that arrangement to design a box with a narrow entrance. Where the eaves are high enough, the box fits underneath. Along low houses, several boxes share a raised post.',
      '调查古建筑里的雨燕巢位时，我们注意到，层层叠起的斗拱之间留有遮蔽良好的空隙。我们借鉴这种构造，为巢箱留出狭窄入口。屋檐够高，就把巢箱装在檐下。遇到低矮的平房，则用独立支架抬高一组巢箱。')}</p>
      <figure className="wildlife-bracket">
        <img src={bracket} width="1590" height="607" loading="lazy" alt={t('Study combining timber brackets and artificial nesting cavities','斗拱构件与人工巢箱组合方式研究')}/>
        <figcaption>{t('From left to right, roof brackets, nest box forms and the combined design.', '从左到右依次是斗拱构件、人工巢箱和组合方案。')}</figcaption>
      </figure>
    </section>
  </>;
}

export function OtherHabitats(){
  const {t}=useLanguage();
  return <div className="wildlife-pair wildlife-other">
    <section>
      <img src={island} width="1800" height="733" loading="lazy" alt={t('Proposed planted islands at the lake edge','湖岸生态浮岛设计效果图')}/>
      <h3>{t('A resting place for mallards','给绿头鸭一处落脚点')}</h3>
      <p>{t('Where a steep bank cuts off access to land, a planted island offers a low resting spot on the water. Reused plastic bottles keep it afloat.', '陡直的驳岸让绿头鸭难以上岸。用回收塑料瓶托起种有水生植物的浮岛，鸭子便可在靠近水面的地方停歇。')}</p>
    </section>
    <section>
      <img src={hotel} width="1800" height="799" loading="lazy" alt={t('Proposed insect shelter made of stacked tiles','叠瓦昆虫旅馆设计效果图')}/>
      <h3>{t('Shelter between roof tiles','把瓦片间的缝隙留给斗蟋')}</h3>
      <p>{t('Crickets hide in small crevices near the ground. Stacked curved tiles leave gaps of different sizes. Paper tubes and wood fill some of the gaps to form an insect hotel.', '中华斗蟋常藏在地表的石缝和土隙里。我们将弧形瓦片层层叠放，在部分空隙里填入纸筒和木料，形成有不同大小藏身处的昆虫旅馆。')}</p>
    </section>
  </div>;
}

export function Fieldwork(){
  const {t}=useLanguage();
  return <section className="wildlife-practice">
    <SourceLine label={t('Prototypes & workshops','原型与制作记录')} pages="23–26"/>
    <h2>{t('What we made and tried together','从纸上导览到动手搭建')}</h2>
    <p>{t('We designed a wildlife education website and printed a pocket guide for walks. In the AR prototype, pointing a phone at the Beijing mark brings up a character on screen.', '我们设计了动物科普网站，也把街区导览印成能随身携带的手册。在 AR 原型里，手机镜头对准 Beijing 标识，画面上就会出现一个角色。')}</p>
    <div className="wildlife-media-pair">
      <figure><img src={guide} width="1500" height="963" loading="lazy" alt=""/><figcaption>{t('Printed field guide','印制的街区手册')}</figcaption></figure>
      <figure><img src={ar} width="1100" height="1020" loading="lazy" alt=""/><figcaption>{t('Character over the Beijing mark in the AR prototype','AR 原型中叠加在标识上的角色')}</figcaption></figure>
    </div>
    <p>{t('At the workshops, participants built wooden swift boxes and assembled an insect shelter from tubes, stones and tiles. The photographs document the builds. The project report does not track whether wildlife later used them.', '工作坊里，参与者用木板制作雨燕巢箱，又用纸筒、石块和瓦片搭建昆虫旅馆。照片记录了制作过程，原稿未记录动物后续入住的情况。')}</p>
    <div className="wildlife-pair wildlife-builds">
      <figure><img src={nestWorkshop} width="221" height="136" loading="lazy" alt=""/><figcaption>{t('Assembling a swift box','制作雨燕巢箱')}</figcaption></figure>
      <figure><img src={insectWorkshop} width="433" height="211" loading="lazy" alt=""/><figcaption>{t('Building an insect shelter','搭建昆虫旅馆')}</figcaption></figure>
    </div>
  </section>;
}
