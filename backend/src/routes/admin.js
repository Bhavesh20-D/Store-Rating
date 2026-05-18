const router = require('express').Router();
const {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
  getStoreOwners,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { adminUserValidation, storeValidation } = require('../middleware/validation');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', adminUserValidation, createUser);
router.get('/stores', getStores);
router.post('/stores', storeValidation, createStore);
router.get('/store-owners', getStoreOwners);

module.exports = router;
