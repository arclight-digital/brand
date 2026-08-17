// Registers <arclight-by>. Importing this module has a side effect by design;
// import './by-arclight.js' instead if you only want the class.
import { ArclightBy } from './by-arclight.js';

if (!customElements.get('arclight-by')) customElements.define('arclight-by', ArclightBy);
ArclightBy[Symbol.for('tagName')] = 'arclight-by';

export { ArclightBy };
