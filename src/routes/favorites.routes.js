const router = require('express').Router();
const requireAuth = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/favorites.controller');

router.use(requireAuth);

router.get('/',           ctrl.listFavorites);
router.post('/',          ctrl.addFavorite);
router.delete('/:itemId', ctrl.removeFavorite);

module.exports = router;
