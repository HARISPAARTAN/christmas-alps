import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/outfit/latin-500.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import './ui/styles.css';
import { App } from './ui/App';
import { boot } from './store/store';

registerSW({ immediate: true });
void boot().then(() => render(<App />, document.getElementById('app')!));
