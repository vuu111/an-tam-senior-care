const express = require('express');
const router = express.Router();
const shiftController = require('../controllers/shiftController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', shiftController.getShifts);
router.get('/:id', shiftController.getShiftById);
router.post('/', authorize('admin'), shiftController.createShift);
router.put('/:id', authorize('admin'), shiftController.updateShift);
router.patch('/:id/confirm', authorize('admin', 'caregiver'), shiftController.confirmShift);
router.patch('/:id/status', authorize('admin', 'caregiver'), shiftController.updateShiftStatus);
router.patch('/:id/tasks/:taskId', authorize('admin', 'caregiver'), shiftController.toggleShiftTask);
router.delete('/:id', authorize('admin'), shiftController.deleteShift);

module.exports = router;
