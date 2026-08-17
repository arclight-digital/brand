// Registers <arclight-wordmark>. Importing this module has a side effect by design;
// import './wordmark.js' instead if you only want the class.
import { ArclightWordmark } from './wordmark.js';

if (!customElements.get('arclight-wordmark'))
  customElements.define('arclight-wordmark', ArclightWordmark);
ArclightWordmark[Symbol.for('tagName')] = 'arclight-wordmark';

export { ArclightWordmark };
