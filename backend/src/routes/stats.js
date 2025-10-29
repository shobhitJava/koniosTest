const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

let cachedStats = null;          // store last computed stats
let lastModifiedTime = 0;        // track file modification time

// Watch file for changes — invalidates cache when file changes
fs.watch(DATA_PATH, () => {
  console.log('Data file changed — invalidating cache');
  cachedStats = null;
});

// GET /api/stats
router.get('/', (req, res, next) => {
  // If we already have cached stats, return them immediately
  if (cachedStats) {
    return res.json({ ...cachedStats, cached: true }); // flag to show it's cached
  }

  fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
    if (err) return next(err);

    try {
      const items = JSON.parse(raw);

      // Intentional heavy CPU calculation (now done once per file change)
      const stats = {
        total: items.length,
        averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
      };

      // Save in cache
      cachedStats = stats;

      res.json({ ...stats, cached: false });
    } catch (parseErr) {
      next(parseErr);
    }
  });
});

module.exports = router;