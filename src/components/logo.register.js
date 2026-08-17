// Registers <arclight-logo>. Importing this module has a side effect by design;
// import './logo.js' instead if you only want the class.
import { ArclightLogo } from './logo.js';

if (!customElements.get('arclight-logo')) customElements.define('arclight-logo', ArclightLogo);
ArclightLogo[Symbol.for('tagName')] = 'arclight-logo';

export { ArclightLogo };
