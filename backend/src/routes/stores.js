const router = require('express').Router();
const { getStores, submitRating, getOwnerDashboard } = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const { ratingValidation } = require('../middleware/validation');

router.get('/', authenticate, authorize('user'), getStores);
router.post('/:storeId/ratings', authenticate, authorize('user'), ratingValidation, submitRating);
router.get('/owner/dashboard', authenticate, authorize('store_owner'), getOwnerDashboard);

module.exports = router;
