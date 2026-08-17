/**
 * One spelling of "is there a DOM here".
 *
 * v1 guarded `typeof document === 'undefined'` in two modules and skipped the
 * check in two others; nothing broke only because Lit's SSR path never calls
 * connectedCallback. That made the inconsistency look deliberate when it was
 * accidental, so it gets a name and every module imports it.
 */
export const canUseDOM = typeof document !== 'undefined';
