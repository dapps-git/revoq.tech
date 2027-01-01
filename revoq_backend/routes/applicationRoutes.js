const express = require('express');
const router = express.Router();
const {
  createApplication,
  getApplications,
  deleteApplication,
} = require('../controllers/applicationController');

const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(createApplication).get(protect, admin, getApplications);
router.route('/:id').delete(protect, admin, deleteApplication);

module.exports = router;

