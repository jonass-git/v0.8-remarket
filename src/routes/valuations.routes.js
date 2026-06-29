const router = require('express').Router();
const requireAuth = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/valuations.controller');

router.post('/', requireAuth, ctrl.createValuation);
router.get('/users/:id', ctrl.listUserValuations);

module.exports = router;
