const router = require('express').Router();
const ctrl = require('../controllers/categories.controller');
const requireAuth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

router.get('/', ctrl.getCategories);
router.get('/tree', ctrl.getCategoryTree);
router.post('/', requireAuth, requireRole('admin'), ctrl.createCategory);
router.put('/:id', requireAuth, requireRole('admin'), ctrl.updateCategory);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteCategory);

module.exports = router;
