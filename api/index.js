const { getRouter } = require('stremio-addon-sdk');
const addonInterface = require('../addon');
const router = getRouter(addonInterface);
module.exports = (req, res) => {
  router(req, res, () => {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ err: 'not found' }));
  });
};
