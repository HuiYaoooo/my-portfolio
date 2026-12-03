import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { LanguageProvider } from "./i18n.jsx";
import "./styles.css";

const params = new URLSearchParams(location.search);
const journalOnly = params.get('app') === 'journal';
const JournalApp = React.lazy(() => import('./JournalApp.jsx'));
if (journalOnly) document.title = 'Emotional Journal';
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {journalOnly ? <React.Suspense fallback="Opening journal…">
      <div className="journal-standalone"><JournalApp initialLocale={params.get('lang') || 'en'} /></div>
    </React.Suspense> : <LanguageProvider><App /></LanguageProvider>}
  </React.StrictMode>,
);
