const express = require('express');
const clinic = require('../controllers/searchController');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { searchLimit } = require('../middleware/rateLimit');
router.use(requireAuth);
router.get('/', searchLimit, asyncHandler(clinic.search));
module.exports = router;
