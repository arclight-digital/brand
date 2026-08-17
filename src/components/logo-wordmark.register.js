// Registers <arclight-logo-wordmark>. Importing this module has a side effect by design;
// import './logo-wordmark.js' instead if you only want the class.
import { ArclightLogoWordmark } from './logo-wordmark.js';

if (!customElements.get('arclight-logo-wordmark'))
  customElements.define('arclight-logo-wordmark', ArclightLogoWordmark);
ArclightLogoWordmark[Symbol.for('tagName')] = 'arclight-logo-wordmark';

export { ArclightLogoWordmark };
