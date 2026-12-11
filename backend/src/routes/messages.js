const express = require('express');
const clinic = require('../controllers/messagesController');
const whatsapp = require('../controllers/whatsappController');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');
const { allowRoles, requireAuth } = require('../middleware/auth');
const { sendWhatsAppLimit } = require('../middleware/rateLimit');

const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'doctor', 'receptionist', 'nurse'), asyncHandler(clinic.listMessages));
router.post('/send', allowRoles('admin', 'receptionist'), sendWhatsAppLimit, validate(schemas.sendMessage), asyncHandler(whatsapp.sendMessage));
router.get('/:phone', allowRoles('admin', 'doctor', 'receptionist', 'nurse'), asyncHandler(clinic.getConversation));
module.exports = router;
