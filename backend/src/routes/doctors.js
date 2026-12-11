const express = require('express');
const clinic = require('../controllers/doctorsController');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');
const { allowRoles, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'doctor', 'receptionist', 'nurse'), asyncHandler(clinic.listDoctors));
router.post('/', allowRoles('admin'), validate(schemas.createDoctor), asyncHandler(clinic.createDoctor));
router.patch('/:id', allowRoles('admin'), validate(schemas.updateDoctor), asyncHandler(clinic.updateDoctor));
router.delete('/:id', allowRoles('admin'), asyncHandler(clinic.deleteDoctor));
module.exports = router;
