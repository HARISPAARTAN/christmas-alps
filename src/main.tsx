import { render } from 'preact';
import './ui/styles.css';
import { App } from './ui/App';
import { boot } from './store/store';

void boot().then(() => render(<App />, document.getElementById('app')!));
