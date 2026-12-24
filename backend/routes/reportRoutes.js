const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/overview', reportController.getOverview);
router.get('/senior/:seniorId', reportController.getSeniorReport);
router.get('/caregivers', authorize('admin'), reportController.getCaregiverReport);

module.exports = router;
