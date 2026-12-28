import { ExternalArrow } from './ExternalArrow.jsx';
import { useLanguage } from './i18n.jsx';
import { internships } from './internships.js';
import './internship-link.css';

export function InternshipLink({ project }) {
  const { t } = useLanguage();
  const work = internships.find(item => item.project === project.route);
  if (!work) return null;
  return <a className="internship-link" href={work.href}>
    <span>{t('Experience', '实习经历')}</span>
    <span>{t(`View my internship at ${work.en}`, `查看我在${work.zh}的实习经历`)}<ExternalArrow /></span>
  </a>;
}
