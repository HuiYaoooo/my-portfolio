import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PortfolioPages } from './PortfolioPages.jsx';

const exitDuration = 180;
const prefersReducedMotion = () => typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ReadingTransition({ view, project, projects }) {
  const routeKey = view === 'home' ? null : view === 'project' ? project?.number ?? null : view;
  const makeEntry = () => routeKey === null ? null : {
    key: routeKey, view, project, projects, directEntry: ['01','02','03','04'].includes(project?.number),
  };
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [layers, setLayers] = useState(() => ({ current: makeEntry(), outgoing: null }));
  const layerNodes = useRef(new Map());

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const next = makeEntry();
    // Capture a partially entered page before interrupting its animation, so
    // rapid route changes never flash that outgoing page at full opacity.
    const currentNode = layerNodes.current.get(layers.current?.key)?.querySelector('.content-view');
    const style = currentNode && window.getComputedStyle(currentNode);
    const exitOpacity = style?.opacity ?? '1';
    const exitTransform = style?.transform ?? 'none';
    setLayers(previous => {
      if ((previous.current?.key ?? null) === routeKey) {
        const sameProps = !next || (previous.current.view === view
          && previous.current.project === project && previous.current.projects === projects);
        if (sameProps && (!reducedMotion || !previous.outgoing)) return previous;
        return { current: next, outgoing: reducedMotion ? null : previous.outgoing };
      }
      // Each continuous project article replaces the previous reader
      // immediately, including when leaving it for another project.
      const direct = next?.directEntry || ['01','02','03','04'].includes(previous.current?.project?.number);
      return {
        current: next && direct ? { ...next, directEntry: true } : next,
        outgoing: !reducedMotion && !direct && previous.current
          ? { ...previous.current, exitOpacity, exitTransform }
          : null,
      };
    });
  }, [routeKey, view, project, projects, reducedMotion]);

  useLayoutEffect(() => {
    if (!layers.outgoing || reducedMotion) return;
    const outgoing = layers.outgoing;
    const timer = window.setTimeout(() => {
      setLayers(previous => previous.outgoing === outgoing
        ? { ...previous, outgoing: null } : previous);
    }, exitDuration);
    return () => window.clearTimeout(timer);
  }, [layers.outgoing, reducedMotion]);

  return <>{[layers.current, layers.outgoing].filter(Boolean).map(entry => {
    const current = entry === layers.current;
    return <div
      key={entry.key}
      ref={node => {
        if (node) layerNodes.current.set(entry.key, node);
        else layerNodes.current.delete(entry.key);
      }}
      className={`reading-layer ${current ? 'is-current' : 'is-outgoing'}`}
      data-direct-entry={current && entry.directEntry || undefined}
      aria-hidden={current ? undefined : true}
      inert={current ? undefined : true}
      style={current ? undefined : {
        '--reading-exit-opacity': entry.exitOpacity,
        '--reading-exit-transform': entry.exitTransform,
      }}
    >
      <PortfolioPages view={entry.view} project={entry.project} projects={entry.projects} />
    </div>;
  })}</>;
}
