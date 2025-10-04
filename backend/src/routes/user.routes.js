const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} = require('../controllers/user.controller');

const { protect, authorize } = require('../middleware/auth.middleware');

// Terapkan middleware protect dan authorize('admin') ke semua rute di file ini
router.use(protect, authorize('admin'));

router.route('/')
  .post(createUser)
  .get(getAllUsers);

router.route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;