import {hydrateRoot} from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './lens.css';
import './global.css';

const pages: Record<string, () => Promise<{default: any}>> = {
  home: () => import('./pages/home'), check: () => import('./pages/check'), compare: () => import('./pages/compare'),
  dict: () => import('./pages/dict'), guides: () => import('./pages/guides'), article: () => import('./pages/article'),
  legal: () => import('./pages/legal'), admin: () => import('./pages/admin'),
};
const {page, props} = JSON.parse(document.getElementById('page')!.textContent!);
pages[page]().then(({default: Page}) => hydrateRoot(document.getElementById('root')!, <Page {...props} />));
