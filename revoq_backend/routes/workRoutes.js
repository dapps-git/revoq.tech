const express = require('express');
const router = express.Router();
const {
  getWorks,
  getWorkById,
  createWork,
  updateWork,
  deleteWork,
} = require('../controllers/workController');

const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getWorks).post(protect, admin, createWork);
router.route('/:id').get(getWorkById).put(protect, admin, updateWork).delete(protect, admin, deleteWork);

module.exports = router;
