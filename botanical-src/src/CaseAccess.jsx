import { ReadingGate } from './ReadingGate.jsx';
import './case-access.css';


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
  return <ReadingGate key={project.caseSlug} project={project}/>;
}
