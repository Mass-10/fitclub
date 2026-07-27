const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  getMyCourses,
  getCourseCoaches,
  addCoachToCourse,
  removeCoachFromCourse,
  getFavoriteCourses,
  addFavoriteCourse,
  removeFavoriteCourse,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

// IMPORTANT : "/mine" et "/favorites" doivent être déclarés avant "/:id"
// pour ne pas être interceptés par la route paramétrée (sinon Express
// chercherait un cours dont l'id est littéralement "mine" ou "favorites").
router.get('/mine', protect, authorize('coach'), getMyCourses);
router.get('/favorites', protect, getFavoriteCourses);
router.get('/', getCourses);
router.get('/:id', getCourseById);
router.post('/:id/favorite', protect, addFavoriteCourse);
router.delete('/:id/favorite', protect, removeFavoriteCourse);

// Gestion des coachs assignés à un cours (dashboard admin)
router.get('/:courseId/coaches', protect, authorize('admin'), getCourseCoaches);
router.post('/:courseId/coaches', protect, authorize('admin'), addCoachToCourse);
router.delete('/:courseId/coaches/:coachId', protect, authorize('admin'), removeCoachFromCourse);

module.exports = router;
