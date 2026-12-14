import { useSyncExternalStore } from 'react';

export const MOBILE_QUERY = '(max-width: 700px), (max-width: 960px) and (pointer: coarse) and (orientation: landscape)';
const phone = window.matchMedia(MOBILE_QUERY);

function subscribe(listener) {
  phone.addEventListener('change', listener);
  return () => phone.removeEventListener('change', listener);
}
const getSnapshot = () => phone.matches;

export function useMobileMedia() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
