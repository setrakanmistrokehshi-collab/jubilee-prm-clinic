const express = require('express');
const appointments = require('../controllers/appointmentsController');
const asyncHandler = require('../middleware/asyncHandler');
const { allowRoles, requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'doctor', 'receptionist', 'nurse'), asyncHandler(appointments.listAppointments));
router.post('/', allowRoles('admin', 'receptionist'), validate(schemas.createAppointment), asyncHandler(appointments.createAppointment));
module.exports = router;
