const router = require('express').Router();
const requireAuth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const itemsController = require('../controllers/items.controller');
const ctrl = require('../controllers/users.controller');

router.get('/:id/items', itemsController.getUserItems);

router.get('/',            requireAuth, requireRole('admin'),       ctrl.getUsers);
router.get('/:id',         ctrl.getUserById);
router.put('/:id',         requireAuth,                              ctrl.updateUser);
router.patch('/:id/role',  requireAuth, requireRole('admin'),       ctrl.updateUserRole);
router.patch('/:id/status',requireAuth, requireRole('admin'),       ctrl.updateUserStatus);
router.delete('/:id',      requireAuth,                              ctrl.deleteUser);

module.exports = router;
