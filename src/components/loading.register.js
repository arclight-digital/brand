// Registers <arclight-loading>. Importing this module has a side effect by design;
// import './loading.js' instead if you only want the class.
import { ArclightLoading } from './loading.js';

if (!customElements.get('arclight-loading'))
  customElements.define('arclight-loading', ArclightLoading);
ArclightLoading[Symbol.for('tagName')] = 'arclight-loading';

export { ArclightLoading };
