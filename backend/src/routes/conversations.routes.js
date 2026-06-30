const router = require('express').Router();
const ctrl = require('../controllers/conversations.controller');
const requireAuth = require('../middlewares/auth.middleware');

router.use(requireAuth);

router.get('/', ctrl.listConversations);
router.post('/', ctrl.startConversation);
router.get('/:id/messages', ctrl.getMessages);
router.post('/:id/messages', ctrl.postMessage);
router.patch('/:id/read', ctrl.markRead);

module.exports = router;
