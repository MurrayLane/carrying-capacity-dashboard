// The build's id, set by vite.config.js at each publish ('dev' when run outside a build, as in the tests).
/* global __BUILD_ID__ */
export const BUILD_ID = typeof __BUILD_ID__ === 'undefined' ? 'dev' : __BUILD_ID__;
// Adds the id as a query, so a browser cannot answer with a copy or a forward remembered from an earlier publish.
export const withBuild = url => `${url}${url.includes('?') ? '&' : '?'}v=${BUILD_ID}`;
