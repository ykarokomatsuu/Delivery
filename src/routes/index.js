const { Router } = require('express');

const authRoutes = require('./auth-routes');
const docsRoutes = require('./docs-routes');
const monitoringRoutes = require('./monitoring-routes');
const usersRoutes = require('./users-routes');

const router = Router();

router.use('/', docsRoutes);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/', monitoringRoutes);

module.exports = router;
