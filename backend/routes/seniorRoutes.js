const express = require('express');
const router = express.Router();
const seniorController = require('../controllers/seniorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', seniorController.getSeniors);
router.get('/:id', seniorController.getSeniorById);
router.post('/', authorize('admin', 'family'), seniorController.createSenior);
router.put('/:id', authorize('admin', 'caregiver', 'family'), seniorController.updateSenior);
router.delete('/:id', authorize('admin'), seniorController.deleteSenior);

module.exports = router;
