// Registers <arclight-watermark>. Importing this module has a side effect by design;
// import './watermark.js' instead if you only want the class.
import { ArclightWatermark } from './watermark.js';

if (!customElements.get('arclight-watermark'))
  customElements.define('arclight-watermark', ArclightWatermark);
ArclightWatermark[Symbol.for('tagName')] = 'arclight-watermark';

export { ArclightWatermark };
