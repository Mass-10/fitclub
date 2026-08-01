const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  getCourseBookings,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);
router.get('/me', protect, getMyBookings);
router.get('/course/:courseId', protect, authorize('coach', 'admin'), getCourseBookings);
router.get('/:id', protect, getBookingById);

module.exports = router;
