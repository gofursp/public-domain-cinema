const { getRouter } = require('stremio-addon-sdk');
const landingTemplate = require('stremio-addon-sdk/src/landingTemplate');
const addonInterface = require('../addon');
const router = getRouter(addonInterface);
const landingHTML = landingTemplate(addonInterface.manifest);
module.exports = (req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (path === '/' || path === '/configure') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(landingHTML);
    return;
  }
  router(req, res, () => {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ err: 'not found' }));
  });
};
