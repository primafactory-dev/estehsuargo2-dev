const express = require('express');
const router = express.Router();
const {
  createLocation,
  getAllLocations,
  updateLocation,
  deleteLocation
} = require('../controllers/location.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Lindungi semua rute di bawah ini hanya untuk Admin
router.use(protect, authorize('admin'));

router.route('/')
  .post(createLocation)
  .get(getAllLocations);

router.route('/:id')
  .put(updateLocation)
  .delete(deleteLocation);

module.exports = router;