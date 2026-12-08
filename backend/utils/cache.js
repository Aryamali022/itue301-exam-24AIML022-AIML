const NodeCache = require('node-cache');

// One shared in-memory cache for the whole process.
// stdTTL: entries expire after 60 seconds; checkperiod: how often expired keys are swept.
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const CACHE_KEYS = {
  DOCTORS: 'doctors:all',
};

module.exports = { cache, CACHE_KEYS };
