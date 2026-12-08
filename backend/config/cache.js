const NodeCache = require("node-cache");

// Shared cache instance with 60-second TTL for hubs:all
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
