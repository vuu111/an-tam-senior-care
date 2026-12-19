const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', requestController.getRequests);
router.get('/:id', requestController.getRequestById);
router.post('/', authorize('family', 'admin'), requestController.createRequest);
router.put('/:id', authorize('family', 'admin'), requestController.updateRequest);
router.patch('/:id/respond', authorize('caregiver', 'admin'), requestController.respondRequest);
router.delete('/:id', authorize('family', 'admin'), requestController.deleteRequest);

module.exports = router;
