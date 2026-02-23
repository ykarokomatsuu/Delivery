const { Router } = require('express');

const userController = require('../controllers/user-controller');
const validate = require('../middlewares/validate-request');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = Router();

router.get(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  validate(userController.schemas.listUsersSchema),
  userController.listUsers
);

module.exports = router;
