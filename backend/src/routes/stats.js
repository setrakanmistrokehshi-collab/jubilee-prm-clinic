const express = require('express');
const clinic = require('../controllers/statsController');
const asyncHandler = require('../middleware/asyncHandler');
const { allowRoles, requireAuth } = require('../middleware/auth');
const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'receptionist'), asyncHandler(clinic.getStats));
module.exports = router;
