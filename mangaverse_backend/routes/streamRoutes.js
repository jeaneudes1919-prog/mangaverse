const express = require('express');
const router = express.Router();
const streamController = require('../controllers/streamController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/settings', authMiddleware, streamController.getStreamSettings);
router.post('/toggle', authMiddleware, streamController.toggleLiveStatus);
router.get('/active', streamController.getActiveStreams);

module.exports = router;