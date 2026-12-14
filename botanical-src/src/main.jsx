import React from "react";
import { createRoot } from "react-dom/client";
import { useMobileMedia } from './useMobileMedia.js';
import { MobilePortfolio } from './MobilePortfolio.jsx';
import { LanguageProvider } from "./i18n.jsx";
import './language-switch.css';
import './home-composition.css';
import './reading-layout.css';
import './arrival.css';
import "./styles.css";
import "./mobile.css";

// A direct phone link to a project never needs to pull in the desktop scene.
const Desktop = React.lazy(() => import('./App.jsx').then(m => ({default:m.App})));
function App() {
  const mobile = useMobileMedia();
  const locale = params.get('lang');
  const initialLanguage = locale === 'en' || locale === 'zh' ? locale : mobile ? 'zh' : 'en';
  return <LanguageProvider initialLanguage={initialLanguage}>
    {mobile ? <MobilePortfolio/> : <React.Suspense fallback={null}><Desktop/></React.Suspense>}
  </LanguageProvider>;
}

const params = new URLSearchParams(location.search);
const journalOnly = params.get('app') === 'journal';
const JournalApp = React.lazy(() => import('./JournalApp.jsx'));
if (journalOnly) document.title = 'Emotional Journal';
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {journalOnly ? <React.Suspense fallback="Opening journal…">
      <div className="journal-standalone"><JournalApp initialLocale={params.get('lang') || 'en'} /></div>
    </React.Suspense> : <App />}
  </React.StrictMode>,
);
