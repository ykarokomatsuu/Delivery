const { Router } = require('express');

const authController = require('../controllers/auth-controller');
const validate = require('../middlewares/validate-request');
const { requireAuth } = require('../middlewares/auth');

const router = Router();

router.post('/register', validate(authController.schemas.registerSchema), authController.register);
router.post('/login', validate(authController.schemas.loginSchema), authController.login);
router.post('/refresh', validate(authController.schemas.refreshSchema), authController.refresh);
router.post('/logout-all', requireAuth, authController.logoutAll);
router.get('/me', requireAuth, authController.me);

module.exports = router;
