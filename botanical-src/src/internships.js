// Project order and résumé order differ. Keep both independent of display numbers.
export const internships = [
  { project: '#project-shopping-agent', href: '#internship-poizon', en: 'POIZON', zh: '得物' },
  { project: '#project-agent-operations', href: '#internship-nio', en: 'NIO', zh: '蔚来' },
  { project: '#project-knowledge-pipeline', href: '#internship-zhihuishu', en: 'Zhihuishu', zh: '智慧树' },
];

export function experienceSection(hash) {
  if (internships.some(item => item.href === hash)) return 'internships';
  return /^#(experience|education|internships|projects|entrepreneurship|honors)$/.exec(hash)?.[1];
}

export function scrollToExperience(pane, hash, smooth = false) {
  const target = pane?.querySelector(hash);
  if (!target) return;
  const entry = target.matches('.resume-entry');
  const animate = (smooth || entry) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (entry) target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'instant' });
}
