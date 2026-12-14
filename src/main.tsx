import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('#root is missing from index.html');
flushSync(() => createRoot(root).render(<App />));

// The engine starts once the markup is in the page.
const engine = document.createElement('script');
engine.type = 'module';
engine.src = `${import.meta.env.BASE_URL}js/hero3d.js?v=3`;
document.body.append(engine);
