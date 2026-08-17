// Registers <arclight-favicon>. Importing this module has a side effect by design;
// import './favicon.js' instead if you only want the class.
import { ArclightFavicon } from './favicon.js';

if (!customElements.get('arclight-favicon'))
  customElements.define('arclight-favicon', ArclightFavicon);
ArclightFavicon[Symbol.for('tagName')] = 'arclight-favicon';

export { ArclightFavicon };
