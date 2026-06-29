const router = require('express').Router();
const ctrl = require('../controllers/reports.controller');
const requireAuth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

router.post('/', requireAuth, ctrl.createReport);
router.get('/', requireAuth, requireRole('moderator', 'admin'), ctrl.listPending);
router.get('/:id', requireAuth, requireRole('moderator', 'admin'), ctrl.getReport);
router.patch('/:id/resolve', requireAuth, requireRole('moderator', 'admin'), ctrl.resolveReport);

module.exports = router;
