import { mountChrome } from './layout.js';
import { mountDashboard } from './dashboard.js';
import { h } from './lib.js';
mountChrome('index.html');
const app = document.getElementById('app');
// plain words for the visitor; the technical message goes to the console
mountDashboard(app).catch(err => { console.error(err); app.replaceChildren(h('div', { class: 'fail', role: 'alert' }, h('h2', {}, 'The dashboard could not start'), h('p', {}, 'The figures could not be loaded. Please reload the page.'), h('p', {}, 'If it keeps happening, please report it on the project\u2019s GitHub repository.'))); });
