const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', logController.getLogs);
router.get('/:id', logController.getLogById);
router.post('/', authorize('caregiver', 'admin'), logController.createLog);
router.put('/:id', authorize('caregiver', 'admin'), logController.updateLog);
router.patch('/:id/acknowledge', authorize('family', 'admin'), logController.acknowledgeLog);
router.delete('/:id', authorize('caregiver', 'admin'), logController.deleteLog);

module.exports = router;
