import { useLanguage } from './i18n.jsx';
import { ExternalArrow } from './ExternalArrow.jsx';
import './next-project.css';

export function NextProject({ project, total, prepare }) {
  const { t } = useLanguage();
  return <a className="next-project" href={project.route} onFocus={prepare}
    onPointerEnter={prepare} onPointerDown={prepare}>
    <span className="next-project-meta">
      <span>{t('Next project','下一个作品')}</span>
      <span>{project.number} / {String(total).padStart(2,'0')}</span>
    </span>
    <span className="next-project-title">{project.title}<ExternalArrow/></span>
  </a>;
}
