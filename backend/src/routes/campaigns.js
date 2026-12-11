const express = require('express');
const clinic = require('../controllers/campaignsController');
const whatsapp = require('../controllers/whatsappController');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');
const { allowRoles, requireAuth } = require('../middleware/auth');
const { broadcastLimit } = require('../middleware/rateLimit');

const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'receptionist'), asyncHandler(clinic.listCampaigns));
router.post('/broadcast', allowRoles('admin'), broadcastLimit, validate(schemas.broadcast), asyncHandler(whatsapp.broadcast));
module.exports = router;
