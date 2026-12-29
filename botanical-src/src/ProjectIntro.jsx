import { ExternalArrow } from './ExternalArrow.jsx';
import { useLanguage } from './i18n.jsx';
import './project-intro.css';

// Keep individual credits separate from what the team designed or measured.
const introductions = {
  '#project-wildlife': {
    dates: '2022.03 — 2023.02',
    overview: [
      'A proposal for Beijing’s old neighborhoods invites residents to follow habitat signs through the hutongs and build nest boxes for swifts.',
      '这份北京老城更新提案邀请居民沿着胡同里的路标寻找动物栖息的线索，再动手为雨燕搭建巢箱。',
    ],
    outcome: [
      'Wayfinding for five species, habitat designs and a community app prototype.',
      '为五种动物设计的导视系统、栖息装置方案和社区应用原型。',
    ],
  },
  '#project-hihi': {
    dates: '2025.07 — 2025.08',
    overview: [
      'HiHi is an AI companion for people who eat alone. It helps them choose a meal, chats as they eat and asks how they feel afterward.',
      'HiHi 是一位陪你吃饭的 AI 伙伴。餐前，它根据心情帮你选菜，餐中陪你聊天，餐后再问问你的感受。',
    ],
    role: [
      'Core team member. I built the interactive prototype independently.',
      '团队核心成员，独立搭建交互原型。',
    ],
    outcome: ['First place in the Food Sustainability Track.', '食品可持续赛道第一名。'],
  },
  '#project-mood': {
    overview: [
      'A journal for tracing a feeling back to a moment in your day. Each entry keeps the event and your physical sensations alongside the emotion.',
      '有些感受，回到当时的情境才容易理解。写日记时，可以把发生的事、身体的反应和当时的情绪一起记下来。',
    ],
    outcome: [
      'A working app that saves entries on your device and suggests a short exercise for the mood you choose.',
      '可直接试写的日记应用。记录保存在本机，应用根据心情推荐简短的关怀练习。',
    ],
  },
  '#project-philippines': {
    overview: [
      'In San Simon, Philippines, seasonal floods threaten homes along the Pampanga River. Our plan uses locally recovered plastic to build panels for elevated housing.',
      '在菲律宾圣西蒙，邦板牙河的季节性洪水威胁着沿岸住宅。我们提出在社区内回收废塑料，制成架高住宅所需的板材。',
    ],
    role: ['Team lead', '小组组长'],
    outcome: [
      'Thirteen drawings connect flood risk maps to a plan for water storage, housing and a community recycling factory.',
      '13 张图纸从洪水风险分析展开，呈现蓄水系统、住宅和社区回收工厂的规划方案。',
    ],
  },
  '#project-babylm': {
    dates: '2026.04 — 2026.08',
    overview: [
      'How much can a model learn from a language that accounts for just 10% of its training data? We varied the mix of languages while keeping the total at 50 million tokens.',
      '如果一种语言只占训练数据的 10%，模型能从中学到多少？我们用 5000 万个词元训练模型，比较不同语言配比下的学习效果。',
    ],
    role: ['Co-author on a four-person research team', '四人合作研究，共同作者'],
    outcome: [
      'In the trilingual model, Dutch and Indonesian each accounted for 10% of training and reached about three times the token efficiency of their monolingual baselines.',
      '荷兰语和印度尼西亚语各占训练数据的 10%，词元效率都达到单语训练的约 3 倍。',
    ],
  },
  '#project-research': {
    overview: [
      'Where does Southeast Asia’s imported plastic waste come from? The map traces trade routes into ten ASEAN countries from 2014 to 2024. The full platform also explores material composition and environmental impacts.',
      '东南亚进口的废塑料来自哪里？地图呈现了 2014 至 2024 年间废塑料流入东盟十国的路径。完整平台还可查看材料构成和环境影响。',
    ],
    // HS 3915 totalTonnes in data/research/trade-snapshots.json, THA-2018 and THA-2024.
    outcome: [
      'Thailand imported about 147,000 tonnes of plastic waste in 2024, down from 548,000 tonnes in 2018.',
      '泰国的废塑料进口量从 2018 年的约 54.8 万吨降至 2024 年的约 14.7 万吨。',
    ],
  },
};

export function ProjectIntro({ project, children, titleArt }) {
  const { t } = useLanguage();
  const intro = introductions[project.route] ?? (project.outcome && {
    dates: project.dates, overview: [project.summary], outcome: [project.outcome],
  });
  if (!intro) return null;
  const role = intro.role ? t(...intro.role) : project.role;
  const research = project.presentation === 'poster' || !!project.site;
  return <header className="project-intro">
    <div className="project-intro-meta">
      <span>{project.number} / {project.category}</span>
      {intro.dates && <span>{intro.dates}</span>}
    </div>
    <div className="project-intro-title"><h1>{project.demoKind === 'urban' ? project.fullTitle : project.title}</h1>{titleArt}</div>
    {project.site && <a className="project-platform-link" href={project.site} target="_blank" rel="noopener noreferrer">
      {t('Explore the full platform', '打开废塑料探索平台')} <ExternalArrow />
    </a>}
    <p className="project-intro-overview">{t(...intro.overview)}</p>
    <dl>
      {role && <div>
        <dt>{project.contribution ? role : t('My role', '我的角色')}</dt>
        <dd>{project.contribution ?? role}</dd>
      </div>}
      <div>
        <dt>{project.resultLabel ?? (research ? t('Key finding', '主要发现') : t('Outcome', '核心成果'))}</dt>
        <dd>{t(...intro.outcome)}</dd>
      </div>
    </dl>
    {children && <div className="project-intro-actions">{children}</div>}
  </header>;
}
