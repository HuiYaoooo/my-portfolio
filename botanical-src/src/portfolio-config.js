import { philippinesContent, babylmContent } from './content/new-projects.js';

export const projects = [
  { title: 'Urban Wildlife', fullTitle:'Urban Wildlife Return Plan', category: 'PRODUCT · ECOLOGY', number: '01', cover: '/assets/wildlife.png', color: '#7399fd', route:'#project-wildlife', href:'/assets/project_urban_wildlife.pdf', pdf:'/assets/project_urban_wildlife.pdf', pdfDirection:'horizontal', demoKind:'urban', role:'Project Leader', summary:'A participatory design project exploring how people and wildlife can share Beijing’s urban spaces. Habitat installations, a community app, AR education and hands-on workshops connect wildlife discovery with opportunities to take part in conservation.' },
  { title: 'HiHi Companion', fullTitle:'AI-Driven Emotional Eating Companion System', category: 'PRODUCT · EMOTION', number: '02', cover: '/assets/hihi.png', color: '#d99cc1', route:'#project-hihi', href:'/assets/project_hihi_friends.pdf', pdf:'/assets/project_hihi_friends.pdf', pdfDirection:'vertical', demo:'/hihi-demo/index.html?v=20261026-1', demoKind:'hihi', role:'Core member · Independently built the product demo', summary:'HiHi is an AI dining companion for young people who often eat alone. Combining a character-based companion with an app, it brings together mood-aware food suggestions, mealtime conversation, and meal-and-emotion logging to make everyday dining feel more connected and attentive to personal feelings.' },
  { title: 'Emotional Journal', category: 'PRODUCT · WELLBEING', number: '03', cover: null, color: '#70c8ba', route:'#project-mood', href:'/?app=journal', demo:'/?app=journal', demoKind:'mood', role:'Product design · Development · Deployment', summary:'A mobile-first emotional journal for recording feelings, recognizing triggers and finding a small act of self-care.' },
  { ...philippinesContent, number:'04', color:'#76c3b9', route:'#project-philippines', cover:'/assets/philippines-cover.png', pdf:'/assets/project_philippines.pdf', pdfDirection:'vertical' },
  { ...babylmContent, title:'BabyLM', zh:{...babylmContent.zh,title:'BabyLM'}, number:'05', color:'#d99cc4', route:'#project-babylm', cover:'/assets/babylm-poster-cover.png', pdf:'/assets/project_babylm_poster.pdf', pdfDirection:'vertical', presentation:'poster' },
  { title: 'Plastic Waste Explorer', fullTitle:'Southeast Asia Plastic Waste Explorer', category:'RESEARCH · DATA', number:'06', cover:'/assets/research-preview.jpg', color:'#7399fd', route:'#project-research', href:'https://plasticwastedata.org/', site:'https://plasticwastedata.org/', role:'Research · Data modelling · Visualization', summary:'An evidence-led explorer tracing plastic-waste flows across ASEAN-10. It connects 2014–2024 bilateral trade data with 2022 source attribution and CSP-MFA v12.1, linking routes, polymer composition, material pathways, and impacts while keeping observed, estimated, and modelled evidence distinct.', features:['2014–2024 bilateral trade routes','2022 source and composition attribution','CSP-MFA v12.1 flows and impacts'] },
  { title:'Photography', fullTitle:'Fragments in Transit', category:'PHOTOGRAPHY', number:'07', color:'#7399fd', route:'#photography', gallery:true, summary:'A photographic notebook of places, weather, architecture, and moments in between.' },
];
export const articleLayouts={'01':'is-wildlife','02':'is-hihi','03':'is-journal','04':'is-floodplain'};
const routeAliases={'#portfolio':'#home','#project-page-wildlife':'#project-wildlife','#project-page-hihi':'#project-hihi','#project-page-mood':'#project-mood','#project-page-research':'#project-research'};
export const currentRoute=()=>routeAliases[window.location.hash]||window.location.hash||'#home';

export const projectGroups=[
  {id:'product',title:'Product & Interaction',zh:'产品与交互',numbers:['01','02','03']},
  {id:'landscape',title:'Landscape & Resilience',zh:'景观与韧性',numbers:['04']},
  {id:'research',title:'AI & Data',zh:'AI 与数据',numbers:['05','06']},
  {id:'photography',title:'Photography',zh:'摄影',numbers:['07']},
];

export const materialModes = [
  ['flow', 'FLOW', '脉络流光'],
  ['ripple', 'RIPPLE', '触碰波纹'],
  ['porcelain', 'PORCELAIN', '原色陶瓷'],
];
