const express = require('express');
const router = express.Router();
const { authUser, registerUser, getMe } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/login', authUser);
router.post('/register', registerUser);
router.get('/me', protect, admin, getMe);
router.get('/test', (req, res) => res.json({ message: 'Auth API is working' }));

module.exports = router;
