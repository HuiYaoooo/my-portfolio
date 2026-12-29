import { useLanguage } from './i18n.jsx';
import './case-access.css';

const origin = (import.meta.env.VITE_CASE_ORIGIN || 'https://cases.yaohui.me').replace(/\/$/, '');

const symbols = {
  conversation: <><path d="M3 5h18v12H10l-5 4v-4H3z"/><path d="M7 9h10M7 13h6"/></>,
  compare: <path d="M2 5h8v14H2zM14 5h8v14h-8zM5 9h2m10 0h2M5 13h2m10 0h2"/>,
  review: <path d="M9 6h12M9 12h12M9 18h8M2 6l1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2"/>,
  experiment: <><path d="M4 12h3c4 0 4-6 8-6h4M7 12c4 0 4 6 8 6h4"/><circle cx="3" cy="12" r="1.5"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="18" r="2"/></>,
  trend: <path d="M3 3v17h18M6 15l5-5 3 2 7-7m-5 0h5v5"/>,
  trace: <><path d="M5 7v8a3 3 0 0 0 3 3h2m4 0h2a3 3 0 0 0 3-3V9"/><circle cx="5" cy="5" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="19" cy="7" r="2"/></>,
  outline: <path d="M3 4h18M3 9h3v9h3M6 12h3m3 0h9m-9 6h7"/>,
  search: <><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 8h6m-6 4h3"/></>,
  publish: <path d="M5 21V3h10l4 4v14zM14 3v5h5M8 14l3 3 5-6"/>,
};
const processIcons = {
  dewu: ['conversation','compare','review','experiment'],
  nio: ['trend','conversation','trace','compare'],
  zhihuishu: ['outline','search','review','publish'],
};

export function CaseProcess({ project }) {
  return <section className="case-process" aria-labelledby="case-process-title">
    <h2 id="case-process-title">{project.approach}</h2>
    <p>{project.reasoning}</p>
    <ol>
      {project.steps.map(([title, caption], index) => <li key={title}>
        <span className="case-step-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            {symbols[processIcons[project.caseSlug][index]]}
          </svg>
        </span>
        <span className="case-step-caption"><strong>{title}</strong>{caption}</span>
      </li>)}
    </ol>
  </section>;
}

export function CaseAccess({ project }) {
  const { language, t } = useLanguage();
  const inbox = 'huiyao0607@sjtu.edu.cn';
  const request = 'mailto:' + inbox + '?subject=' + encodeURIComponent(t('Case study request · ', '申请查看完整案例 · ') + project.title);
  return <section className="case-access" aria-labelledby="case-access-title">
    <div className="case-access-label">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
        <rect x="4.25" y="8" width="11.5" height="9" rx="1.5"/>
        <path d="M7 8V5.5a3 3 0 0 1 6 0V8M10 11v3"/>
      </svg>
      {t('Full case study','完整案例')}
    </div>
    <div className="case-access-row">
      <h2 id="case-access-title">{project.caseTopics}</h2>
      <a className="case-access-link" href={origin+'/'+project.caseSlug+'?lang='+language} aria-describedby="case-access-policy" referrerPolicy="no-referrer">
        {t('Open full case','查看完整案例')}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7" /></svg>
      </a>
    </div>
    <div className="case-access-policy" id="case-access-policy">
      <p>{t('An invitation link opens the case directly. If your email is on the guest list, follow the link in your inbox to skip the application. Other visitors can request access after verification.', '持专属邀请链接可直接阅读。已在白名单的访客点击邮件中的验证链接即可免填申请表，其他访客验证后可申请查看。')}</p>
      <p>{t('Access logs include the invitation or email, time and result. Full cases are watermarked.', '系统会记录邀请来源或邮箱、访问时间和结果。完整案例带有专属水印。')} <a href={request}>{t('Trouble opening the case? Email me.', '无法打开时，可邮件联系。')}</a></p>
    </div>
  </section>;
}
