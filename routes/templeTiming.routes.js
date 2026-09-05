const express = require('express');

const {
  getTempleTimings,
  createTempleTiming,
  updateTempleTiming,
  deleteTempleTiming,
  updateTempleTimingStatus,
} = require('../controllers/templeTiming.controller');

const router = express.Router();

router.get('/temples/:templeId/timings', getTempleTimings);
router.post('/temples/:templeId/timings', createTempleTiming);

router.put('/temple-timings/:id', updateTempleTiming);
router.delete('/temple-timings/:id', deleteTempleTiming);
router.patch('/temple-timings/:id/status', updateTempleTimingStatus);

module.exports = router;