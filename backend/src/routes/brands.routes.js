const router = require('express').Router();
const requireAuth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const ctrl = require('../controllers/brands.controller');

router.get('/', ctrl.getBrands);
router.post('/', requireAuth, requireRole('admin'), ctrl.createBrand);
router.put('/:id', requireAuth, requireRole('admin'), ctrl.updateBrand);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteBrand);

module.exports = router;
