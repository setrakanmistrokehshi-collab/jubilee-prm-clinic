const express = require('express');
const clinic = require('../controllers/patientsController');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');
const audit = require('../middleware/audit');
const requireReauth = require('../middleware/reauth');
const { allowRoles, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
router.get('/', audit('PATIENT_LIST_VIEWED', 'Patient'), asyncHandler(clinic.listPatients));
router.post('/', allowRoles('admin', 'receptionist'), validate(schemas.createPatient), audit('PATIENT_CREATED', 'Patient'), asyncHandler(clinic.createPatient));
router.get('/:id', audit('PATIENT_VIEWED', 'Patient'), asyncHandler(clinic.getPatient));
router.patch('/:id', allowRoles('admin', 'doctor', 'nurse'), validate(schemas.updatePatient), audit('PATIENT_UPDATED', 'Patient'), asyncHandler(clinic.updatePatient));
router.patch('/:id/move', allowRoles('admin', 'receptionist'), validate(schemas.movePatient), audit('PATIENT_MOVED', 'Patient'), asyncHandler(clinic.movePatient));
router.patch('/:id/notes', allowRoles('admin', 'doctor'), validate(schemas.notes), audit('PATIENT_NOTES_UPDATED', 'Patient'), asyncHandler(clinic.updatePatient));
router.delete('/:id', allowRoles('admin'), validate(schemas.deletePatient), requireReauth, audit('PATIENT_SOFT_DELETED', 'Patient'), asyncHandler(clinic.softDeletePatient));
module.exports = router;
