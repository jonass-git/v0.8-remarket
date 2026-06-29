const router = require('express').Router();
const requireAuth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const ctrl = require('../controllers/stats.controller');

router.get('/', requireAuth, requireRole('admin'), ctrl.getStats);

module.exports = router;
