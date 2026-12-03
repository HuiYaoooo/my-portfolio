import {createRoot} from 'react-dom/client';
import './base.css';
import {LanguageProvider, useLanguage} from './i18n.jsx';
import {UrbanDemo} from './UrbanDemo.jsx';

function App(){
  const {t,language,setLanguage}=useLanguage();
  return <main className="wildlife-story">
    <UrbanDemo>
      <header>
        <span>Beijing · {t('Interactive prototype','交互原型')}</span>
        <button aria-label={t('中文提示','English hints')} onClick={()=>setLanguage(language==='en'?'zh':'en')}>{t('中文','EN')}</button>
      </header>
      <h1>{t('Urban Wildlife','城市动物回归计划')}</h1>
    </UrbanDemo>
  </main>;
}
createRoot(document.getElementById('root')).render(<LanguageProvider><App/></LanguageProvider>);
