import {renderToString} from 'react-dom/server';
import Admin from './pages/admin';
import Article from './pages/article';
import Check from './pages/check';
import Compare from './pages/compare';
import Dict from './pages/dict';
import Guides from './pages/guides';
import Home from './pages/home';
import Legal from './pages/legal';
export {viewEasy} from './engine.js';

const pages: Record<string, any> = {home: Home, check: Check, compare: Compare, dict: Dict, guides: Guides, article: Article, legal: Legal, admin: Admin};
export const render = (page: string, props: any) => { const P = pages[page]; return renderToString(<P {...props} />); };
