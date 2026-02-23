const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');

const openApiSpec = require('../docs/openapi');

const router = Router();

router.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
router.get('/openapi.json', (_req, res) => res.status(200).json(openApiSpec));

module.exports = router;
