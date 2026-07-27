const express = require('express');
const router = express.Router();
const { register, login, forgotPassword, getMe, updateMe, updatePhoto } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const uploadPhoto = require('../middleware/uploadMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateMe);
router.patch('/me/photo', protect, uploadPhoto.single('photo'), updatePhoto);

module.exports = router;
