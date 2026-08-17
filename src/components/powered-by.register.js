// Registers <arclight-powered-by>. Importing this module has a side effect by design;
// import './powered-by.js' instead if you only want the class.
import { ArclightPoweredBy } from './powered-by.js';

if (!customElements.get('arclight-powered-by'))
  customElements.define('arclight-powered-by', ArclightPoweredBy);
ArclightPoweredBy[Symbol.for('tagName')] = 'arclight-powered-by';

export { ArclightPoweredBy };
